import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LabelList, Cell } from 'recharts';
import type { AppData, PortabilityLine } from '@/lib/types';
import { getOperatorCost } from '@/lib/data-store';
import { formatValueOrLines } from '@/lib/calculations';

interface OperatorCostData {
  operadora: string;
  totalCost: number;
  lineCount: number;
}

interface Props {
  lines: PortabilityLine[];
  data: AppData;
  title: string;
}

const formatCurrency = (v: number) => `R$ ${v.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`;

function calcOperatorCosts(lines: PortabilityLine[], data: AppData): OperatorCostData[] {
  const now = new Date();
  const operatorMap = new Map<string, { totalCost: number; lineCount: number }>();

  lines.forEach(l => {
    if (!l.operadoraAnterior) return;
    const entry = operatorMap.get(l.operadoraAnterior) || { totalCost: 0, lineCount: 0 };
    const cost = getOperatorCost(data, l.operadoraAnterior);
    const start = new Date(l.dataPortabilidade);
    const months = Math.max(
      (now.getFullYear() - start.getFullYear()) * 12 + (now.getMonth() - start.getMonth()),
      1
    );
    const lineCost = isNaN(cost) ? 0 : cost * months;
    entry.totalCost += isNaN(lineCost) ? 0 : lineCost;
    entry.lineCount += 1;
    operatorMap.set(l.operadoraAnterior, entry);
  });

  return Array.from(operatorMap.entries())
    .map(([operadora, v]) => ({
      operadora,
      totalCost: isNaN(v.totalCost) ? 0 : v.totalCost,
      lineCount: v.lineCount,
    }))
    .sort((a, b) => b.lineCount - a.lineCount);
}

export default function CostByOperatorChart({ lines, data, title }: Props) {
  const operatorCosts = calcOperatorCosts(lines, data);

  if (operatorCosts.length === 0) {
    return (
      <div style={{ background: '#0d0d1a', border: '1px solid rgba(0,200,255,0.12)', borderRadius: 10, padding: 24 }}>
        <h3 style={{ fontSize: 13, fontWeight: 700, color: '#00c8ff', textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: 16, paddingBottom: 12, borderBottom: '1px solid rgba(0,200,255,0.15)' }}>{title}</h3>
        <div style={{ height: 256, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.4)', fontSize: 14 }}>
          Nenhum dado disponível
        </div>
      </div>
    );
  }

  return (
    <div style={{ background: '#0d0d1a', border: '1px solid rgba(0,200,255,0.12)', borderRadius: 10, padding: 24 }}>
      <h3 style={{ fontSize: 13, fontWeight: 700, color: '#00c8ff', textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: 16, paddingBottom: 12, borderBottom: '1px solid rgba(0,200,255,0.15)' }}>{title}</h3>
      <ResponsiveContainer width="100%" height={340}>
        <BarChart 
          data={operatorCosts} 
          barCategoryGap="30%"
          margin={{ top: 30, right: 10, left: 10, bottom: 20 }}
        >
          <defs>
            <linearGradient id="opBarGrad" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="#cc2200" />
              <stop offset="100%" stopColor="#ff6b7a" />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
          <XAxis
            dataKey="operadora"
            stroke="#6b7280"
            fontSize={11}
            interval={0}
            tickFormatter={(v: string) => {
              if (!v) return '(sem nome)';
              const words = v.trim().split(/\s+/);
              return words.length > 1 && v.length > 10 ? words[0] : v;
            }}
            angle={-30}
            textAnchor="end"
            height={60}
          />
          <YAxis 
            stroke="#6b7280" 
            fontSize={11} 
            tickFormatter={(v) => isNaN(v) || v === 0 ? '' : `${v}`}
            domain={[0, 'dataMax * 1.15']}
          />
          <Tooltip
            contentStyle={{ backgroundColor: '#0d0d1a', border: '1px solid rgba(0,200,255,0.2)', borderRadius: 8, color: '#fff' }}
            formatter={(value: number, name: string, props: any) => {
              const item = operatorCosts.find(d => d.operadora === props.payload.operadora);
              const cost = item?.totalCost || 0;
              const displayValue = isNaN(cost) || cost === 0 ? `${value} linhas` : formatValueOrLines(cost, value);
              return [displayValue, cost === 0 ? 'Linhas' : 'Custo Total'];
            }}
            labelFormatter={(label) => {
              const item = operatorCosts.find(d => d.operadora === label);
              return `Operadora: ${label}\nLinhas: ${item?.lineCount}`;
            }}
          />
          <Bar dataKey="lineCount" fill="url(#opBarGrad)" radius={[6, 6, 0, 0]} minPointSize={4}>
            <LabelList
              dataKey="lineCount"
              position="top"
              content={(props: any) => {
                const { x, y, width, value, payload } = props;
                const item = operatorCosts.find(d => d.operadora === payload?.operadora);
                const cost = item?.totalCost || 0;
                const displayValue = isNaN(cost) || cost === 0 ? `${value}` : formatValueOrLines(cost, value);
                return (
                  <text x={x + width / 2} y={y - 10} fill="#fff" textAnchor="middle" dominantBaseline="bottom"
                    fontSize={11} fontWeight="600" style={{ textShadow: '0 1px 3px rgba(0,0,0,0.8)' }}>
                    {displayValue}
                  </text>
                );
              }}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}