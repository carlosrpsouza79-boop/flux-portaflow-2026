import { Component, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Props {
  children: ReactNode;
  environment: 'real' | 'project';
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: React.ErrorInfo | null;
}

/**
 * Error Boundary para capturar erros no modo preview
 * Exibe uma mensagem amigável e opções de recuperação
 */
export default class PreviewErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('[Preview] Error boundary caught an error:', error);
    console.error('[Preview] Error info:', errorInfo);
    
    this.setState({
      error,
      errorInfo,
    });
  }

  handleReset = () => {
    console.debug('[Preview] Resetting error boundary');
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
  };

  handleReload = () => {
    console.debug('[Preview] Reloading page');
    window.location.reload();
  };

  handleGoHome = () => {
    console.debug('[Preview] Navigating to home');
    const homePath = this.props.environment === 'real' ? '/' : '/projeto';
    window.location.href = homePath;
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-background flex items-center justify-center p-6">
          <div className="max-w-2xl w-full space-y-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-destructive/10">
                <AlertTriangle className="h-8 w-8 text-destructive" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">
                  Erro no Preview
                </h1>
                <p className="text-muted-foreground">
                  Ocorreu um erro ao carregar o preview do dashboard
                </p>
              </div>
            </div>

            <div className="bg-muted/50 border border-border rounded-lg p-4 space-y-2">
              <p className="text-sm font-semibold text-foreground">
                Detalhes do erro:
              </p>
              <p className="text-sm text-muted-foreground font-mono">
                {this.state.error?.message || 'Erro desconhecido'}
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Button
                onClick={this.handleReset}
                variant="default"
                className="gap-2"
              >
                <RefreshCw className="h-4 w-4" />
                Tentar Novamente
              </Button>
              
              <Button
                onClick={this.handleReload}
                variant="outline"
                className="gap-2"
              >
                <RefreshCw className="h-4 w-4" />
                Recarregar Página
              </Button>
              
              <Button
                onClick={this.handleGoHome}
                variant="outline"
                className="gap-2"
              >
                <Home className="h-4 w-4" />
                Voltar ao Dashboard
              </Button>
            </div>

            {process.env.NODE_ENV === 'development' && this.state.errorInfo && (
              <details className="bg-muted/30 border border-border rounded-lg p-4">
                <summary className="text-sm font-semibold text-foreground cursor-pointer">
                  Stack Trace (desenvolvimento)
                </summary>
                <pre className="mt-2 text-xs text-muted-foreground overflow-auto">
                  {this.state.errorInfo.componentStack}
                </pre>
              </details>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
