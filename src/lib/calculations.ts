import type { PortabilityLine, ProjectLine, MonthlyData, CNLCostData, AppData, FilterState } from './types';
import { getOperatorCost } from './data-store';

function monthsBetween(dateStr: string, endDate: Date): number {
  if (!dateStr) return 1;
  const start = parseDate(dateStr);
  if (!start) return 1;
  const months = (endDate.getFullYear() - start.getFullYear()) * 12 + (endDate.getMonth() - start.getMonth());
  return Math.max(months, 1);
}

/** 
 * Converte string de data para objeto Date garantindo o fuso horário local 
 * para evitar o erro de 'um dia a menos'.
 */
function parseDate(dateStr: string): Date | null {
  if (!dateStr) return null;
  const s = dateStr.trim();
  
  // Caso AAAA-MM-DD
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) {
    const [y, m, d] = s.split('-').map(Number);
    const date = new Date(y, m - 1, d);
    return isNaN(date.getTime()) ? null : date;
  }
  
  // Caso DD/MM/AAAA ou DD-MM-AAAA
  const parts = s.split(/[\/\-]/);
  if (parts.length === 3) {
    let [a, b, c] = parts;
    
    // Se o primeiro for o ano (AAAA-MM-DD)
    if (a.length === 4) {
      const [y, m, d] = [Number(a), Number(b), Number(c)];
      const date = new Date(y, m - 1, d);
      return isNaN(date.getTime()) ? null : date;
    }
    
    // Padrão brasileiro DD/MM/AAAA
    let day = Number(a);
    let month = Number(b);
    let year = Number(c);
    
    if (c.length === 2) {
      const yr = year;
      year = yr <= 29 ? 2000 + yr : 1900 + yr;
    }
    
    const date = new Date(year, month - 1, day);
    return isNaN(date.getTime()) ? null : date;
  }
  return null;
}

function formatMonth(dateStr: string): string {
  const d = parseDate(dateStr);
  if (!d) return 'Sem data';
  const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  return `${months[d.getMonth()]}/${d.getFullYear()}`;
}

/** Formata data para o padrão brasileiro DD/MM/YYYY */
function formatDateBR(dateStr: string): string {
  const d = parseDate(dateStr);
  if (!d) return 'Sem data';
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}

export function formatValueOrLines(cost: number, lineCount: number): string {
  if (cost === 0) {
    return `${lineCount.toLocaleString('pt-BR')} linhas`;
  }
  return `R$ ${cost.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`;
}

export function filterLines(lines: PortabilityLine[], filters: FilterState): PortabilityLine[] {
  return lines.filter(l => {
    if (filters.estado && l.estado !== filters.estado) return false;
    if (filters.cnl && l.cnl !== filters.cnl) return false;
    if (filters.operadora && l.operadoraAnterior !== filters.operadora) return false;
    if (filters.periodoInicio) {
      const start = parseDate(filters.periodoInicio);
      const lineDate = parseDate(l.dataPortabilidade);
      if (start && lineDate && lineDate < start) return false;
    }
    if (filters.periodoFim) {
      const end = parseDate(filters.periodoFim);
      const lineDate = parseDate(l.dataPortabilidade);
      if (end && lineDate && lineDate > end) return false;
    }
    return true;
  });
}

export function calcTotalLines(lines: PortabilityLine[]): number {
  return lines.length;
}

export function calcTotalCostBefore(lines: PortabilityLine[], data: AppData): number {
  const now = new Date();
  const total = lines.reduce((sum, l) => {
    const cost = getOperatorCost(data, l.operadoraAnterior);
    const months = monthsBetween(l.dataPortabilidade, now);
    const lineTotal = cost * months;
    return sum + (isNaN(lineTotal) ? 0 : lineTotal);
  }, 0);
  return isNaN(total) ? 0 : total;
}

export function calcTotalCostFlux(lines: PortabilityLine[], data: AppData): number {
  const now = new Date();
  const fluxCost = data.fluxCostPerLine || 0;
  const total = lines.reduce((sum, l) => {
    const months = monthsBetween(l.dataPortabilidade, now);
    const lineTotal = fluxCost * months;
    return sum + (isNaN(lineTotal) ? 0 : lineTotal);
  }, 0);
  return isNaN(total) ? 0 : total;
}

export function calcMonthlyCostBefore(lines: PortabilityLine[], data: AppData): number {
  const total = lines.reduce((sum, l) => {
    const cost = Number(getOperatorCost(data, l.operadoraAnterior));
    return sum + (isNaN(cost) ? 0 : cost);
  }, 0);
  return isNaN(total) ? 0 : total;
}

export function calcMonthlyCostFlux(lines: PortabilityLine[], data: AppData): number {
  const fluxCost = data.fluxCostPerLine || 0;
  const total = lines.length * fluxCost;
  return isNaN(total) ? 0 : total;
}

