import { useState, useMemo, useEffect } from 'react';
import AppLayout from '@/components/layout/AppLayout';
import Topbar from '@/components/layout/Topbar';
import KPICard, { getProjectKPIConfig } from '@/components/dashboard/KPICard';
import CostByCNLChart from '@/components/dashboard/CostByCNLChart';
import CostByOperatorChart from '@/components/dashboard/CostByOperatorChart';
import LinesByMonthChart from '@/components/dashboard/LinesByMonthChart';
import CostComparisonChart from '@/components/dashboard/CostComparisonChart';
import SummaryTables from '@/components/dashboard/SummaryTables';
import GlobalFilters from '@/components/dashboard/GlobalFilters';
import WelcomeScreen from '@/components/dashboard/WelcomeScreen';
import { loadData, hasUnconfiguredOperators } from '@/lib/data-store';
import { calcProjectMonthlyData, calcProjectKPIs, getProjectUniqueValues, formatValueOrLines } from '@/lib/calculations';
import type { FilterState, AppData } from '@/lib/types';
import { AlertTriangle, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';

const formatCurrency = (v: number) => `R$ ${v.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`;

export default function DashboardProject() {
  const navigate = useNavigate();
  const [data, setData] = useState<AppData | null>(null);
  const [filters, setFilters] = useState<FilterState>({ estado: '', cnl: '', operadora: '', periodoInicio: '', periodoFim: '' });

  useEffect(() => {
    loadData().then(setData);
  }, []);

  const lines = useMemo(() => {
    if (!data) return [];
    let l = data.projectLines;
    if (filters.estado) l = l.filter(x => x.estado === filters.estado);
    if (filters.cnl) l = l.filter(x => x.cnl === filters.cnl);
    if (filters.operadora) l = l.filter(x => x.operadoraAtual === filters.operadora);
    if (filters.periodoInicio) l = l.filter(x => x.dataProjecao >= filters.periodoInicio);
    if (filters.periodoFim) l = l.filter(x => x.dataProjecao <= filters.periodoFim);
    return l;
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

  const hasData = data.projectLines.length > 0;
  const unconfigured = hasUnconfiguredOperators(data);

  const { totalLines, monthlyCostBefore, monthlyCostFlux, projectedSavings } = calcProjectKPIs(lines, data);
  const cnlCosts = (() => {
    const map = new Map<string, { totalCost: number; lineCount: number; opCount: Map<string, number>; locCount: Map<string, number> }>();
    lines.forEach(l => {
      const entry = map.get(l.cnl) || { totalCost: 0, lineCount: 0, opCount: new Map(), locCount: new Map() };
      const cost = data.operatorCosts.find(o => o.operadora.trim().toUpperCase() === l.operadoraAtual.trim().toUpperCase())?.custoMensal ?? 0;
      entry.totalCost += cost;
      entry.lineCount += 1;
      entry.opCount.set(l.operadoraAtual, (entry.opCount.get(l.operadoraAtual) || 0) + 1);
      entry.locCount.set(l.localidade, (entry.locCount.get(l.localidade) || 0) + 1);
      map.set(l.cnl, entry);
    });
    return Array.from(map.entries()).map(([cnl, v]) => {
      let mainOperator = ''; let maxOpCount = 0;
      v.opCount.forEach((c, op) => { if (c > maxOpCount) { maxOpCount = c; mainOperator = op; } });
      let mainLocality = ''; let maxLocCount = 0;
      v.locCount.forEach((c, loc) => { if (c > maxLocCount) { maxLocCount = c; mainLocality = loc; } });
      return { cnl, localidade: mainLocality, totalCost: v.totalCost, lineCount: v.lineCount, mainOperator };
    }).sort((a, b) => b.lineCount - a.lineCount);
  })();

  const monthlyData = calcProjectMonthlyData(lines, data);

  const kpiConfig = getProjectKPIConfig();
  const isFlux = (name: string) => name.trim().toUpperCase().includes('FLUX');
  const fluxLinesCount = lines.filter(l => isFlux(l.operadoraAtual)).length;
  const toPortCount = lines.filter(l => !isFlux(l.operadoraAtual)).length;
  const isDeff = (name: string) => name.trim().toUpperCase().includes('DEFF');
  const toPortNoDeffCount = lines.filter(l => !isFlux(l.operadoraAtual) && !isDeff(l.operadoraAtual)).length;
  const kpiValues: Record<string, string> = {
    lines: totalLines.toLocaleString('pt-BR'),
    fluxLines: fluxLinesCount.toLocaleString('pt-BR'),
    toPort: toPortCount.toLocaleString('pt-BR'),
    toPortNoDeff: toPortNoDeffCount.toLocaleString('pt-BR'),
    costBefore: formatCurrency(monthlyCostBefore),
    costFlux: formatValueOrLines(monthlyCostFlux, totalLines),
    savings: formatCurrency(projectedSavings),
  };

  const estados = getProjectUniqueValues(data.projectLines, 'estado');
  const cnls = getProjectUniqueValues(data.projectLines, 'cnl');
  const operadoras = getProjectUniqueValues(data.projectLines, 'operadoraAtual');

  return (
    <AppLayout>
      <Topbar environment="project" filters={filters} />
      <div className="p-6 space-y-6 animate-fade-in">
        {!hasData ? (
          <WelcomeScreen />
        ) : (
          <>
            {unconfigured && (
              <div className="flex items-center gap-3 p-4 rounded-lg bg-warning/10 border border-warning/30">
                <AlertTriangle className="h-5 w-5 text-warning flex-shrink-0" />
                <span className="text-sm text-warning">Existem operadoras sem custo configurado.</span>
                <Button size="sm" variant="outline" className="ml-auto border-warning/30 text-warning hover:bg-warning/10" onClick={() => navigate('/configuracoes')}>
                  Configurar
                </Button>
              </div>
            )}

            <GlobalFilters filters={filters} onChange={setFilters} estados={estados} cnls={cnls} operadoras={operadoras} />

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
              {kpiConfig.map(k => (
                <KPICard key={k.key} title={k.title} value={kpiValues[k.key]} icon={k.icon} variant={k.variant} compact />
              ))}
            </div>

            <CostByOperatorChart lines={lines.map(l => ({ ...l, operadoraAnterior: l.operadoraAtual, dataPortabilidade: l.dataProjecao }))} data={data} title="Custo por Operadora — Projeção Pós-Migração" />
            <CostByCNLChart data={cnlCosts} title="Custo por CNL — Projeção Pós-Migração" />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <LinesByMonthChart data={monthlyData} title="Linhas Previstas por Mês" />
              <CostComparisonChart data={monthlyData} title="Economia Projetada Mês a Mês" />
            </div>
            <SummaryTables data={monthlyData} isProjection />
          </>
        )}
      </div>
    </AppLayout>
  );
}