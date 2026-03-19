import { useState, useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import PreviewLayout from '@/components/layout/PreviewLayout';
import KPICard, { getRealKPIConfig, getProjectKPIConfig } from '@/components/dashboard/KPICard';
import CostByCNLChart from '@/components/dashboard/CostByCNLChart';
import CostByOperatorChart from '@/components/dashboard/CostByOperatorChart';
import LinesByMonthChart from '@/components/dashboard/LinesByMonthChart';
import CostComparisonChart from '@/components/dashboard/CostComparisonChart';
import SummaryTables from '@/components/dashboard/SummaryTables';
import GlobalFilters from '@/components/dashboard/GlobalFilters';
import WelcomeScreen from '@/components/dashboard/WelcomeScreen';
import { loadData, hasUnconfiguredOperators } from '@/lib/data-store';
import {
  filterLines,
  calcTotalLines,
  calcMonthlyCostBefore,
  calcMonthlyCostFlux,
  calcCNLCosts,
  calcMonthlyData,
  getUniqueValues,
  formatValueOrLines,
  calcProjectKPIs,
  calcProjectMonthlyData,
  getProjectUniqueValues,
} from '@/lib/calculations';
import { parseFiltersFromUrl, filtersToQueryParams, cleanupPreviewState } from '@/lib/preview-utils';
import type { FilterState, ProjectLine, AppData } from '@/lib/types';
import { AlertTriangle, Loader2 } from 'lucide-react';

interface DashboardPreviewProps {
  environment: 'real' | 'project';
}

const formatCurrency = (v: number) => `R$ ${v.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`;

export default function DashboardPreview({ environment }: DashboardPreviewProps) {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [data, setData] = useState<AppData | null>(null);

  const [filters, setFilters] = useState<FilterState>(() => {
    try {
      return parseFiltersFromUrl(searchParams);
    } catch (error) {
      console.error('[Preview] Error parsing filters from URL:', error);
      return { estado: '', cnl: '', operadora: '', periodoInicio: '', periodoFim: '' };
    }
  });

  useEffect(() => {
    loadData().then(setData);
  }, []);

  useEffect(() => {
    try {
      const newParams = filtersToQueryParams(filters);
      setSearchParams(newParams, { replace: true });
    } catch (error) {
      console.error('[Preview] Error syncing filters to URL:', error);
    }
  }, [filters, setSearchParams]);

  const isReal = environment === 'real';

  const lines = useMemo(() => {
    if (!data) return [];
    if (isReal) {
      return filterLines(data.realLines, filters);
    }
    let l = data.projectLines;
    if (filters.estado) l = l.filter(x => x.estado === filters.estado);
    if (filters.cnl) l = l.filter(x => x.cnl === filters.cnl);
    if (filters.operadora) l = l.filter(x => x.operadoraAtual === filters.operadora);
    if (filters.periodoInicio) l = l.filter(x => x.dataProjecao >= filters.periodoInicio);
    if (filters.periodoFim) l = l.filter(x => x.dataProjecao <= filters.periodoFim);
    return l;
  }, [isReal, data, filters]);

  if (!data) {
    return (
      <PreviewLayout environment={environment} onExit={() => navigate(isReal ? '/' : '/projeto')}>
        <div className="flex h-[80vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </PreviewLayout>
    );
  }

  const hasData = isReal ? data.realLines.length > 0 : data.projectLines.length > 0;
  const unconfigured = hasUnconfiguredOperators(data);

  const totalLines = isReal ? calcTotalLines(lines as Parameters<typeof calcTotalLines>[0]) : lines.length;

  const kpiValues: Record<string, string> = (() => {
    if (isReal) {
      const realLines = lines as Parameters<typeof calcMonthlyCostBefore>[0];
      const monthlyCostBefore = calcMonthlyCostBefore(realLines, data);
      const monthlyCostFlux = calcMonthlyCostFlux(realLines, data);
      const totalSavings = monthlyCostBefore - monthlyCostFlux;
      const fluxCount = realLines.filter(l => l.operadoraAnterior.trim().toUpperCase() === 'FLUX').length;
      return {
        lines: totalLines.toLocaleString('pt-BR'),
        fluxLines: fluxCount.toLocaleString('pt-BR'),
        toPort: Math.max(0, totalLines - fluxCount).toLocaleString('pt-BR'),
        costBefore: formatCurrency(monthlyCostBefore),
        costFlux: formatValueOrLines(monthlyCostFlux, totalLines),
        savings: formatCurrency(totalSavings),
      };
    } else {
      const projLines = lines as ProjectLine[];
      const { monthlyCostBefore, monthlyCostFlux, projectedSavings } = calcProjectKPIs(projLines, data);
      const isFlux = (name: string) => name.trim().toUpperCase().includes('FLUX');
      const isDeff = (name: string) => name.trim().toUpperCase().includes('DEFF');
      const fluxCount = projLines.filter(l => isFlux(l.operadoraAtual)).length;
      const toPortCount = projLines.filter(l => !isFlux(l.operadoraAtual)).length;
      const toPortNoDeff = projLines.filter(l => !isFlux(l.operadoraAtual) && !isDeff(l.operadoraAtual)).length;
      return {
        lines: totalLines.toLocaleString('pt-BR'),
        fluxLines: fluxCount.toLocaleString('pt-BR'),
        toPort: toPortCount.toLocaleString('pt-BR'),
        toPortNoDeff: toPortNoDeff.toLocaleString('pt-BR'),
        costBefore: formatCurrency(monthlyCostBefore),
        costFlux: formatValueOrLines(monthlyCostFlux, totalLines),
        savings: formatCurrency(projectedSavings),
      };
    }
  })();

  const cnlCosts = (() => {
    if (isReal) return calcCNLCosts(lines as Parameters<typeof calcCNLCosts>[0], data);
    const projLines = lines as ProjectLine[];
    const map = new Map<string, { totalCost: number; lineCount: number; opCount: Map<string, number>; locCount: Map<string, number> }>();
    projLines.forEach(l => {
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

  const monthlyData = isReal ? calcMonthlyData(lines as Parameters<typeof calcMonthlyData>[0], data) : calcProjectMonthlyData(lines as ProjectLine[], data);

  const kpiConfig = isReal ? getRealKPIConfig() : getProjectKPIConfig();

  const { estados, cnls, operadoras } = (() => {
    if (isReal) {
      return {
        estados: getUniqueValues(data.realLines, 'estado'),
        cnls: getUniqueValues(data.realLines, 'cnl'),
        operadoras: getUniqueValues(data.realLines, 'operadoraAnterior'),
      };
    }
    return {
      estados: getProjectUniqueValues(data.projectLines, 'estado'),
      cnls: getProjectUniqueValues(data.projectLines, 'cnl'),
      operadoras: getProjectUniqueValues(data.projectLines, 'operadoraAtual'),
    };
  })();

  const operatorChartLines = isReal ? (lines as Parameters<typeof calcCNLCosts>[0]) : (lines as ProjectLine[]).map(l => ({
    numero: l.numero, localidade: l.localidade, uf: l.uf, cnl: l.cnl, estado: l.estado,
    operadoraAnterior: l.operadoraAtual,
    dataPortabilidade: l.dataProjecao,
  }));

  const handleExit = () => {
    cleanupPreviewState();
    window.close();
    setTimeout(() => {
      navigate(isReal ? '/' : '/projeto', { replace: true });
    }, 100);
  };

  return (
    <PreviewLayout environment={environment} onExit={handleExit}>
      <div className="p-6 space-y-6 animate-fade-in">
        {!hasData ? (
          <WelcomeScreen />
        ) : (
          <>
            {unconfigured && (
              <div className="flex items-center gap-3 p-4 rounded-lg bg-warning/10 border border-warning/30">
                <AlertTriangle className="h-5 w-5 text-warning flex-shrink-0" />
                <span className="text-sm text-warning">
                  Existem operadoras sem custo configurado. Os valores de custo podem estar incorretos.
                </span>
              </div>
            )}

            <GlobalFilters
              filters={filters}
              onChange={setFilters}
              estados={estados}
              cnls={cnls}
              operadoras={operadoras}
            />

            <div className={`grid gap-3 ${isReal ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-2 md:grid-cols-3 lg:grid-cols-5'}`}>
              {kpiConfig.map((k) => (
                <KPICard key={k.key} title={k.title} value={kpiValues[k.key]} icon={k.icon} variant={k.variant} compact={!isReal} />
              ))}
            </div>

            <CostByOperatorChart
              lines={operatorChartLines}
              data={data}
              title={isReal ? 'Custo por Operadora — Antes da Migração para Flux' : 'Custo por Operadora — Projeção Pós-Migração'}
            />
            <CostByCNLChart
              data={cnlCosts}
              title={isReal ? 'Custo por CNL — Antes da Migração para Flux' : 'Custo por CNL — Projeção Pós-Migração'}
            />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <LinesByMonthChart
                data={monthlyData}
                title={isReal ? 'Linhas Migradas por Mês' : 'Linhas Previstas por Mês'}
              />
              <CostComparisonChart
                data={monthlyData}
                title={isReal ? 'Custo Mensal — Anterior vs Flux' : 'Economia Projetada Mês a Mês'}
              />
            </div>
            <SummaryTables data={monthlyData} isProjection={!isReal} />
          </>
        )}
      </div>
    </PreviewLayout>
  );
}