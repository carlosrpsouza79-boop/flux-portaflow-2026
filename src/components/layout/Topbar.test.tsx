import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Topbar from './Topbar';
import type { FilterState } from '@/lib/types';

// Mock window.open
const mockWindowOpen = vi.fn();
window.open = mockWindowOpen;

const renderTopbar = (environment: 'real' | 'project', filters?: FilterState) => {
  return render(
    <BrowserRouter>
      <Topbar environment={environment} filters={filters} />
    </BrowserRouter>
  );
};

describe('Topbar', () => {
  beforeEach(() => {
    mockWindowOpen.mockClear();
  });

  describe('Preview Button', () => {
    it('should render preview button', () => {
      renderTopbar('real');
      expect(screen.getByText('Modo Preview')).toBeInTheDocument();
    });

    it('should open preview in new tab when clicked', () => {
      renderTopbar('real');
      
      const previewButton = screen.getByText('Modo Preview');
      fireEvent.click(previewButton);
      
      expect(mockWindowOpen).toHaveBeenCalledWith(
        expect.stringContaining('/preview/real'),
        '_blank'
      );
    });

    it('should preserve filters when opening preview', () => {
      const filters: FilterState = {
        estado: 'SP',
        cnl: 'CNL1',
        operadora: 'Vivo',
        periodoInicio: '2024-01-01',
        periodoFim: '2024-12-31'
      };
      
      renderTopbar('real', filters);
      
      const previewButton = screen.getByText('Modo Preview');
      fireEvent.click(previewButton);
      
      expect(mockWindowOpen).toHaveBeenCalledWith(
        expect.stringContaining('estado=SP'),
        '_blank'
      );
      expect(mockWindowOpen).toHaveBeenCalledWith(
        expect.stringContaining('cnl=CNL1'),
        '_blank'
      );
      expect(mockWindowOpen).toHaveBeenCalledWith(
        expect.stringContaining('operadora=Vivo'),
        '_blank'
      );
    });

    it('should open correct preview URL for project environment', () => {
      renderTopbar('project');
      
      const previewButton = screen.getByText('Modo Preview');
      fireEvent.click(previewButton);
      
      expect(mockWindowOpen).toHaveBeenCalledWith(
        expect.stringContaining('/preview/projeto'),
        '_blank'
      );
    });

    it('should handle empty filters', () => {
      const filters: FilterState = {
        estado: '',
        cnl: '',
        operadora: '',
        periodoInicio: '',
        periodoFim: ''
      };
      
      renderTopbar('real', filters);
      
      const previewButton = screen.getByText('Modo Preview');
      fireEvent.click(previewButton);
      
      expect(mockWindowOpen).toHaveBeenCalledWith(
        expect.stringMatching(/\/preview\/real(\?.*)?$/),
        '_blank'
      );
    });
  });

  describe('Environment Badge', () => {
    it('should display "Ambiente Real" for real environment', () => {
      renderTopbar('real');
      expect(screen.getByText('Ambiente Real')).toBeInTheDocument();
    });

    it('should display "Ambiente em Projeto" for project environment', () => {
      renderTopbar('project');
      expect(screen.getByText('Ambiente em Projeto')).toBeInTheDocument();
    });
  });

  describe('Environment Switch Button', () => {
    it('should display "Ver Projeto em Desenvolvimento" for real environment', () => {
      renderTopbar('real');
      expect(screen.getByText('Ver Projeto em Desenvolvimento')).toBeInTheDocument();
    });

    it('should display "Ver Migrações Reais" for project environment', () => {
      renderTopbar('project');
      expect(screen.getByText('Ver Migrações Reais')).toBeInTheDocument();
    });
  });
});
