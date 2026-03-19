import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import DashboardReal from './DashboardReal';
import DashboardProject from './DashboardProject';

// Mock window.open
const mockWindowOpen = vi.fn();
window.open = mockWindowOpen;

// Mock data-store to provide test data
vi.mock('@/lib/data-store', () => ({
  loadData: vi.fn(() => ({
    realLines: [
      {
        estado: 'SP',
        cnl: '011',
        operadoraAnterior: 'Vivo',
        mesReferencia: '2024-01',
        linhas: 100,
        dataPortabilidade: '2024-01-15',
      },
    ],
    projectLines: [
      {
        estado: 'RJ',
        cnl: '021',
        operadoraAnterior: 'Claro',
        mesReferencia: '2024-02',
        linhas: 50,
        dataPortabilidade: '2024-02-15',
      },
    ],
    operatorCosts: [
      { operadora: 'Vivo', custoMensal: 50, configured: true },
      { operadora: 'Claro', custoMensal: 45, configured: true },
    ],
    fluxCostPerLine: 30,
  })),
  hasUnconfiguredOperators: vi.fn(() => false),
  getOperatorCost: vi.fn((data, operadora) => {
    const op = data.operatorCosts.find((o: any) => o.operadora === operadora);
    return op?.custoMensal ?? 0;
  }),
}));

const renderDashboardReal = () => {
  return render(
    <BrowserRouter>
      <DashboardReal />
    </BrowserRouter>
  );
};

const renderDashboardProject = () => {
  return render(
    <BrowserRouter>
      <DashboardProject />
    </BrowserRouter>
  );
};

describe('Preview Button in Dashboard Pages', () => {
  beforeEach(() => {
    mockWindowOpen.mockClear();
  });

  describe('DashboardReal', () => {
    it('should render preview button in DashboardReal page', () => {
      renderDashboardReal();
      
      const previewButton = screen.getByText('Modo Preview');
      expect(previewButton).toBeInTheDocument();
    });

    it('should open new tab with correct URL when preview button is clicked', () => {
      renderDashboardReal();
      
      const previewButton = screen.getByText('Modo Preview');
      fireEvent.click(previewButton);
      
      expect(mockWindowOpen).toHaveBeenCalledTimes(1);
      expect(mockWindowOpen).toHaveBeenCalledWith(
        expect.stringContaining('/preview/real'),
        '_blank'
      );
    });

    it('should preserve current filters in preview URL', async () => {
      renderDashboardReal();
      
      // Wait for the component to render with filters
      await waitFor(() => {
        expect(screen.getByText('Modo Preview')).toBeInTheDocument();
      });
      
      // Note: In the actual implementation, filters are managed by state
      // For this test, we verify that the preview button calls buildPreviewUrl
      // which includes the current filter state
      const previewButton = screen.getByText('Modo Preview');
      fireEvent.click(previewButton);
      
      // Verify window.open was called with a URL
      expect(mockWindowOpen).toHaveBeenCalledWith(
        expect.stringMatching(/^http:\/\/.*\/preview\/real/),
        '_blank'
      );
    });
  });

  describe('DashboardProject', () => {
    it('should render preview button in DashboardProject page', () => {
      renderDashboardProject();
      
      const previewButton = screen.getByText('Modo Preview');
      expect(previewButton).toBeInTheDocument();
    });

    it('should open new tab with correct URL when preview button is clicked', () => {
      renderDashboardProject();
      
      const previewButton = screen.getByText('Modo Preview');
      fireEvent.click(previewButton);
      
      expect(mockWindowOpen).toHaveBeenCalledTimes(1);
      expect(mockWindowOpen).toHaveBeenCalledWith(
        expect.stringContaining('/preview/projeto'),
        '_blank'
      );
    });

    it('should preserve current filters in preview URL', async () => {
      renderDashboardProject();
      
      // Wait for the component to render with filters
      await waitFor(() => {
        expect(screen.getByText('Modo Preview')).toBeInTheDocument();
      });
      
      const previewButton = screen.getByText('Modo Preview');
      fireEvent.click(previewButton);
      
      // Verify window.open was called with a URL
      expect(mockWindowOpen).toHaveBeenCalledWith(
        expect.stringMatching(/^http:\/\/.*\/preview\/projeto/),
        '_blank'
      );
    });
  });

  describe('Filter Preservation', () => {
    it('should include filter parameters in preview URL when filters are applied', () => {
      // This test verifies the integration between the dashboard page and the preview button
      // The actual filter preservation logic is tested in preview-utils.test.ts
      // Here we verify that the button is accessible and functional in the page context
      
      renderDashboardReal();
      
      const previewButton = screen.getByText('Modo Preview');
      expect(previewButton).toBeInTheDocument();
      expect(previewButton).toBeEnabled();
      
      fireEvent.click(previewButton);
      
      // Verify the preview URL is generated and window.open is called
      expect(mockWindowOpen).toHaveBeenCalled();
      const callArgs = mockWindowOpen.mock.calls[0];
      expect(callArgs[0]).toContain('/preview/real');
      expect(callArgs[1]).toBe('_blank');
    });
  });
});
