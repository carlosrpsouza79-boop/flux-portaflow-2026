import { Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

export default function WelcomeScreen() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center animate-fade-in">
      <div className="w-20 h-20 rounded-2xl gradient-primary flex items-center justify-center mb-6">
        <Upload className="h-10 w-10 text-primary-foreground" />
      </div>
      <h2 className="text-2xl font-bold text-foreground mb-2">Nenhuma planilha carregada</h2>
      <p className="text-muted-foreground mb-6 max-w-md">
        Importe suas planilhas de portabilidade (.xlsx ou .csv) para começar a visualizar os dados de migração.
      </p>
      <Button onClick={() => navigate('/upload')} className="gradient-primary text-primary-foreground px-6 py-2.5">
        <Upload className="h-4 w-4 mr-2" />
        Importar Planilhas
      </Button>
    </div>
  );
}
