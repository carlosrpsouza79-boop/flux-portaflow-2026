import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import DashboardPreview from './DashboardPreview';
import * as dataStore from '@/lib/data-store';
import type { AppData } from '@/lib/types';

/**
 * Unit Tests for Data Consistency between Normal and Preview Modes
 * 
 * These tests verify:
 * - Data-store is shared between modes (Requirement 8.1)
 * - WelcomeScreen renders when no data (Requirement 8.4)
 * - Same data source is used in both contexts
 */

// Mock the data-store module
vi.mock('@/lib/data-store', () => ({
  loadData: vi.fn(),
  hasUnconfiguredOperators: vi.fn(() => false),
  getOperatorCost: vi.fn((data, operadora) => {
    const op = data.operatorCosts.find((o: any) => o.operadora === operadora);
    return op?.custoMensal ?? 0;
  }),
}));

const mockEmptyData: AppData = {
  realLines: [],
  projectLines: [],
  operatorCosts: [],
  fluxCostPerLine: 0,
  realSpreadsheets: [],
  projectSpreadsheets: [],
};

const mockDataWithLines: AppData = {
  realLines: [
    {
      numeroLinha: '11999999999',
      estado: 'SP',
      cnl: 'CNL1',
      operadoraAnterior: 'Vivo',
      dataPortabilidade: '2024-01-15',
    },
  ],
  projectLines: [
    {
      numeroLinha: '21999999999',
      estado: 'RJ',
      cnl: 'CNL2',
      operadoraAnterior: 'Claro',
      dataPortabilidade: '2024-02-20',
    },
  ],
  operatorCosts: [
    { operadora: 'Vivo', custoMensal: 50, configured: true },
    { operadora: 'Claro', custoMensal: 45, configured: true },
  ],
  fluxCostPerLine: 30,
  realSpreadsheets: [],
  projectSpreadsheets: [],
};

describe('Data Consistency - Data Store Sharing', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // **Validates: Requirement 8.1**
  it('should use loadData from data-store in preview mode', () => {
    vi.mocked(dataStore.loadData).mockReturnValue(mockEmptyData);

    render(
      <BrowserRouter>
        <DashboardPreview environment="real" />
      </BrowserRouter>
    );

    // Verify that loadData was called (same function used in normal mode)
    expect(dataStore.loadData).toHaveBeenCalled();
  });

  it('should call loadData on mount', () => {
    vi.mocked(dataStore.loadData).mockReturnValue(mockEmptyData);

    render(
      <BrowserRouter>
        <DashboardPreview environment="real" />
      </BrowserRouter>
    );

    // Should call loadData during component initialization
    expect(dataStore.loadData).toHaveBeenCalled();
  });

  it('should use the same data-store for both real and project environments', () => {
    vi.mocked(dataStore.loadData).mockReturnValue(mockDataWithLines);

    const { unmount } = render(
      <BrowserRouter>
        <DashboardPreview environment="real" />
      </BrowserRouter>
    );

    const callCountReal = vi.mocked(dataStore.loadData).mock.calls.length;
    unmount();

    vi.clearAllMocks();
    vi.mocked(dataStore.loadData).mockReturnValue(mockDataWithLines);

    render(
      <BrowserRouter>
        <DashboardPreview environment="project" />
      </BrowserRouter>
    );

    const callCountProject = vi.mocked(dataStore.loadData).mock.calls.length;

    // Both should call loadData the same way
    expect(callCountReal).toBe(callCountProject);
  });
});

