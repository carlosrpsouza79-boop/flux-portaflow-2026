import { describe, it, expect, vi, beforeEach } from 'vitest';
import { copyToClipboard, buildPreviewUrl, parseFiltersFromUrl } from './preview-utils';
import { FilterState } from './types';

/**
 * Unit tests for copy URL functionality
 * Task 9.1: Escrever testes unitários para copiar URL
 * Requirements: 7.2, 7.3
 */

describe('Copy URL Functionality', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Mock window.location.origin
    Object.defineProperty(window, 'location', {
      value: { origin: 'http://localhost:3000' },
      writable: true,
      configurable: true,
    });
  });

  describe('URL includes all current filters', () => {
    it('should include all filter values in the generated URL', () => {
      const filters: FilterState = {
        estado: 'SP',
        cnl: '011',
        operadora: 'Vivo',
        periodoInicio: '2024-01-01',
        periodoFim: '2024-12-31',
      };

      const url = buildPreviewUrl('real', filters);

      expect(url).toContain('estado=SP');
      expect(url).toContain('cnl=011');
      expect(url).toContain('operadora=Vivo');
      expect(url).toContain('periodoInicio=2024-01-01');
      expect(url).toContain('periodoFim=2024-12-31');
    });

    it('should include partial filters when some are empty', () => {
      const filters: FilterState = {
        estado: 'RJ',
        cnl: '',
        operadora: 'Claro',
        periodoInicio: '',
        periodoFim: '2024-12-31',
      };

      const url = buildPreviewUrl('project', filters);

      expect(url).toContain('estado=RJ');
      expect(url).not.toContain('cnl=');
      expect(url).toContain('operadora=Claro');
      expect(url).not.toContain('periodoInicio=');
      expect(url).toContain('periodoFim=2024-12-31');
    });

    it('should generate URL without query params when all filters are empty', () => {
      const filters: FilterState = {
        estado: '',
        cnl: '',
        operadora: '',
        periodoInicio: '',
        periodoFim: '',
      };

      const url = buildPreviewUrl('real', filters);

      expect(url).toBe('http://localhost:3000/preview/real');
      expect(url).not.toContain('?');
    });

    it('should properly encode special characters in filter values', () => {
      const filters: FilterState = {
        estado: 'São Paulo',
        cnl: '',
        operadora: 'Vivo & Claro',
        periodoInicio: '',
        periodoFim: '',
      };

      const url = buildPreviewUrl('real', filters);

      // URL should contain encoded special characters
      expect(url).toContain('estado=');
      expect(url).toContain('operadora=');
      // Verify the URL can be parsed back correctly
      const urlObj = new URL(url);
      const parsedFilters = parseFiltersFromUrl(urlObj.searchParams);
      expect(parsedFilters.estado).toBe('São Paulo');
      expect(parsedFilters.operadora).toBe('Vivo & Claro');
    });

    it('should include all filters for real environment', () => {
      const filters: FilterState = {
        estado: 'MG',
        cnl: '031',
        operadora: 'TIM',
        periodoInicio: '2024-06-01',
        periodoFim: '2024-06-30',
      };

      const url = buildPreviewUrl('real', filters);

      expect(url).toContain('/preview/real');
      expect(url).toContain('estado=MG');
      expect(url).toContain('cnl=031');
      expect(url).toContain('operadora=TIM');
      expect(url).toContain('periodoInicio=2024-06-01');
      expect(url).toContain('periodoFim=2024-06-30');
    });

    it('should include all filters for project environment', () => {
      const filters: FilterState = {
        estado: 'BA',
        cnl: '071',
        operadora: 'Oi',
        periodoInicio: '2024-03-01',
        periodoFim: '2024-03-31',
      };

      const url = buildPreviewUrl('project', filters);

      expect(url).toContain('/preview/projeto');
      expect(url).toContain('estado=BA');
      expect(url).toContain('cnl=071');
      expect(url).toContain('operadora=Oi');
      expect(url).toContain('periodoInicio=2024-03-01');
      expect(url).toContain('periodoFim=2024-03-31');
    });
  });

  describe('Clipboard API with toast confirmation', () => {
    it('should successfully copy URL using Clipboard API', async () => {
      const writeTextMock = vi.fn().mockResolvedValue(undefined);
      Object.assign(navigator, {
        clipboard: {
          writeText: writeTextMock,
        },
      });
      Object.defineProperty(window, 'isSecureContext', {
        value: true,
        writable: true,
        configurable: true,
      });

      const testUrl = 'http://localhost:3000/preview/real?estado=SP';
      await copyToClipboard(testUrl);

      expect(writeTextMock).toHaveBeenCalledWith(testUrl);
      expect(writeTextMock).toHaveBeenCalledTimes(1);
    });

    it('should copy complete URL with all filters', async () => {
      const writeTextMock = vi.fn().mockResolvedValue(undefined);
      Object.assign(navigator, {
        clipboard: {
          writeText: writeTextMock,
        },
      });
      Object.defineProperty(window, 'isSecureContext', {
        value: true,
        writable: true,
        configurable: true,
      });

      const filters: FilterState = {
        estado: 'SP',
        cnl: '011',
        operadora: 'Vivo',
        periodoInicio: '2024-01-01',
        periodoFim: '2024-12-31',
      };

      const url = buildPreviewUrl('real', filters);
      await copyToClipboard(url);

      expect(writeTextMock).toHaveBeenCalledWith(url);
      // Verify the copied URL contains all filters
      const copiedUrl = writeTextMock.mock.calls[0][0];
      expect(copiedUrl).toContain('estado=SP');
      expect(copiedUrl).toContain('cnl=011');
      expect(copiedUrl).toContain('operadora=Vivo');
      expect(copiedUrl).toContain('periodoInicio=2024-01-01');
      expect(copiedUrl).toContain('periodoFim=2024-12-31');
    });
  });

  describe('Fallback when Clipboard API not available', () => {
    it('should use fallback method when Clipboard API is undefined', async () => {
      // Remove Clipboard API
      Object.assign(navigator, {
        clipboard: undefined,
      });

      const execCommandMock = vi.fn().mockReturnValue(true);
      document.execCommand = execCommandMock;

      const testUrl = 'http://localhost:3000/preview/real?estado=SP';
      await copyToClipboard(testUrl);

      expect(execCommandMock).toHaveBeenCalledWith('copy');
    });

    it('should use fallback method when not in secure context', async () => {
      const writeTextMock = vi.fn().mockResolvedValue(undefined);
      Object.assign(navigator, {
        clipboard: {
          writeText: writeTextMock,
        },
      });
      Object.defineProperty(window, 'isSecureContext', {
        value: false,
        writable: true,
        configurable: true,
      });

      const execCommandMock = vi.fn().mockReturnValue(true);
      document.execCommand = execCommandMock;

      const testUrl = 'http://localhost:3000/preview/real?estado=SP';
      await copyToClipboard(testUrl);

      // Should not use Clipboard API
      expect(writeTextMock).not.toHaveBeenCalled();
      // Should use fallback
      expect(execCommandMock).toHaveBeenCalledWith('copy');
    });

    it('should use fallback method when Clipboard API fails', async () => {
      const writeTextMock = vi.fn().mockRejectedValue(new Error('Clipboard API failed'));
      Object.assign(navigator, {
        clipboard: {
          writeText: writeTextMock,
        },
      });
      Object.defineProperty(window, 'isSecureContext', {
        value: true,
        writable: true,
        configurable: true,
      });

      const execCommandMock = vi.fn().mockReturnValue(true);
      document.execCommand = execCommandMock;

      const testUrl = 'http://localhost:3000/preview/real?estado=SP';
      await copyToClipboard(testUrl);

      // Should try Clipboard API first
      expect(writeTextMock).toHaveBeenCalledWith(testUrl);
      // Should fall back to execCommand
      expect(execCommandMock).toHaveBeenCalledWith('copy');
    });

    it('should successfully copy URL with fallback method', async () => {
      Object.assign(navigator, {
        clipboard: undefined,
      });

      const execCommandMock = vi.fn().mockReturnValue(true);
      document.execCommand = execCommandMock;

      // Create a spy to verify textarea is created and removed
      const appendChildSpy = vi.spyOn(document.body, 'appendChild');
      const removeChildSpy = vi.spyOn(document.body, 'removeChild');

      const testUrl = 'http://localhost:3000/preview/real?estado=SP&cnl=011';
      await copyToClipboard(testUrl);

      // Verify textarea was created
      expect(appendChildSpy).toHaveBeenCalled();
      const textarea = appendChildSpy.mock.calls[0][0] as HTMLTextAreaElement;
      expect(textarea.tagName).toBe('TEXTAREA');
      expect(textarea.value).toBe(testUrl);

      // Verify execCommand was called
      expect(execCommandMock).toHaveBeenCalledWith('copy');

      // Verify textarea was removed
      expect(removeChildSpy).toHaveBeenCalled();

      appendChildSpy.mockRestore();
      removeChildSpy.mockRestore();
    });

    it('should throw error when both Clipboard API and fallback fail', async () => {
      Object.assign(navigator, {
        clipboard: undefined,
      });

      const execCommandMock = vi.fn().mockReturnValue(false);
      document.execCommand = execCommandMock;

      const testUrl = 'http://localhost:3000/preview/real?estado=SP';

      await expect(copyToClipboard(testUrl)).rejects.toThrow('Failed to copy to clipboard');
    });

    it('should handle fallback with special characters in URL', async () => {
      Object.assign(navigator, {
        clipboard: undefined,
      });

      const execCommandMock = vi.fn().mockReturnValue(true);
      document.execCommand = execCommandMock;

      const filters: FilterState = {
        estado: 'São Paulo',
        cnl: '',
        operadora: 'Vivo & Claro',
        periodoInicio: '',
        periodoFim: '',
      };

      const url = buildPreviewUrl('real', filters);
      await copyToClipboard(url);

      expect(execCommandMock).toHaveBeenCalledWith('copy');
    });
  });

  describe('Edge cases for copy URL functionality', () => {
    it('should handle empty filter state', async () => {
      const writeTextMock = vi.fn().mockResolvedValue(undefined);
      Object.assign(navigator, {
        clipboard: {
          writeText: writeTextMock,
        },
      });
      Object.defineProperty(window, 'isSecureContext', {
        value: true,
        writable: true,
        configurable: true,
      });

      const filters: FilterState = {
        estado: '',
        cnl: '',
        operadora: '',
        periodoInicio: '',
        periodoFim: '',
      };

      const url = buildPreviewUrl('real', filters);
      await copyToClipboard(url);

      expect(writeTextMock).toHaveBeenCalledWith('http://localhost:3000/preview/real');
    });

    it('should handle very long filter values', async () => {
      const writeTextMock = vi.fn().mockResolvedValue(undefined);
      Object.assign(navigator, {
        clipboard: {
          writeText: writeTextMock,
        },
      });
      Object.defineProperty(window, 'isSecureContext', {
        value: true,
        writable: true,
        configurable: true,
      });

      const longValue = 'A'.repeat(1000);
      const filters: FilterState = {
        estado: longValue,
        cnl: '',
        operadora: '',
        periodoInicio: '',
        periodoFim: '',
      };

      const url = buildPreviewUrl('real', filters);
      await copyToClipboard(url);

      expect(writeTextMock).toHaveBeenCalled();
      const copiedUrl = writeTextMock.mock.calls[0][0];
      expect(copiedUrl).toContain('estado=');
    });

    it('should handle multiple consecutive copy operations', async () => {
      const writeTextMock = vi.fn().mockResolvedValue(undefined);
      Object.assign(navigator, {
        clipboard: {
          writeText: writeTextMock,
        },
      });
      Object.defineProperty(window, 'isSecureContext', {
        value: true,
        writable: true,
        configurable: true,
      });

      const filters1: FilterState = {
        estado: 'SP',
        cnl: '',
        operadora: '',
        periodoInicio: '',
        periodoFim: '',
      };

      const filters2: FilterState = {
        estado: 'RJ',
        cnl: '021',
        operadora: '',
        periodoInicio: '',
        periodoFim: '',
      };

      const url1 = buildPreviewUrl('real', filters1);
      const url2 = buildPreviewUrl('project', filters2);

      await copyToClipboard(url1);
      await copyToClipboard(url2);

      expect(writeTextMock).toHaveBeenCalledTimes(2);
      expect(writeTextMock).toHaveBeenNthCalledWith(1, url1);
      expect(writeTextMock).toHaveBeenNthCalledWith(2, url2);
    });
  });
});
