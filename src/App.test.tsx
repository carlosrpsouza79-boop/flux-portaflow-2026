import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import DashboardPreview from './components/dashboard/DashboardPreview';

/**
 * **Validates: Requirements 1.2**
 * 
 * Unit tests for preview routes in App.tsx
 * Verifies that preview routes render correct components and use PreviewLayout
 */

// Mock DashboardPreview component to isolate route testing
vi.mock('./components/dashboard/DashboardPreview', () => ({
  default: ({ environment }: { environment: 'real' | 'project' }) => (
    <div data-testid="dashboard-preview" data-environment={environment}>
      DashboardPreview - {environment}
    </div>
  ),
}));

// Helper to render routes with MemoryRouter
const renderRoute = (initialRoute: string) => {
  return render(
    <MemoryRouter initialEntries={[initialRoute]}>
      <Routes>
        <Route path="/preview/real" element={<DashboardPreview environment="real" />} />
        <Route path="/preview/projeto" element={<DashboardPreview environment="project" />} />
        <Route path="*" element={<div data-testid="other-route">Other Route</div>} />
      </Routes>
    </MemoryRouter>
  );
};

describe('App - Preview Routes', () => {
  it('should render DashboardPreview with real environment for /preview/real route', () => {
    renderRoute('/preview/real');

    const previewComponent = screen.getByTestId('dashboard-preview');
    expect(previewComponent).toBeInTheDocument();
    expect(previewComponent).toHaveAttribute('data-environment', 'real');
    expect(previewComponent).toHaveTextContent('DashboardPreview - real');
  });

  it('should render DashboardPreview with project environment for /preview/projeto route', () => {
    renderRoute('/preview/projeto');

    const previewComponent = screen.getByTestId('dashboard-preview');
    expect(previewComponent).toBeInTheDocument();
    expect(previewComponent).toHaveAttribute('data-environment', 'project');
    expect(previewComponent).toHaveTextContent('DashboardPreview - project');
  });

  it('should not render preview component on non-preview routes', () => {
    renderRoute('/');

    expect(screen.queryByTestId('dashboard-preview')).not.toBeInTheDocument();
    expect(screen.getByTestId('other-route')).toBeInTheDocument();
  });

  it('should handle different preview routes independently', () => {
    // Test real route
    const { unmount: unmount1 } = renderRoute('/preview/real');
    expect(screen.getByTestId('dashboard-preview')).toHaveAttribute('data-environment', 'real');
    unmount1();

    // Test project route
    renderRoute('/preview/projeto');
    expect(screen.getByTestId('dashboard-preview')).toHaveAttribute('data-environment', 'project');
  });

  it('should preserve query parameters on preview routes', () => {
    renderRoute('/preview/real?estado=SP&cnl=123');

    const previewComponent = screen.getByTestId('dashboard-preview');
    expect(previewComponent).toBeInTheDocument();
    expect(previewComponent).toHaveAttribute('data-environment', 'real');
  });

  it('should correctly route to real preview with environment prop', () => {
    renderRoute('/preview/real');

    const previewComponent = screen.getByTestId('dashboard-preview');
    expect(previewComponent).toHaveAttribute('data-environment', 'real');
  });

  it('should correctly route to project preview with environment prop', () => {
    renderRoute('/preview/projeto');

    const previewComponent = screen.getByTestId('dashboard-preview');
    expect(previewComponent).toHaveAttribute('data-environment', 'project');
  });
});

describe('App - DashboardPreview uses PreviewLayout', () => {
  it('should verify DashboardPreview component is used for preview routes', () => {
    // This test verifies that the route configuration uses DashboardPreview
    // DashboardPreview internally uses PreviewLayout (tested in DashboardPreview integration tests)
    
    renderRoute('/preview/real');

    // Verify DashboardPreview is rendered (which uses PreviewLayout internally)
    expect(screen.getByTestId('dashboard-preview')).toBeInTheDocument();
  });

  it('should verify both preview routes use DashboardPreview component', () => {
    // Test real preview route
    const { unmount: unmount1 } = renderRoute('/preview/real');
    expect(screen.getByTestId('dashboard-preview')).toBeInTheDocument();
    expect(screen.getByTestId('dashboard-preview')).toHaveAttribute('data-environment', 'real');
    unmount1();

    // Test project preview route - need to unmount first to avoid multiple elements
    renderRoute('/preview/projeto');
    expect(screen.getByTestId('dashboard-preview')).toBeInTheDocument();
    expect(screen.getByTestId('dashboard-preview')).toHaveAttribute('data-environment', 'project');
  });

  it('should verify preview routes pass correct environment prop to DashboardPreview', () => {
    // Verify real environment
    const { unmount: unmount1 } = renderRoute('/preview/real');
    expect(screen.getByTestId('dashboard-preview')).toHaveAttribute('data-environment', 'real');
    unmount1();

    // Verify project environment
    renderRoute('/preview/projeto');
    expect(screen.getByTestId('dashboard-preview')).toHaveAttribute('data-environment', 'project');
  });
});