describe('Data Consistency - WelcomeScreen Rendering', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // **Validates: Requirement 8.4**
  it('should render WelcomeScreen when realLines is empty', () => {
    vi.mocked(dataStore.loadData).mockReturnValue(mockEmptyData);

    render(
      <BrowserRouter>
        <DashboardPreview environment="real" />
      </BrowserRouter>
    );

    expect(screen.getByText('Nenhuma planilha carregada')).toBeInTheDocument();
  });

  it('should render WelcomeScreen when projectLines is empty', () => {
    vi.mocked(dataStore.loadData).mockReturnValue(mockEmptyData);

    render(
      <BrowserRouter>
        <DashboardPreview environment="project" />
      </BrowserRouter>
    );

    expect(screen.getByText('Nenhuma planilha carregada')).toBeInTheDocument();
  });

  it('should NOT render WelcomeScreen when realLines has data', () => {
    vi.mocked(dataStore.loadData).mockReturnValue(mockDataWithLines);

    render(
      <BrowserRouter>
        <DashboardPreview environment="real" />
      </BrowserRouter>
    );

    expect(screen.queryByText('Nenhuma planilha carregada')).not.toBeInTheDocument();
  });

  it('should NOT render WelcomeScreen when projectLines has data', () => {
    vi.mocked(dataStore.loadData).mockReturnValue(mockDataWithLines);

    render(
      <BrowserRouter>
        <DashboardPreview environment="project" />
      </BrowserRouter>
    );

    expect(screen.queryByText('Nenhuma planilha carregada')).not.toBeInTheDocument();
  });

  it('should render dashboard content when data is available', () => {
    vi.mocked(dataStore.loadData).mockReturnValue(mockDataWithLines);

    render(
      <BrowserRouter>
        <DashboardPreview environment="real" />
      </BrowserRouter>
    );

    // Should render KPI cards (part of dashboard content)
    expect(screen.getByText('Linhas Migradas')).toBeInTheDocument();
  });
});

describe('Data Consistency - Environment-Specific Data', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should use realLines for real environment', () => {
    const dataWithOnlyReal: AppData = {
      ...mockEmptyData,
      realLines: [
        {
          numeroLinha: '11999999999',
          estado: 'SP',
          cnl: 'CNL1',
          operadoraAnterior: 'Vivo',
          dataPortabilidade: '2024-01-15',
        },
      ],
    };

    vi.mocked(dataStore.loadData).mockReturnValue(dataWithOnlyReal);

    render(
      <BrowserRouter>
        <DashboardPreview environment="real" />
      </BrowserRouter>
    );

    // Should show dashboard (not WelcomeScreen) because realLines has data
    expect(screen.queryByText('Nenhuma planilha carregada')).not.toBeInTheDocument();
    expect(screen.getByText('Linhas Migradas')).toBeInTheDocument();
  });

  it('should use projectLines for project environment', () => {
    const dataWithOnlyProject: AppData = {
      ...mockEmptyData,
      projectLines: [
        {
          numeroLinha: '21999999999',
          estado: 'RJ',
          cnl: 'CNL2',
          operadoraAnterior: 'Claro',
          dataPortabilidade: '2024-02-20',
        },
      ],
    };

    vi.mocked(dataStore.loadData).mockReturnValue(dataWithOnlyProject);

    render(
      <BrowserRouter>
        <DashboardPreview environment="project" />
      </BrowserRouter>
    );

    // Should show dashboard (not WelcomeScreen) because projectLines has data
    expect(screen.queryByText('Nenhuma planilha carregada')).not.toBeInTheDocument();
    expect(screen.getByText('Linhas Previstas')).toBeInTheDocument();
  });

  it('should show WelcomeScreen for real environment when only projectLines has data', () => {
    const dataWithOnlyProject: AppData = {
      ...mockEmptyData,
      projectLines: [
        {
          numeroLinha: '21999999999',
          estado: 'RJ',
          cnl: 'CNL2',
          operadoraAnterior: 'Claro',
          dataPortabilidade: '2024-02-20',
        },
      ],
    };

    vi.mocked(dataStore.loadData).mockReturnValue(dataWithOnlyProject);

    render(
      <BrowserRouter>
        <DashboardPreview environment="real" />
      </BrowserRouter>
    );

    // Should show WelcomeScreen because realLines is empty
    expect(screen.getByText('Nenhuma planilha carregada')).toBeInTheDocument();
  });
});
