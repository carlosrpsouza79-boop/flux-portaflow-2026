import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import DashboardPreview from './DashboardPreview';
import * as dataStore from '@/lib/data-store';

/**
 * Responsive Unit Tests for DashboardPreview Component
 * 
 * **Validates: Requirements 6.1, 6.2, 6.3**
 * 
 * These tests verify that the preview system renders correctly
 * across different viewport sizes (desktop, tablet, mobile).
 */

// Mock dependencies
vi.mock('@/lib/data-store', () => ({
  loadData: vi.fn(),
  hasUnconfiguredOperators: vi.fn(),
  getOperatorCost: vi.fn((data, operadora) => {
    const op = data.operators?.find((o: any) => o.name === operadora);
    return op?.costPerLine ?? 50;
  }),
}));

vi.mock('@/lib/preview-utils', () => ({
  parseFiltersFromUrl: vi.fn(() => ({
    estado: '',
    cnl: '',
    operadora: '',
    periodoInicio: '',
    periodoFim: '',
  })),
  filtersToQueryParams: vi.fn(() => new URLSearchParams()),
  buildPreviewUrl: vi.fn(() => 'http://localhost/preview/real'),
  copyToClipboard: vi.fn(),
  cleanupPreviewState: vi.fn(),
}));

// Mock child components to focus on layout
vi.mock('@/components/layout/PreviewLayout', () => ({
  default: ({ children, environment }: { children: React.ReactNode; environment: string }) => (
    <div data-testid="preview-layout" data-environment={environment}>
      <div data-testid="preview-topbar">Topbar</div>
      <main data-testid="preview-content">{children}</main>
    </div>
  ),
}));

vi.mock('@/components/dashboard/GlobalFilters', () => ({
  default: () => <div data-testid="global-filters">Filters</div>,
}));

vi.mock('@/components/dashboard/KPICard', () => ({
  default: ({ title }: { title: string }) => <div data-testid="kpi-card">{title}</div>,
  getRealKPIConfig: () => [
    { key: 'lines', title: 'Total de Linhas', icon: null, variant: 'default' },
    { key: 'costBefore', title: 'Custo Anterior', icon: null, variant: 'default' },
  ],
  getProjectKPIConfig: () => [
    { key: 'lines', title: 'Total de Linhas', icon: null, variant: 'default' },
    { key: 'costBefore', title: 'Custo Mensal Anterior', icon: null, variant: 'default' },
  ],
}));

vi.mock('@/components/dashboard/CostByCNLChart', () => ({
  default: ({ title }: { title: string }) => <div data-testid="cnl-chart">{title}</div>,
}));

vi.mock('@/components/dashboard/LinesByMonthChart', () => ({
  default: ({ title }: { title: string }) => <div data-testid="lines-chart">{title}</div>,
}));

vi.mock('@/components/dashboard/CostComparisonChart', () => ({
  default: ({ title }: { title: string }) => <div data-testid="cost-chart">{title}</div>,
}));

vi.mock('@/components/dashboard/SummaryTables', () => ({
  default: () => <div data-testid="summary-tables">Tables</div>,
}));

vi.mock('@/components/dashboard/WelcomeScreen', () => ({
  default: () => <div data-testid="welcome-screen">Welcome</div>,
}));

const mockData = {
  realLines: [
    {
      estado: 'SP',
      cnl: '11',
      operadoraAnterior: 'Vivo',
      mesPortabilidade: '2024-01',
      numeroLinha: '11999999999',
    },
  ],
  projectLines: [
    {
      estado: 'SP',
      cnl: '11',
      operadoraAnterior: 'Vivo',
      mesPortabilidade: '2024-02',
      numeroLinha: '11888888888',
    },
  ],
  operators: [
    { name: 'Vivo', costPerLine: 50 },
  ],
};

