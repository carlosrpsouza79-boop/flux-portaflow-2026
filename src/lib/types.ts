export interface PortabilityLine {
  numero: string;
  localidade: string;
  uf: string;
  cnl: string;
  estado: string;
  operadoraAnterior: string;
  dataPortabilidade: string; // ISO date string YYYY-MM-DD
  spreadsheetId?: string;
}

export interface ProjectLine {
  numero: string;
  localidade: string;
  uf: string;
  cnl: string;
  estado: string;
  operadoraAtual: string;   // campo "Operadora Atual" da planilha de projeto
  dataProjecao: string;     // ISO date string YYYY-MM-DD — informado no momento do upload
  spreadsheetId?: string;
}

export interface OperatorCost {
  operadora: string;
  custoMensal: number;
  configured: boolean;
}

export interface SpreadsheetMeta {
  id: string;
  name: string;
  importDate: string;
  lineCount: number;
}

export interface AppData {
  realLines: PortabilityLine[];
  projectLines: ProjectLine[];
  operatorCosts: OperatorCost[];
  fluxCostPerLine: number;
  realSpreadsheets: SpreadsheetMeta[];
  projectSpreadsheets: SpreadsheetMeta[];
}

export interface FilterState {
  estado: string;
  cnl: string;
  operadora: string;
  periodoInicio: string;
  periodoFim: string;
}

export interface MonthlyData {
  month: string; // "Jan/24"
  lines: number;
  accumulated: number;
  costBefore: number;
  costFlux: number;
  savings: number;
}

export interface CNLCostData {
  cnl: string;
  localidade: string;
  totalCost: number;
  lineCount: number;
  mainOperator: string;
}