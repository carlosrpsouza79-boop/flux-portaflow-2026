import { useNavigate } from 'react-router-dom';
import { ArrowRightLeft, CheckCircle, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { buildPreviewUrl } from '@/lib/preview-utils';
import type { FilterState } from '@/lib/types';

interface TopbarProps {
  environment: 'real' | 'project';
  filters?: FilterState;
}

export default function Topbar({ environment, filters }: TopbarProps) {
  const navigate = useNavigate();
  const isReal = environment === 'real';

  const handlePreview = () => {
    const previewUrl = buildPreviewUrl(environment, filters || {
      estado: '',
      cnl: '',
      operadora: '',
      periodoInicio: '',
      periodoFim: ''
    });
    window.open(previewUrl, '_blank');
  };

  return (
    <header className="h-14 bg-background border-b border-border flex items-center justify-between px-6">
      <div className="flex items-center gap-3">
        <span style={isReal
          ? { padding: '4px 12px', borderRadius: 999, fontSize: 12, fontWeight: 700, textTransform: 'uppercase' as const, letterSpacing: '1px', background: 'rgba(0,230,118,0.15)', border: '1px solid #00e676', color: '#00e676' }
          : { padding: '4px 12px', borderRadius: 999, fontSize: 12, fontWeight: 700, textTransform: 'uppercase' as const, letterSpacing: '1px', background: 'rgba(255,165,0,0.15)', border: '1px solid #ffaa00', color: '#ffaa00' }
        }>
          {isReal ? 'Ambiente Real' : 'Ambiente em Projeto'}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={handlePreview}
          className="border-border text-foreground hover:bg-accent gap-2"
        >
          <Eye className="h-3.5 w-3.5" />
          Modo Preview
        </Button>

        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate(isReal ? '/projeto' : '/')}
          className="border-primary/30 text-primary hover:bg-primary/10 gap-2"
        >
          {isReal ? (
            <>
              <ArrowRightLeft className="h-3.5 w-3.5" />
              Ver Projeto em Desenvolvimento
            </>
          ) : (
            <>
              <CheckCircle className="h-3.5 w-3.5" />
              Ver Migrações Reais
            </>
          )}
        </Button>
      </div>
    </header>
  );
}
