import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  filtersToQueryParams,
  parseFiltersFromUrl,
  buildPreviewUrl,
  copyToClipboard,
} from './preview-utils';
import { FilterState } from './types';

describe('filtersToQueryParams', () => {
  it('should convert all filter values to query parameters', () => {
    const filters: FilterState = {
      estado: 'SP',
      cnl: '011',
      operadora: 'Vivo',
      periodoInicio: '2024-01-01',
      periodoFim: '2024-12-31',
    };

    const params = filtersToQueryParams(filters);

    expect(params.get('estado')).toBe('SP');
    expect(params.get('cnl')).toBe('011');
    expect(params.get('operadora')).toBe('Vivo');
    expect(params.get('periodoInicio')).toBe('2024-01-01');
    expect(params.get('periodoFim')).toBe('2024-12-31');
  });

  it('should omit empty filter values', () => {
    const filters: FilterState = {
      estado: 'SP',
      cnl: '',
      operadora: '',
      periodoInicio: '2024-01-01',
      periodoFim: '',
    };

    const params = filtersToQueryParams(filters);

    expect(params.get('estado')).toBe('SP');
    expect(params.has('cnl')).toBe(false);
    expect(params.has('operadora')).toBe(false);
    expect(params.get('periodoInicio')).toBe('2024-01-01');
    expect(params.has('periodoFim')).toBe(false);
  });

  it('should handle all empty filters', () => {
    const filters: FilterState = {
      estado: '',
      cnl: '',
      operadora: '',
      periodoInicio: '',
      periodoFim: '',
    };

    const params = filtersToQueryParams(filters);

    expect(params.toString()).toBe('');
  });

  it('should handle special characters in filter values', () => {
    const filters: FilterState = {
      estado: 'São Paulo',
      cnl: '011',
      operadora: 'Vivo & Claro',
      periodoInicio: '',
      periodoFim: '',
    };

    const params = filtersToQueryParams(filters);

    expect(params.get('estado')).toBe('São Paulo');
    expect(params.get('operadora')).toBe('Vivo & Claro');
  });
});

describe('parseFiltersFromUrl', () => {
  it('should parse all query parameters to FilterState', () => {
    const params = new URLSearchParams({
      estado: 'SP',
      cnl: '011',
      operadora: 'Vivo',
      periodoInicio: '2024-01-01',
      periodoFim: '2024-12-31',
    });

    const filters = parseFiltersFromUrl(params);

    expect(filters).toEqual({
      estado: 'SP',
      cnl: '011',
      operadora: 'Vivo',
      periodoInicio: '2024-01-01',
      periodoFim: '2024-12-31',
    });
  });

  it('should use empty strings for missing parameters', () => {
    const params = new URLSearchParams({
      estado: 'SP',
      periodoInicio: '2024-01-01',
    });

    const filters = parseFiltersFromUrl(params);

    expect(filters).toEqual({
      estado: 'SP',
      cnl: '',
      operadora: '',
      periodoInicio: '2024-01-01',
      periodoFim: '',
    });
  });

  it('should handle empty URLSearchParams', () => {
    const params = new URLSearchParams();

    const filters = parseFiltersFromUrl(params);

    expect(filters).toEqual({
      estado: '',
      cnl: '',
      operadora: '',
      periodoInicio: '',
      periodoFim: '',
    });
  });

  it('should decode special characters from URL', () => {
    const params = new URLSearchParams({
      estado: 'São Paulo',
      operadora: 'Vivo & Claro',
    });

    const filters = parseFiltersFromUrl(params);

    expect(filters.estado).toBe('São Paulo');
    expect(filters.operadora).toBe('Vivo & Claro');
  });
});

describe('buildPreviewUrl', () => {
  beforeEach(() => {
    // Mock window.location.origin
    Object.defineProperty(window, 'location', {
      value: { origin: 'http://localhost:3000' },
      writable: true,
    });
  });

  it('should build URL for real environment with filters', () => {
    const filters: FilterState = {
      estado: 'SP',
      cnl: '011',
      operadora: 'Vivo',
      periodoInicio: '2024-01-01',
      periodoFim: '2024-12-31',
    };

    const url = buildPreviewUrl('real', filters);

    expect(url).toContain('http://localhost:3000/preview/real?');
    expect(url).toContain('estado=SP');
    expect(url).toContain('cnl=011');
    expect(url).toContain('operadora=Vivo');
    expect(url).toContain('periodoInicio=2024-01-01');
    expect(url).toContain('periodoFim=2024-12-31');
  });

  it('should build URL for project environment with filters', () => {
    const filters: FilterState = {
      estado: 'RJ',
      cnl: '',
      operadora: '',
      periodoInicio: '',
      periodoFim: '',
    };

    const url = buildPreviewUrl('project', filters);

    expect(url).toBe('http://localhost:3000/preview/projeto?estado=RJ');
  });

  it('should build URL without query string when all filters are empty', () => {
    const filters: FilterState = {
      estado: '',
      cnl: '',
      operadora: '',
      periodoInicio: '',
      periodoFim: '',
    };

    const urlReal = buildPreviewUrl('real', filters);
    const urlProject = buildPreviewUrl('project', filters);

    expect(urlReal).toBe('http://localhost:3000/preview/real');
    expect(urlProject).toBe('http://localhost:3000/preview/projeto');
  });

  it('should properly encode special characters in URL', () => {
    const filters: FilterState = {
      estado: 'São Paulo',
      cnl: '',
      operadora: 'Vivo & Claro',
      periodoInicio: '',
      periodoFim: '',
    };

    const url = buildPreviewUrl('real', filters);

    expect(url).toContain('estado=S%C3%A3o+Paulo');
    expect(url).toContain('operadora=Vivo+%26+Claro');
  });
});

describe('copyToClipboard', () => {
  it('should use Clipboard API when available', async () => {
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, {
      clipboard: {
        writeText: writeTextMock,
      },
    });
    Object.defineProperty(window, 'isSecureContext', {
      value: true,
      writable: true,
    });

    await copyToClipboard('test text');

    expect(writeTextMock).toHaveBeenCalledWith('test text');
  });

  it('should use fallback method when Clipboard API fails', async () => {
    const writeTextMock = vi.fn().mockRejectedValue(new Error('API failed'));
    Object.assign(navigator, {
      clipboard: {
        writeText: writeTextMock,
      },
    });
    Object.defineProperty(window, 'isSecureContext', {
      value: true,
      writable: true,
    });

    const execCommandMock = vi.fn().mockReturnValue(true);
    document.execCommand = execCommandMock;

    await copyToClipboard('test text');

    expect(execCommandMock).toHaveBeenCalledWith('copy');
  });

  it('should use fallback method when Clipboard API is not available', async () => {
    Object.assign(navigator, {
      clipboard: undefined,
    });

    const execCommandMock = vi.fn().mockReturnValue(true);
    document.execCommand = execCommandMock;

    await copyToClipboard('test text');

    expect(execCommandMock).toHaveBeenCalledWith('copy');
  });

  it('should throw error when both methods fail', async () => {
    Object.assign(navigator, {
      clipboard: undefined,
    });

    const execCommandMock = vi.fn().mockReturnValue(false);
    document.execCommand = execCommandMock;

    await expect(copyToClipboard('test text')).rejects.toThrow();
  });
});
