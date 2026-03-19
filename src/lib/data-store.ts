import { get, set, del } from 'idb-keyval';
import type { AppData, PortabilityLine, ProjectLine, OperatorCost, SpreadsheetMeta } from './types';

const STORAGE_KEY = 'portaflow_data_v2';

function defaultData(): AppData {
  return {
    realLines: [],
    projectLines: [],
    operatorCosts: [],
    fluxCostPerLine: 0,
    realSpreadsheets: [],
    projectSpreadsheets: [],
  };
}

export async function loadData(): Promise<AppData> {
  try {
    const parsed = await get(STORAGE_KEY);
    if (!parsed) return defaultData();
    return { ...defaultData(), ...parsed };
  } catch (error) {
    console.error('[DataStore] Failed to load data:', error);
    return defaultData();
  }
}

export async function saveData(data: AppData): Promise<void> {
  try {
    await set(STORAGE_KEY, data);
  } catch (e: unknown) {
    console.error('[DataStore] Failed to save data:', e);
    throw new Error('Não foi possível salvar os dados no armazenamento do navegador.');
  }
}

export async function addRealLines(lines: PortabilityLine[], meta: SpreadsheetMeta): Promise<AppData> {
  const data = await loadData();
  const linesWithId = lines.map(l => ({ ...l, spreadsheetId: meta.id }));
  data.realLines = [...data.realLines, ...linesWithId];
  data.realSpreadsheets = [...data.realSpreadsheets, meta];

  const existingUpper = new Set(data.operatorCosts.map(o => o.operadora.trim().toUpperCase()));
  const newOps = new Map<string, string>();
  lines.forEach(l => {
    const upper = l.operadoraAnterior.trim().toUpperCase();
    if (l.operadoraAnterior && !existingUpper.has(upper) && !newOps.has(upper)) {
      newOps.set(upper, l.operadoraAnterior.trim());
    }
  });
  newOps.forEach(name => {
    data.operatorCosts.push({ operadora: name, custoMensal: 0, configured: false });
  });

  await saveData(data);
  return data;
}

export async function addProjectLines(lines: ProjectLine[], meta: SpreadsheetMeta): Promise<AppData> {
  const data = await loadData();
  const linesWithId = lines.map(l => ({ ...l, spreadsheetId: meta.id }));
  data.projectLines = [...data.projectLines, ...linesWithId];
  data.projectSpreadsheets = [...data.projectSpreadsheets, meta];

  const existingUpper = new Set(data.operatorCosts.map(o => o.operadora.trim().toUpperCase()));
  const newOps = new Map<string, string>();
  lines.forEach(l => {
    const upper = l.operadoraAtual.trim().toUpperCase();
    if (l.operadoraAtual && !existingUpper.has(upper) && !newOps.has(upper)) {
      newOps.set(upper, l.operadoraAtual.trim());
    }
  });
  newOps.forEach(name => {
    data.operatorCosts.push({ operadora: name, custoMensal: 0, configured: false });
  });

  await saveData(data);
  return data;
}

export async function updateOperatorCost(operadora: string, custo: number): Promise<AppData> {
  const data = await loadData();
  const op = data.operatorCosts.find(o => o.operadora.trim().toUpperCase() === operadora.trim().toUpperCase());
  if (op) {
    op.custoMensal = Number(custo);
    op.configured = Number(custo) > 0;
  }
  await saveData(data);
  return data;
}

export async function updateFluxCost(cost: number): Promise<AppData> {
  const data = await loadData();
  data.fluxCostPerLine = cost;
  await saveData(data);
  return data;
}

export async function removeSpreadsheet(id: string, environment: 'real' | 'project'): Promise<AppData> {
  const data = await loadData();
  const sheetKey = environment === 'real' ? 'realSpreadsheets' : 'projectSpreadsheets';
  const linesKey = environment === 'real' ? 'realLines' : 'projectLines';

  if (!data[sheetKey].find(s => s.id === id)) return data;

  data[sheetKey] = data[sheetKey].filter(s => s.id !== id);

  if (environment === 'real') {
    data.realLines = data.realLines.filter(l => l.spreadsheetId !== id);
  } else {
    data.projectLines = data.projectLines.filter(l => l.spreadsheetId !== id);
  }

  const realOps = new Set(data.realLines.map(l => l.operadoraAnterior).filter(Boolean));
  const projOps = new Set(data.projectLines.map(l => l.operadoraAtual).filter(Boolean));
  const allOps = new Set([...realOps, ...projOps]);
  data.operatorCosts = data.operatorCosts.filter(op => allOps.has(op.operadora));

  await saveData(data);
  return data;
}

export function hasUnconfiguredOperators(data: AppData): boolean {
  return data.operatorCosts.some(o => !o.configured);
}

export function getOperatorCost(data: AppData, operadora: string): number {
  const op = data.operatorCosts.find(o => o.operadora.trim().toUpperCase() === operadora.trim().toUpperCase());
  return op?.custoMensal ?? 0;
}