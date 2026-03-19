import { useState, useEffect } from 'react';
import AppLayout from '@/components/layout/AppLayout';
import { loadData, updateOperatorCost, updateFluxCost, removeSpreadsheet, saveData } from '@/lib/data-store';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Trash2, Download, AlertCircle, CheckCircle2, RotateCcw, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import type { AppData } from '@/lib/types';

export default function SettingsPage() {
  const [data, setData] = useState<AppData | null>(null);
  const [fluxCost, setFluxCost] = useState('');

  useEffect(() => {
    loadData().then(d => {
      setData(d);
      setFluxCost(String(d.fluxCostPerLine || ''));
    });
  }, []);

  const handleOperatorCostChange = async (operadora: string, value: string) => {
    const num = parseFloat(value.replace(',', '.')) || 0;
    const updated = await updateOperatorCost(operadora, num);
    setData(updated);
    toast.success(`Custo de ${operadora} atualizado`);
  };

  const handleFluxCostSave = async () => {
    const num = parseFloat(fluxCost) || 0;
    const updated = await updateFluxCost(num);
    setData(updated);
    toast.success('Custo Flux atualizado');
  };

  const handleRemoveSheet = async (id: string, env: 'real' | 'project') => {
    const updated = await removeSpreadsheet(id, env);
    setData(updated);
    toast.success('Planilha removida');
  };

  const handleClearAll = async () => {
    if (!window.confirm('Tem certeza? Isso apagará TODOS os dados importados (linhas, planilhas e operadoras).')) return;
    const emptyData = {
      realLines: [], projectLines: [], operatorCosts: [],
      fluxCostPerLine: data?.fluxCostPerLine || 0,
      realSpreadsheets: [], projectSpreadsheets: [],
    };
    await saveData(emptyData);
    setData(emptyData);
    toast.success('Todos os dados foram limpos');
  };

  const exportCSV = (env: 'real' | 'project') => {
    if (!data) return;
    const lines = env === 'real' ? data.realLines : data.projectLines;
    if (lines.length === 0) { toast.error('Nenhum dado para exportar'); return; }
    const header = 'Número,Localidade,UF,CNL,Estado,Operadora Anterior,Data da Portabilidade\n';
    const rows = lines.map(l => `${l.numero},${l.localidade},${l.uf},${l.cnl},${l.estado},${l.operadoraAnterior},${l.dataPortabilidade}`).join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `portaflow_${env}_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!data) {
    return (
      <AppLayout>
        <div className="flex h-[80vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="p-6 space-y-8 animate-fade-in max-w-5xl">
        <h1 className="text-2xl font-bold text-foreground">Configurações</h1>

        <section className="card-dark p-6">
          <h2 className="text-lg font-semibold text-foreground mb-4">Custo Flux por Linha</h2>
          <div className="flex items-center gap-3">
            <span className="text-muted-foreground text-sm">R$</span>
            <Input
              type="number"
              step="0.01"
              value={fluxCost}
              onChange={e => setFluxCost(e.target.value)}
              className="w-40 bg-secondary border-border"
              placeholder="0.00"
            />
            <Button onClick={handleFluxCostSave} className="gradient-primary text-primary-foreground">
              Salvar
            </Button>
          </div>
        </section>

        <section className="card-dark p-6">
          <h2 className="text-lg font-semibold text-foreground mb-4">Custos por Operadora</h2>
          {data.operatorCosts.length === 0 ? (
            <p className="text-muted-foreground text-sm">Nenhuma operadora identificada. Importe planilhas primeiro.</p>
          ) : (
            <div className="space-y-3">
              {data.operatorCosts.map(op => (
                <div key={op.operadora} className="flex items-center gap-4">
                  <div className="flex items-center gap-2 w-48">
                    {op.configured ? (
                      <CheckCircle2 className="h-4 w-4 text-success flex-shrink-0" />
                    ) : (
                      <AlertCircle className="h-4 w-4 text-warning flex-shrink-0" />
                    )}
                    <span className="text-sm text-foreground">{op.operadora}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground text-sm">R$</span>
                    <Input
                      type="number"
                      step="0.01"
                      defaultValue={op.custoMensal || ''}
                      onBlur={e => handleOperatorCostChange(op.operadora, e.target.value)}
                      className="w-32 bg-secondary border-border"
                      placeholder="0.00"
                    />
                    <span className="text-xs text-muted-foreground">/linha/mês</span>
                  </div>
                  {!op.configured && (
                    <span className="text-xs text-warning bg-warning/10 px-2 py-1 rounded">Pendente</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {(['real', 'project'] as const).map(env => {
          const sheets = env === 'real' ? data.realSpreadsheets : data.projectSpreadsheets;
          return (
            <section key={env} className="card-dark p-6">
              <h2 className="text-lg font-semibold text-foreground mb-4">
                Planilhas {env === 'real' ? 'Reais' : 'Em Projeto'}
              </h2>
              {sheets.length === 0 ? (
                <p className="text-muted-foreground text-sm">Nenhuma planilha importada.</p>
              ) : (
                <div className="space-y-2">
                  {sheets.map(s => (
                    <div key={s.id} className="flex items-center justify-between p-3 rounded-lg bg-secondary/50">
                      <div>
                        <span className="text-sm text-foreground font-medium">{s.name}</span>
                        <span className="text-xs text-muted-foreground ml-3">
                          {new Date(s.importDate).toLocaleDateString('pt-BR')} — {s.lineCount} linhas
                        </span>
                      </div>
                      <Button size="sm" variant="ghost" onClick={() => handleRemoveSheet(s.id, env)} className="text-destructive hover:text-destructive">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          );
        })}

        <section className="card-dark p-6">
          <h2 className="text-lg font-semibold text-foreground mb-4">Exportar Dados</h2>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => exportCSV('real')} className="border-primary/30 text-primary hover:bg-primary/10 gap-2">
              <Download className="h-4 w-4" /> Exportar Real (CSV)
            </Button>
            <Button variant="outline" onClick={() => exportCSV('project')} className="border-primary/30 text-primary hover:bg-primary/10 gap-2">
              <Download className="h-4 w-4" /> Exportar Projeto (CSV)
            </Button>
          </div>
        </section>

        <section className="card-dark p-6 border border-destructive/20">
          <h2 className="text-lg font-semibold text-destructive mb-2">Zona de Perigo</h2>
          <p className="text-sm text-muted-foreground mb-4">
            Limpa todos os dados importados (linhas e planilhas). As configurações de custo são mantidas.
          </p>
          <Button variant="destructive" onClick={handleClearAll} className="gap-2">
            <RotateCcw className="h-4 w-4" /> Limpar todos os dados
          </Button>
        </section>
      </div>
    </AppLayout>
  );
}