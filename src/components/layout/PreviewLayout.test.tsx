import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import PreviewLayout from './PreviewLayout';

// Mock PreviewTopbar since it's tested separately
vi.mock('./PreviewTopbar', () => ({
  default: ({ environment, onExit }: { environment: string; onExit: () => void }) => (
    <div data-testid="preview-topbar">
      <span data-testid="environment">{environment}</span>
      <button onClick={onExit} data-testid="exit-button">Exit</button>
    </div>
  ),
}));

describe('PreviewLayout', () => {
  const mockOnExit = vi.fn();

  const renderWithRouter = (ui: React.ReactElement) => {
    return render(<BrowserRouter>{ui}</BrowserRouter>);
  };

  it('should render PreviewTopbar with correct environment prop', () => {
    renderWithRouter(
      <PreviewLayout environment="real" onExit={mockOnExit}>
        <div>Content</div>
      </PreviewLayout>
    );

    expect(screen.getByTestId('preview-topbar')).toBeInTheDocument();
    expect(screen.getByTestId('environment')).toHaveTextContent('real');
  });

  it('should render PreviewTopbar with project environment', () => {
    renderWithRouter(
      <PreviewLayout environment="project" onExit={mockOnExit}>
        <div>Content</div>
      </PreviewLayout>
    );

    expect(screen.getByTestId('environment')).toHaveTextContent('project');
  });

  it('should render children content below topbar', () => {
    renderWithRouter(
      <PreviewLayout environment="real" onExit={mockOnExit}>
        <div data-testid="dashboard-content">Dashboard Content</div>
      </PreviewLayout>
    );

    expect(screen.getByTestId('dashboard-content')).toBeInTheDocument();
    expect(screen.getByTestId('dashboard-content')).toHaveTextContent('Dashboard Content');
  });

  it('should pass onExit handler to PreviewTopbar', () => {
    renderWithRouter(
      <PreviewLayout environment="real" onExit={mockOnExit}>
        <div>Content</div>
      </PreviewLayout>
    );

    const exitButton = screen.getByTestId('exit-button');
    exitButton.click();

    expect(mockOnExit).toHaveBeenCalledTimes(1);
  });

  it('should not render Sidebar component', () => {
    const { container } = renderWithRouter(
      <PreviewLayout environment="real" onExit={mockOnExit}>
        <div>Content</div>
      </PreviewLayout>
    );

    // Sidebar typically has specific classes or data attributes
    // Check that the layout doesn't have the sidebar structure
    const sidebar = container.querySelector('[data-testid="sidebar"]');
    expect(sidebar).not.toBeInTheDocument();
  });

  it('should apply consistent theme styling', () => {
    const { container } = renderWithRouter(
      <PreviewLayout environment="real" onExit={mockOnExit}>
        <div>Content</div>
      </PreviewLayout>
    );

    const layoutDiv = container.firstChild as HTMLElement;
    expect(layoutDiv).toHaveClass('bg-background');
    expect(layoutDiv).toHaveClass('min-h-screen');
  });

  it('should render main content area with proper structure', () => {
    const { container } = renderWithRouter(
      <PreviewLayout environment="real" onExit={mockOnExit}>
        <div>Content</div>
      </PreviewLayout>
    );

    const main = container.querySelector('main');
    expect(main).toBeInTheDocument();
    expect(main).toHaveClass('flex-1');
    expect(main).toHaveClass('overflow-auto');
  });

  it('should render multiple children correctly', () => {
    renderWithRouter(
      <PreviewLayout environment="real" onExit={mockOnExit}>
        <div data-testid="child-1">Child 1</div>
        <div data-testid="child-2">Child 2</div>
        <div data-testid="child-3">Child 3</div>
      </PreviewLayout>
    );

    expect(screen.getByTestId('child-1')).toBeInTheDocument();
    expect(screen.getByTestId('child-2')).toBeInTheDocument();
    expect(screen.getByTestId('child-3')).toBeInTheDocument();
  });

  it('should maintain layout structure with empty children', () => {
    const { container } = renderWithRouter(
      <PreviewLayout environment="real" onExit={mockOnExit}>
        {null}
      </PreviewLayout>
    );

    expect(screen.getByTestId('preview-topbar')).toBeInTheDocument();
    const main = container.querySelector('main');
    expect(main).toBeInTheDocument();
  });

  it('should use flex column layout', () => {
    const { container } = renderWithRouter(
      <PreviewLayout environment="real" onExit={mockOnExit}>
        <div>Content</div>
      </PreviewLayout>
    );

    const layoutDiv = container.firstChild as HTMLElement;
    expect(layoutDiv).toHaveClass('flex');
    expect(layoutDiv).toHaveClass('flex-col');
  });

  describe('Responsive behavior', () => {
    it('should be responsive on desktop (1024px+)', () => {
      // Set viewport to desktop size
      global.innerWidth = 1280;
      global.innerHeight = 800;
      
      const { container } = renderWithRouter(
        <PreviewLayout environment="real" onExit={mockOnExit}>
          <div data-testid="content">Desktop Content</div>
        </PreviewLayout>
      );

      // Verify layout structure is maintained
      expect(screen.getByTestId('preview-topbar')).toBeInTheDocument();
      expect(screen.getByTestId('content')).toBeInTheDocument();
      
      const layoutDiv = container.firstChild as HTMLElement;
      expect(layoutDiv).toHaveClass('min-h-screen');
      expect(layoutDiv).toHaveClass('flex-col');
    });

    it('should be responsive on tablet (768px-1023px)', () => {
      // Set viewport to tablet size
      global.innerWidth = 900;
      global.innerHeight = 600;
      
      const { container } = renderWithRouter(
        <PreviewLayout environment="real" onExit={mockOnExit}>
          <div data-testid="content">Tablet Content</div>
        </PreviewLayout>
      );

      // Verify layout structure is maintained
      expect(screen.getByTestId('preview-topbar')).toBeInTheDocument();
      expect(screen.getByTestId('content')).toBeInTheDocument();
      
      const layoutDiv = container.firstChild as HTMLElement;
      expect(layoutDiv).toHaveClass('min-h-screen');
      expect(layoutDiv).toHaveClass('flex-col');
    });

    it('should be responsive on mobile (<768px)', () => {
      // Set viewport to mobile size
      global.innerWidth = 375;
      global.innerHeight = 667;
      
      const { container } = renderWithRouter(
        <PreviewLayout environment="real" onExit={mockOnExit}>
          <div data-testid="content">Mobile Content</div>
        </PreviewLayout>
      );

      // Verify layout structure is maintained
      expect(screen.getByTestId('preview-topbar')).toBeInTheDocument();
      expect(screen.getByTestId('content')).toBeInTheDocument();
      
      const layoutDiv = container.firstChild as HTMLElement;
      expect(layoutDiv).toHaveClass('min-h-screen');
      expect(layoutDiv).toHaveClass('flex-col');
    });

    it('should maintain scrollable content area on all screen sizes', () => {
      const { container } = renderWithRouter(
        <PreviewLayout environment="real" onExit={mockOnExit}>
          <div>Content</div>
        </PreviewLayout>
      );

      const main = container.querySelector('main');
      expect(main).toHaveClass('overflow-auto');
      expect(main).toHaveClass('flex-1');
    });
  });
});
