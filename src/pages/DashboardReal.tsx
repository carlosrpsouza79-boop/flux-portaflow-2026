import { useState, useMemo, useEffect } from 'react';
import AppLayout from '@/components/layout/AppLayout';
import Topbar from '@/components/layout/Topbar';
import KPICard, { getRealKPIConfig } from '@/components/dashboard/KPICard';
import CostByCNLChart from '@/components/dashboard/CostByCNLChart';
import CostByOperatorChart from '@/components/dashboard/CostByOperatorChart';
import LinesByMonthChart from '@/components/dashboard/LinesByMonthChart';
import CostComparisonChart from '@/components/dashboard/CostComparisonChart';
import SummaryTables from '@/components/dashboard/SummaryTables';
import GlobalFilters from '@/components/dashboard/GlobalFilters';
import WelcomeScreen from '@/components/dashboard/WelcomeScreen';
import { loadData, hasUnconfiguredOperators } from '@/lib/data-store';
import { filterLines, calcTotalLines, calcMonthlyCostBefore, calcMonthlyCostFlux, calcCNLCosts, calcMonthlyData, getUniqueValues, formatValueOrLines } from '@/lib/calculations';
import type { FilterState, AppData } from '@/lib/types';
import { AlertTriangle, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';

const formatCurrency = (v: number) => `R$ ${v.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`;

export default function DashboardReal() {
  const navigate = useNavigate();
  const [data, setData] = useState<AppData | null>(null);
  const [filters, setFilters] = useState<FilterState>({ estado: '', cnl: '', operadora: '', periodoInicio: '', periodoFim: '' });

  useEffect(() => {
    loadData().then(setData);
  }, []);

  const lines = useMemo(() => {
    if (!data) return [];
    return filterLines(data.realLines, filters);
  }, [data, filters]);

  if (!data) {
    return (
      <AppLayout>
        <div className="flex h-[80vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </AppLayout>
    );
  }

  const hasData = data.realLines.length > 0;
  const unconfigured = hasUnconfiguredOperators(data);

  const totalLines = calcTotalLines(lines);
  const monthlyCostBefore = calcMonthlyCostBefore(lines, data);
  const monthlyCostFlux = calcMonthlyCostFlux(lines, data);
  const totalSavings = monthlyCostBefore - monthlyCostFlux;

  const cnlCosts = calcCNLCosts(lines, data);
  const monthlyData = calcMonthlyData(lines, data);

  const kpiConfig = getRealKPIConfig();
  const kpiValues: Record<string, string> = {
    lines: totalLines.toLocaleString('pt-BR'),
    fluxLines: lines.filter(l => l.operadoraAnterior.trim().toUpperCase() === 'FLUX').length.toLocaleString('pt-BR'),
    toPort: Math.max(0, totalLines - lines.filter(l => l.operadoraAnterior.trim().toUpperCase() === 'FLUX').length).toLocaleString('pt-BR'),
    costBefore: formatCurrency(monthlyCostBefore),
    costFlux: formatValueOrLines(monthlyCostFlux, totalLines),
    savings: formatCurrency(totalSavings),
  };

  const estados = getUniqueValues(data.realLines, 'estado');
  const cnls = getUniqueValues(data.realLines, 'cnl');
  const operadoras = getUniqueValues(data.realLines, 'operadoraAnterior');

  return (
    <AppLayout>
      <Topbar environment="real" filters={filters} />
      <div className="p-6 space-y-6 animate-fade-in">
        {!hasData ? (
          <WelcomeScreen />
        ) : (
          <>
            {unconfigured && (
              <div className="flex items-center gap-3 p-4 rounded-lg bg-warning/10 border border-warning/30">
                <AlertTriangle className="h-5 w-5 text-warning flex-shrink-0" />
                <span className="text-sm text-warning">Existem operadoras sem custo configurado. Os valores de custo podem estar incorretos.</span>
                <Button size="sm" variant="outline" className="ml-auto border-warning/30 text-warning hover:bg-warning/10" onClick={() => navigate('/configuracoes')}>
                  Configurar
                </Button>
              </div>
            )}

            <GlobalFilters filters={filters} onChange={setFilters} estados={estados} cnls={cnls} operadoras={operadoras} />

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {kpiConfig.map(k => (
                <KPICard key={k.key} title={k.title} value={kpiValues[k.key]} icon={k.icon} variant={k.variant} />
              ))}
            </div>

            <CostByOperatorChart lines={lines} data={data} title="Custo por Operadora — Antes da Migração para Flux" />
            <CostByCNLChart data={cnlCosts} title="Custo por CNL — Antes da Migração para Flux" />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <LinesByMonthChart data={monthlyData} title="Linhas Migradas por Mês" />
              <CostComparisonChart data={monthlyData} title="Custo Mensal — Anterior vs Flux" />
            </div>
            <SummaryTables data={monthlyData} />
          </>
        )}
      </div>
    </AppLayout>
  );
}