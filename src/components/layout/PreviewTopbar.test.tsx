import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import PreviewTopbar from './PreviewTopbar';
import * as previewUtils from '@/lib/preview-utils';
import { toast } from '@/hooks/use-toast';

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock('@/lib/preview-utils', () => ({
  copyToClipboard: vi.fn(),
  buildPreviewUrl: vi.fn(),
  parseFiltersFromUrl: vi.fn(),
}));

vi.mock('@/hooks/use-toast', () => ({
  toast: vi.fn(),
}));

const renderComponent = (props: { environment: 'real' | 'project'; onExit: () => void }) => {
  return render(
    <BrowserRouter>
      <PreviewTopbar {...props} />
    </BrowserRouter>
  );
};

describe('PreviewTopbar', () => {
  const mockOnExit = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    delete (window as any).location;
    (window as any).location = { href: 'http://localhost/preview/real', search: '', origin: 'http://localhost' };
    
    // Setup default mocks
    vi.mocked(previewUtils.parseFiltersFromUrl).mockReturnValue({
      estado: '',
      cnl: '',
      operadora: '',
      periodoInicio: '',
      periodoFim: '',
    });
    vi.mocked(previewUtils.buildPreviewUrl).mockReturnValue('http://localhost/preview/real');
  });

  it('should render preview badge', () => {
    renderComponent({ environment: 'real', onExit: mockOnExit });
    expect(screen.getByText('Preview')).toBeInTheDocument();
  });

  it('should render environment indicator for real', () => {
    renderComponent({ environment: 'real', onExit: mockOnExit });
    expect(screen.getByText('Real')).toBeInTheDocument();
  });

  it('should render environment indicator for project', () => {
    renderComponent({ environment: 'project', onExit: mockOnExit });
    expect(screen.getByText('Projeto')).toBeInTheDocument();
  });

  it('should render navigation button with correct text for real environment', () => {
    renderComponent({ environment: 'real', onExit: mockOnExit });
    expect(screen.getByText('Ver Projeto')).toBeInTheDocument();
  });

  it('should render navigation button with correct text for project environment', () => {
    renderComponent({ environment: 'project', onExit: mockOnExit });
    expect(screen.getByText('Ver Real')).toBeInTheDocument();
  });

  it('should render copy URL button', () => {
    renderComponent({ environment: 'real', onExit: mockOnExit });
    expect(screen.getByText('Copiar URL')).toBeInTheDocument();
  });

  it('should render exit button', () => {
    renderComponent({ environment: 'real', onExit: mockOnExit });
    expect(screen.getByText('Sair')).toBeInTheDocument();
  });

  it('should call onExit when exit button is clicked', () => {
    renderComponent({ environment: 'real', onExit: mockOnExit });
    const exitButton = screen.getByText('Sair');
    fireEvent.click(exitButton);
    expect(mockOnExit).toHaveBeenCalledTimes(1);
  });

  it('should navigate to project preview when toggle button is clicked from real', () => {
    renderComponent({ environment: 'real', onExit: mockOnExit });
    const toggleButton = screen.getByText('Ver Projeto');
    fireEvent.click(toggleButton);
    expect(mockNavigate).toHaveBeenCalledWith('/preview/projeto?');
  });

  it('should navigate to real preview when toggle button is clicked from project', () => {
    renderComponent({ environment: 'project', onExit: mockOnExit });
    const toggleButton = screen.getByText('Ver Real');
    fireEvent.click(toggleButton);
    expect(mockNavigate).toHaveBeenCalledWith('/preview/real?');
  });

  it('should preserve query params when toggling environment', () => {
    (window as any).location.search = '?estado=SP&cnl=11';
    renderComponent({ environment: 'real', onExit: mockOnExit });
    const toggleButton = screen.getByText('Ver Projeto');
    fireEvent.click(toggleButton);
    expect(mockNavigate).toHaveBeenCalledWith('/preview/projeto?estado=SP&cnl=11');
  });

  it('should call copyToClipboard with current URL when copy button is clicked', async () => {
    vi.mocked(previewUtils.copyToClipboard).mockResolvedValue();
    vi.mocked(previewUtils.buildPreviewUrl).mockReturnValue('http://localhost/preview/real');
    
    renderComponent({ environment: 'real', onExit: mockOnExit });
    const copyButton = screen.getByText('Copiar URL');
    fireEvent.click(copyButton);
    
    await waitFor(() => {
      expect(previewUtils.buildPreviewUrl).toHaveBeenCalledWith('real', expect.any(Object));
      expect(previewUtils.copyToClipboard).toHaveBeenCalledWith('http://localhost/preview/real');
    });
  });

  it('should show success feedback after copying URL', async () => {
    vi.mocked(previewUtils.copyToClipboard).mockResolvedValue();
    vi.mocked(previewUtils.buildPreviewUrl).mockReturnValue('http://localhost/preview/real');
    
    renderComponent({ environment: 'real', onExit: mockOnExit });
    const copyButton = screen.getByText('Copiar URL');
    fireEvent.click(copyButton);
    
    await waitFor(() => {
      expect(screen.getByText('Copiado!')).toBeInTheDocument();
      expect(toast).toHaveBeenCalledWith({
        title: "URL copiada!",
        description: "O link do preview foi copiado para a área de transferência.",
        duration: 3000,
      });
    });
  });

  it('should reset copy success feedback after 2 seconds', async () => {
    vi.useFakeTimers();
    vi.mocked(previewUtils.copyToClipboard).mockResolvedValue();
    vi.mocked(previewUtils.buildPreviewUrl).mockReturnValue('http://localhost/preview/real');
    
    renderComponent({ environment: 'real', onExit: mockOnExit });
    const copyButton = screen.getByText('Copiar URL');
    fireEvent.click(copyButton);
    
    // Wait for the copy to complete
    await vi.waitFor(() => {
      expect(screen.getByText('Copiado!')).toBeInTheDocument();
    });
    
    // Advance timers and check if text resets
    vi.advanceTimersByTime(2000);
    
    await vi.waitFor(() => {
      expect(screen.getByText('Copiar URL')).toBeInTheDocument();
    });
    
    vi.useRealTimers();
  });

  it('should handle copy error gracefully', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.mocked(previewUtils.copyToClipboard).mockRejectedValue(new Error('Copy failed'));
    vi.mocked(previewUtils.buildPreviewUrl).mockReturnValue('http://localhost/preview/real');
    
    renderComponent({ environment: 'real', onExit: mockOnExit });
    const copyButton = screen.getByText('Copiar URL');
    fireEvent.click(copyButton);
    
    // Wait for the error to be handled
    await waitFor(() => {
      expect(consoleError).toHaveBeenCalledWith('Failed to copy URL:', expect.any(Error));
      expect(toast).toHaveBeenCalledWith({
        title: "Erro ao copiar",
        description: "Não foi possível copiar a URL. Tente novamente.",
        variant: "destructive",
        duration: 3000,
      });
    });
    
    consoleError.mockRestore();
  });

  describe('Responsive behavior', () => {
    it('should adjust layout for desktop screens (1024px+)', () => {
      // Set viewport to desktop size
      global.innerWidth = 1280;
      global.innerHeight = 800;
      
      const { container } = renderComponent({ environment: 'real', onExit: mockOnExit });
      
      // Verify all text labels are visible on desktop
      expect(screen.getByText('Ver Projeto')).toBeInTheDocument();
      expect(screen.getByText('Copiar URL')).toBeInTheDocument();
      expect(screen.getByText('Sair')).toBeInTheDocument();
      
      // Verify header has proper padding for desktop
      const header = container.querySelector('header');
      expect(header).toHaveClass('px-4', 'md:px-6');
    });

    it('should adjust layout for tablet screens (768px-1023px)', () => {
      // Set viewport to tablet size
      global.innerWidth = 900;
      global.innerHeight = 600;
      
      const { container } = renderComponent({ environment: 'real', onExit: mockOnExit });
      
      // Verify essential elements are present
      expect(screen.getByText('Preview')).toBeInTheDocument();
      expect(screen.getByText('Real')).toBeInTheDocument();
      
      // Verify header structure
      const header = container.querySelector('header');
      expect(header).toBeInTheDocument();
      expect(header).toHaveClass('h-14');
    });

    it('should adjust layout for mobile screens (<768px)', () => {
      // Set viewport to mobile size
      global.innerWidth = 375;
      global.innerHeight = 667;
      
      const { container } = renderComponent({ environment: 'real', onExit: mockOnExit });
      
      // Verify essential elements are present
      expect(screen.getByText('Preview')).toBeInTheDocument();
      
      // Verify header structure is maintained
      const header = container.querySelector('header');
      expect(header).toBeInTheDocument();
      expect(header).toHaveClass('h-14');
      
      // Verify buttons are still functional even if text is hidden
      const buttons = container.querySelectorAll('button');
      expect(buttons.length).toBeGreaterThan(0);
    });

    it('should maintain button functionality across all screen sizes', () => {
      const screenSizes = [
        { width: 375, height: 667, name: 'mobile' },
        { width: 900, height: 600, name: 'tablet' },
        { width: 1280, height: 800, name: 'desktop' },
      ];

      screenSizes.forEach(({ width, height, name }) => {
        global.innerWidth = width;
        global.innerHeight = height;
        
        const { unmount } = renderComponent({ environment: 'real', onExit: mockOnExit });
        
        // Verify all buttons are present and clickable
        const buttons = screen.getAllByRole('button');
        expect(buttons.length).toBeGreaterThanOrEqual(3); // Toggle, Copy, Exit
        
        unmount();
        vi.clearAllMocks();
      });
    });

    it('should show environment badge on all screen sizes', () => {
      const screenSizes = [375, 900, 1280];

      screenSizes.forEach((width) => {
        global.innerWidth = width;
        
        const { unmount } = renderComponent({ environment: 'real', onExit: mockOnExit });
        
        expect(screen.getByText('Preview')).toBeInTheDocument();
        
        unmount();
      });
    });

    it('should maintain proper spacing between elements on different screens', () => {
      const { container } = renderComponent({ environment: 'real', onExit: mockOnExit });
      
      const header = container.querySelector('header');
      expect(header).toHaveClass('flex', 'items-center', 'justify-between');
      
      // Verify gap classes for responsive spacing
      const leftSection = header?.querySelector('.flex.items-center.gap-2');
      expect(leftSection).toBeInTheDocument();
      
      const rightSection = header?.querySelectorAll('.flex.items-center.gap-2')[1];
      expect(rightSection).toBeInTheDocument();
    });
  });
});