export function calcCNLCosts(lines: PortabilityLine[], data: AppData): CNLCostData[] {
  const now = new Date();
  const cnlMap = new Map<string, { totalCost: number; lineCount: number; opCount: Map<string, number>; locCount: Map<string, number> }>();

  lines.forEach(l => {
    const entry = cnlMap.get(l.cnl) || { totalCost: 0, lineCount: 0, opCount: new Map(), locCount: new Map() };
    const cost = getOperatorCost(data, l.operadoraAnterior);
    const months = monthsBetween(l.dataPortabilidade, now);
    
    const lineCost = isNaN(cost) ? 0 : cost * months;
    entry.totalCost += isNaN(lineCost) ? 0 : lineCost;
    entry.lineCount += 1;
    entry.opCount.set(l.operadoraAnterior, (entry.opCount.get(l.operadoraAnterior) || 0) + 1);
    entry.locCount.set(l.localidade, (entry.locCount.get(l.localidade) || 0) + 1);
    cnlMap.set(l.cnl, entry);
  });

  return Array.from(cnlMap.entries()).map(([cnl, v]) => {
    let mainOperator = '';
    let maxOpCount = 0;
    v.opCount.forEach((count, op) => {
      if (count > maxOpCount) { maxOpCount = count; mainOperator = op; }
    });

    let mainLocality = '';
    let maxLocCount = 0;
    v.locCount.forEach((count, loc) => {
      if (count > maxLocCount) { maxLocCount = count; mainLocality = loc; }
    });

    return { 
      cnl, 
      localidade: mainLocality,
      totalCost: isNaN(v.totalCost) ? 0 : v.totalCost, 
      lineCount: v.lineCount, 
      mainOperator 
    };
  }).sort((a, b) => b.lineCount - a.lineCount);
}

export function calcMonthlyData(lines: PortabilityLine[], data: AppData): MonthlyData[] {
  const now = new Date();
  const monthMap = new Map<string, { lines: number; costBefore: number; costFlux: number; sortKey: string }>();

  lines.forEach(l => {
    const mk = formatMonth(l.dataPortabilidade);
    const d = parseDate(l.dataPortabilidade);
    const sortKey = d
      ? `${d.getFullYear()}-${String(d.getMonth()).padStart(2, '0')}`
      : '0000-00';
    const entry = monthMap.get(mk) || { lines: 0, costBefore: 0, costFlux: 0, sortKey };
    entry.lines += 1;
    const cost = getOperatorCost(data, l.operadoraAnterior);
    const months = monthsBetween(l.dataPortabilidade, now);
    entry.costBefore += cost * months;
    entry.costFlux += (data.fluxCostPerLine || 0) * months;
    monthMap.set(mk, entry);
  });

  const sorted = Array.from(monthMap.entries()).sort((a, b) => a[1].sortKey.localeCompare(b[1].sortKey));

  let accumulated = 0;
  return sorted.map(([month, v]) => {
    accumulated += v.lines;
    return {
      month,
      lines: v.lines,
      accumulated,
      costBefore: v.costBefore,
      costFlux: v.costFlux,
      savings: v.costBefore - v.costFlux,
    };
  });
}

export function getUniqueValues(lines: PortabilityLine[], field: keyof PortabilityLine): string[] {
  return [...new Set(lines.map(l => l[field]))].filter(Boolean).sort();
}

export function getProjectUniqueValues(lines: ProjectLine[], field: keyof ProjectLine): string[] {
  return [...new Set(lines.map(l => String(l[field] ?? '')))].filter(Boolean).sort();
}

export function calcProjectKPIs(lines: ProjectLine[], data: AppData) {
  const totalLines = lines.length;
  const isFlux = (name: string) => name.trim().toUpperCase().includes('FLUX');
  const isDeff = (name: string) => name.trim().toUpperCase().includes('DEFF');
  const portableLines = lines.filter(l => !isFlux(l.operadoraAtual) && !isDeff(l.operadoraAtual));
  const monthlyCostBefore = portableLines.reduce((sum, l) => {
    const cost = Number(getOperatorCost(data, l.operadoraAtual));
    return sum + (isNaN(cost) ? 0 : cost);
  }, 0);
  const monthlyCostFlux = portableLines.length * (data.fluxCostPerLine || 0);
  const projectedSavings = monthlyCostBefore - monthlyCostFlux;
  return { totalLines, monthlyCostBefore, monthlyCostFlux, projectedSavings };
}

/** Dados diários para o dashboard de projeto, agrupados por dataProjecao */
export function calcProjectMonthlyData(lines: ProjectLine[], data: AppData): MonthlyData[] {
  const isFlux = (name: string) => name.trim().toUpperCase().includes('FLUX');
  const isDeff = (name: string) => name.trim().toUpperCase().includes('DEFF');
  const filteredLines = lines.filter(l => !isFlux(l.operadoraAtual) && !isDeff(l.operadoraAtual));
  const dayMap = new Map<string, { lines: number; costBefore: number; costFlux: number; sortKey: string }>();

  filteredLines.forEach(l => {
    const dk = formatDateBR(l.dataProjecao);
    const d = parseDate(l.dataProjecao);
    const sortKey = d ? d.toISOString().split('T')[0] : '0000-00-00';
    
    const entry = dayMap.get(dk) || { lines: 0, costBefore: 0, costFlux: 0, sortKey };
    entry.lines += 1;
    const cost = getOperatorCost(data, l.operadoraAtual);
    entry.costBefore += isNaN(cost) ? 0 : cost;
    entry.costFlux += data.fluxCostPerLine || 0;
    dayMap.set(dk, entry);
  });

  const sorted = Array.from(dayMap.entries()).sort((a, b) => a[1].sortKey.localeCompare(b[1].sortKey));

  let accumulated = 0;
  return sorted.map(([date, v]) => {
    accumulated += v.lines;
    return {
      month: date, // Usamos o campo month para armazenar a data formatada
      lines: v.lines,
      accumulated,
      costBefore: v.costBefore,
      costFlux: v.costFlux,
      savings: v.costBefore - v.costFlux,
    };
  });
}