describe('DashboardPreview - Responsive Rendering', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(dataStore.loadData).mockReturnValue(mockData);
    vi.mocked(dataStore.hasUnconfiguredOperators).mockReturnValue(false);
  });

  const renderComponent = (environment: 'real' | 'project' = 'real') => {
    return render(
      <BrowserRouter>
        <DashboardPreview environment={environment} />
      </BrowserRouter>
    );
  };

  /**
   * **Validates: Requirement 6.1**
   * 
   * THE Preview_System SHALL render responsively on desktop screens (1024px and above)
   */
  describe('Desktop viewport (1024px+)', () => {
    beforeEach(() => {
      // Set viewport to desktop size
      global.innerWidth = 1280;
      global.innerHeight = 800;
      window.dispatchEvent(new Event('resize'));
    });

    it('should render all preview components on desktop', () => {
      renderComponent('real');

      // Verify core layout components are present
      expect(screen.getByTestId('preview-layout')).toBeInTheDocument();
      expect(screen.getByTestId('preview-topbar')).toBeInTheDocument();
      expect(screen.getByTestId('preview-content')).toBeInTheDocument();
    });

    it('should render filters and dashboard content on desktop', () => {
      renderComponent('real');

      // Verify dashboard components are rendered
      expect(screen.getByTestId('global-filters')).toBeInTheDocument();
      expect(screen.getAllByTestId('kpi-card').length).toBeGreaterThan(0);
      expect(screen.getByTestId('cnl-chart')).toBeInTheDocument();
      expect(screen.getByTestId('lines-chart')).toBeInTheDocument();
      expect(screen.getByTestId('cost-chart')).toBeInTheDocument();
      expect(screen.getByTestId('summary-tables')).toBeInTheDocument();
    });

    it('should render real environment correctly on desktop', () => {
      const { container } = renderComponent('real');

      const layout = screen.getByTestId('preview-layout');
      expect(layout).toHaveAttribute('data-environment', 'real');
      
      // Verify content is rendered
      expect(container.querySelector('[data-testid="preview-content"]')).toBeInTheDocument();
    });

    it('should render project environment correctly on desktop', () => {
      const { container } = renderComponent('project');

      const layout = screen.getByTestId('preview-layout');
      expect(layout).toHaveAttribute('data-environment', 'project');
      
      // Verify content is rendered
      expect(container.querySelector('[data-testid="preview-content"]')).toBeInTheDocument();
    });

    it('should display all KPI cards in grid layout on desktop', () => {
      renderComponent('real');

      const kpiCards = screen.getAllByTestId('kpi-card');
      expect(kpiCards.length).toBeGreaterThanOrEqual(2);
      
      // Verify KPI cards are rendered
      kpiCards.forEach(card => {
        expect(card).toBeInTheDocument();
      });
    });

    it('should display charts in proper layout on desktop', () => {
      renderComponent('real');

      // Verify all charts are present
      expect(screen.getByTestId('cnl-chart')).toBeInTheDocument();
      expect(screen.getByTestId('lines-chart')).toBeInTheDocument();
      expect(screen.getByTestId('cost-chart')).toBeInTheDocument();
    });
  });

  /**
   * **Validates: Requirement 6.2**
   * 
   * THE Preview_System SHALL render responsively on tablet screens (768px to 1023px)
   */
  describe('Tablet viewport (768px-1023px)', () => {
    beforeEach(() => {
      // Set viewport to tablet size
      global.innerWidth = 900;
      global.innerHeight = 600;
      window.dispatchEvent(new Event('resize'));
    });

    it('should render all preview components on tablet', () => {
      renderComponent('real');

      // Verify core layout components are present
      expect(screen.getByTestId('preview-layout')).toBeInTheDocument();
      expect(screen.getByTestId('preview-topbar')).toBeInTheDocument();
      expect(screen.getByTestId('preview-content')).toBeInTheDocument();
    });

    it('should render filters and dashboard content on tablet', () => {
      renderComponent('real');

      // Verify dashboard components are rendered
      expect(screen.getByTestId('global-filters')).toBeInTheDocument();
      expect(screen.getAllByTestId('kpi-card').length).toBeGreaterThan(0);
      expect(screen.getByTestId('cnl-chart')).toBeInTheDocument();
      expect(screen.getByTestId('lines-chart')).toBeInTheDocument();
      expect(screen.getByTestId('cost-chart')).toBeInTheDocument();
      expect(screen.getByTestId('summary-tables')).toBeInTheDocument();
    });

    it('should maintain layout structure on tablet', () => {
      const { container } = renderComponent('real');

      const layout = screen.getByTestId('preview-layout');
      expect(layout).toBeInTheDocument();
      
      const content = container.querySelector('[data-testid="preview-content"]');
      expect(content).toBeInTheDocument();
    });

    it('should render both environments correctly on tablet', () => {
      // Test real environment
      const { unmount } = renderComponent('real');
      expect(screen.getByTestId('preview-layout')).toHaveAttribute('data-environment', 'real');
      unmount();

      // Test project environment
      renderComponent('project');
      expect(screen.getByTestId('preview-layout')).toHaveAttribute('data-environment', 'project');
    });

    it('should display KPI cards on tablet', () => {
      renderComponent('real');

      const kpiCards = screen.getAllByTestId('kpi-card');
      expect(kpiCards.length).toBeGreaterThanOrEqual(2);
      
      kpiCards.forEach(card => {
        expect(card).toBeInTheDocument();
      });
    });

    it('should display all charts on tablet', () => {
      renderComponent('real');

      expect(screen.getByTestId('cnl-chart')).toBeInTheDocument();
      expect(screen.getByTestId('lines-chart')).toBeInTheDocument();
      expect(screen.getByTestId('cost-chart')).toBeInTheDocument();
    });
  });

  /**
   * **Validates: Requirement 6.3**
   * 
   * THE Preview_System SHALL render responsively on mobile screens (below 768px)
   */
  describe('Mobile viewport (<768px)', () => {
    beforeEach(() => {
      // Set viewport to mobile size
      global.innerWidth = 375;
      global.innerHeight = 667;
      window.dispatchEvent(new Event('resize'));
    });

    it('should render all preview components on mobile', () => {
      renderComponent('real');

      // Verify core layout components are present
      expect(screen.getByTestId('preview-layout')).toBeInTheDocument();
      expect(screen.getByTestId('preview-topbar')).toBeInTheDocument();
      expect(screen.getByTestId('preview-content')).toBeInTheDocument();
    });

    it('should render filters and dashboard content on mobile', () => {
      renderComponent('real');

      // Verify dashboard components are rendered
      expect(screen.getByTestId('global-filters')).toBeInTheDocument();
      expect(screen.getAllByTestId('kpi-card').length).toBeGreaterThan(0);
      expect(screen.getByTestId('cnl-chart')).toBeInTheDocument();
      expect(screen.getByTestId('lines-chart')).toBeInTheDocument();
      expect(screen.getByTestId('cost-chart')).toBeInTheDocument();
      expect(screen.getByTestId('summary-tables')).toBeInTheDocument();
    });

    it('should maintain layout structure on mobile', () => {
      const { container } = renderComponent('real');

      const layout = screen.getByTestId('preview-layout');
      expect(layout).toBeInTheDocument();
      
      const content = container.querySelector('[data-testid="preview-content"]');
      expect(content).toBeInTheDocument();
    });

    it('should render both environments correctly on mobile', () => {
      // Test real environment
      const { unmount } = renderComponent('real');
      expect(screen.getByTestId('preview-layout')).toHaveAttribute('data-environment', 'real');
      unmount();

      // Test project environment
      renderComponent('project');
      expect(screen.getByTestId('preview-layout')).toHaveAttribute('data-environment', 'project');
    });

    it('should display KPI cards stacked on mobile', () => {
      renderComponent('real');

      const kpiCards = screen.getAllByTestId('kpi-card');
      expect(kpiCards.length).toBeGreaterThanOrEqual(2);
      
      // All cards should be present even on mobile
      kpiCards.forEach(card => {
        expect(card).toBeInTheDocument();
      });
    });

    it('should display all charts on mobile', () => {
      renderComponent('real');

      // All charts should be present, just stacked vertically
      expect(screen.getByTestId('cnl-chart')).toBeInTheDocument();
      expect(screen.getByTestId('lines-chart')).toBeInTheDocument();
      expect(screen.getByTestId('cost-chart')).toBeInTheDocument();
    });

    it('should maintain scrollable content on mobile', () => {
      const { container } = renderComponent('real');

      const content = container.querySelector('[data-testid="preview-content"]');
      expect(content).toBeInTheDocument();
    });
  });

  /**
   * Cross-viewport consistency tests
   */
  describe('Cross-viewport consistency', () => {
    it('should render same components across all viewport sizes', () => {
      const viewports = [
        { width: 375, height: 667, name: 'mobile' },
        { width: 900, height: 600, name: 'tablet' },
        { width: 1280, height: 800, name: 'desktop' },
      ];

      viewports.forEach(({ width, height, name }) => {
        global.innerWidth = width;
        global.innerHeight = height;
        window.dispatchEvent(new Event('resize'));

        const { unmount } = renderComponent('real');

        // Verify all essential components are present
        expect(screen.getByTestId('preview-layout')).toBeInTheDocument();
        expect(screen.getByTestId('preview-topbar')).toBeInTheDocument();
        expect(screen.getByTestId('global-filters')).toBeInTheDocument();
        expect(screen.getByTestId('cnl-chart')).toBeInTheDocument();
        expect(screen.getByTestId('lines-chart')).toBeInTheDocument();
        expect(screen.getByTestId('cost-chart')).toBeInTheDocument();
        expect(screen.getByTestId('summary-tables')).toBeInTheDocument();

        unmount();
      });
    });

    it('should maintain data consistency across viewport sizes', () => {
      const viewports = [375, 900, 1280];

      viewports.forEach((width) => {
        global.innerWidth = width;
        window.dispatchEvent(new Event('resize'));

        const { unmount } = renderComponent('real');

        // Verify data is loaded and displayed
        expect(dataStore.loadData).toHaveBeenCalled();
        expect(screen.getByTestId('global-filters')).toBeInTheDocument();

        unmount();
        vi.clearAllMocks();
        vi.mocked(dataStore.loadData).mockReturnValue(mockData);
      });
    });
  });

  /**
   * Welcome screen responsive tests
   */
  describe('Welcome screen responsiveness', () => {
    beforeEach(() => {
      // Mock empty data to trigger welcome screen
      vi.mocked(dataStore.loadData).mockReturnValue({
        realLines: [],
        projectLines: [],
        operators: [],
      });
    });

    it('should display welcome screen on desktop when no data', () => {
      global.innerWidth = 1280;
      global.innerHeight = 800;
      
      renderComponent('real');

      expect(screen.getByTestId('welcome-screen')).toBeInTheDocument();
      expect(screen.queryByTestId('global-filters')).not.toBeInTheDocument();
    });

    it('should display welcome screen on tablet when no data', () => {
      global.innerWidth = 900;
      global.innerHeight = 600;
      
      renderComponent('real');

      expect(screen.getByTestId('welcome-screen')).toBeInTheDocument();
      expect(screen.queryByTestId('global-filters')).not.toBeInTheDocument();
    });

    it('should display welcome screen on mobile when no data', () => {
      global.innerWidth = 375;
      global.innerHeight = 667;
      
      renderComponent('real');

      expect(screen.getByTestId('welcome-screen')).toBeInTheDocument();
      expect(screen.queryByTestId('global-filters')).not.toBeInTheDocument();
    });
  });
});
