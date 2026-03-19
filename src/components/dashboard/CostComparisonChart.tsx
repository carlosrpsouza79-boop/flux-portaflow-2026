import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, LabelList } from 'recharts';
import type { MonthlyData } from '@/lib/types';
import { formatValueOrLines } from '@/lib/calculations';

interface Props {
  data: MonthlyData[];
  title: string;
}

const formatCurrency = (v: number) => `R$ ${v.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`;

export default function CostComparisonChart({ data, title }: Props) {
  if (data.length === 0) {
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
    <div style={{ background: '#0d0d1a', border: '1px solid rgba(0,200,255,0.12)', borderRadius: 10, padding: 24, position: 'relative' }}>
      {/* Subtle green background to reinforce Flux = savings */}
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,230,118,0.03)', borderRadius: 10, pointerEvents: 'none' }} />
      <h3 style={{ fontSize: 13, fontWeight: 700, color: '#00c8ff', textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: 16, paddingBottom: 12, borderBottom: '1px solid rgba(0,200,255,0.15)', position: 'relative' }}>{title}</h3>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart 
          data={data} 
          barCategoryGap="30%" 
          barGap={4}
          margin={{ top: 30, right: 10, left: 10, bottom: 10 }}
        >
          <defs>
            <linearGradient id="costBeforeGrad" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="#cc2200" />
              <stop offset="100%" stopColor="#ff4757" />
            </linearGradient>
            <linearGradient id="costFluxGrad" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="#00e676" stopOpacity={0.4} />
              <stop offset="100%" stopColor="#00e676" stopOpacity={0.4} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
          <XAxis dataKey="month" stroke="#6b7280" fontSize={11} />
          <YAxis 
            stroke="#6b7280" 
            fontSize={11} 
            tickFormatter={(v) => `R$${(v / 1000).toFixed(0)}k`}
            domain={[0, 'dataMax * 1.15']}
          />
          <Tooltip
            contentStyle={{ backgroundColor: '#0d0d1a', border: '1px solid rgba(0,200,255,0.2)', borderRadius: 8, color: '#fff' }}
            formatter={(value: number, name: string, props: any) => {
              const lineCount = props.payload.lines || 0;
              const displayValue = name === 'Custo Flux' ? formatValueOrLines(value, lineCount) : formatCurrency(value);
              return [displayValue, name];
            }}
          />
          <Legend wrapperStyle={{ fontSize: 12, color: 'rgba(255,255,255,0.6)' }} />
          <Bar dataKey="costBefore" fill="url(#costBeforeGrad)" radius={[6, 6, 0, 0]} minPointSize={4} name="Custo Anterior">
            <LabelList
              dataKey="costBefore"
              position="top"
              content={(props: any) => {
                const { x, y, width, value } = props;
                return (
                  <text x={x + width / 2} y={y - 10} fill="#fff" textAnchor="middle" dominantBaseline="bottom"
                    fontSize={10} fontWeight="600" style={{ textShadow: '0 1px 3px rgba(0,0,0,0.8)' }}>
                    {formatCurrency(value)}
                  </text>
                );
              }}
            />
          </Bar>
          <Bar dataKey="costFlux" fill="url(#costFluxGrad)" stroke="#00e676" strokeWidth={1} radius={[6, 6, 0, 0]} minPointSize={8} name="Custo Flux">
            <LabelList
              dataKey="costFlux"
              position="top"
              content={(props: any) => {
                const { x, y, width, value, payload } = props;
                const lineCount = payload?.lines || 0;
                const displayValue = formatValueOrLines(value, lineCount);
                return (
                  <text x={x + width / 2} y={y - 10} fill="#00e676" textAnchor="middle" dominantBaseline="bottom"
                    fontSize={10} fontWeight="600" style={{ textShadow: '0 1px 3px rgba(0,0,0,0.8)' }}>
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