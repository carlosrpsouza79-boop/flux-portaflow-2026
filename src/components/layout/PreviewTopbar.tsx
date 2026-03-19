import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRightLeft, CheckCircle, Copy, X, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { copyToClipboard, buildPreviewUrl } from '@/lib/preview-utils';
import { parseFiltersFromUrl } from '@/lib/preview-utils';
import { toast } from '@/hooks/use-toast';

interface PreviewTopbarProps {
  environment: 'real' | 'project';
  onExit: () => void;
}

export default function PreviewTopbar({ environment, onExit }: PreviewTopbarProps) {
  const navigate = useNavigate();
  const [copySuccess, setCopySuccess] = useState(false);
  const isReal = environment === 'real';

  const handleCopyUrl = async () => {
    try {
      // Capture current filter state from URL
      const searchParams = new URLSearchParams(window.location.search);
      const filters = parseFiltersFromUrl(searchParams);
      
      // Build complete URL with query parameters
      const url = buildPreviewUrl(environment, filters);
      
      // Copy to clipboard using Clipboard API with fallback
      await copyToClipboard(url);
      
      // Show success state and toast confirmation
      setCopySuccess(true);
      toast({
        title: "URL copiada!",
        description: "O link do preview foi copiado para a área de transferência.",
        duration: 3000,
      });
      
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (error) {
      console.error('Failed to copy URL:', error);
      
      // Show error toast if copy fails
      toast({
        title: "Erro ao copiar",
        description: "Não foi possível copiar a URL. Tente novamente.",
        variant: "destructive",
        duration: 3000,
      });
    }
  };

  const handleToggleEnvironment = () => {
    try {
      const targetPath = isReal ? '/preview/projeto' : '/preview/real';
      const currentParams = new URLSearchParams(window.location.search);
      const targetUrl = `${targetPath}?${currentParams.toString()}`;
      
      console.debug(`[Preview] Navigating to ${targetPath}`);
      navigate(targetUrl);
    } catch (error) {
      console.error('[Preview] Navigation error during environment toggle:', error);
      
      // Show error toast
      toast({
        title: "Erro de navegação",
        description: "Não foi possível alternar entre ambientes. Tente novamente.",
        variant: "destructive",
        duration: 3000,
      });
      
      // Fallback: try direct navigation without query params
      try {
        const fallbackPath = isReal ? '/preview/projeto' : '/preview/real';
        navigate(fallbackPath);
      } catch (fallbackError) {
        console.error('[Preview] Fallback navigation also failed:', fallbackError);
      }
    }
  };

  return (
    <TooltipProvider>
      <header className="h-14 bg-background border-b border-border flex items-center justify-between px-4 md:px-6">
        <div className="flex items-center gap-2 md:gap-3">
          <Badge variant="secondary" className="text-xs font-semibold uppercase tracking-wider">
            Preview
          </Badge>
          <span className={`hidden sm:inline-flex px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider ${
            isReal
              ? 'bg-success/15 text-success'
              : 'bg-warning/15 text-warning'
          }`}>
            {isReal ? 'Real' : 'Projeto'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                onClick={handleToggleEnvironment}
                className="border-primary/30 text-primary hover:bg-primary/10 gap-2"
              >
                {isReal ? (
                  <>
                    <ArrowRightLeft className="h-3.5 w-3.5" />
                    <span className="hidden md:inline">Ver Projeto</span>
                  </>
                ) : (
                  <>
                    <CheckCircle className="h-3.5 w-3.5" />
                    <span className="hidden md:inline">Ver Real</span>
                  </>
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {isReal ? 'Alternar para Projeto' : 'Alternar para Real'}
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopyUrl}
                className="gap-2"
              >
                {copySuccess ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-success" />
                    <span className="hidden md:inline text-success">Copiado!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span className="hidden md:inline">Copiar URL</span>
                  </>
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {copySuccess ? 'URL copiada!' : 'Copiar URL do preview'}
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                onClick={onExit}
                className="gap-2"
              >
                <X className="h-4 w-4" />
                <span className="hidden md:inline">Sair</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              Sair do preview
            </TooltipContent>
          </Tooltip>
        </div>
      </header>
    </TooltipProvider>
  );
}
