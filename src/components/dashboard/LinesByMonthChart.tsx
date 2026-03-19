import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LabelList } from 'recharts';
import type { MonthlyData } from '@/lib/types';

interface Props {
  data: MonthlyData[];
  title: string;
}

export default function LinesByMonthChart({ data, title }: Props) {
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
    <div style={{ background: '#0d0d1a', border: '1px solid rgba(0,200,255,0.12)', borderRadius: 10, padding: 24 }}>
      <h3 style={{ fontSize: 13, fontWeight: 700, color: '#00c8ff', textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: 16, paddingBottom: 12, borderBottom: '1px solid rgba(0,200,255,0.15)' }}>{title}</h3>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart 
          data={data} 
          barCategoryGap="35%"
          margin={{ top: 30, right: 10, left: 10, bottom: 10 }}
        >
          <defs>
            <linearGradient id="linesBarGrad" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="#0055cc" />
              <stop offset="100%" stopColor="#00c8ff" />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
          <XAxis dataKey="month" stroke="#6b7280" fontSize={11} />
          <YAxis 
            stroke="#6b7280" 
            fontSize={11}
            domain={[0, 'dataMax * 1.15']}
          />
          <Tooltip
            contentStyle={{ backgroundColor: '#0d0d1a', border: '1px solid rgba(0,200,255,0.2)', borderRadius: 8, color: '#fff' }}
            formatter={(value: number, name: string, props: any) => {
              const acum = props?.payload?.accumulated;
              return [`${value} (acum: ${acum})`, 'Linhas no Mês'];
            }}
          />
          <Bar dataKey="lines" fill="url(#linesBarGrad)" radius={[6, 6, 0, 0]} minPointSize={4} name="Linhas no Mês">
            <LabelList
              dataKey="lines"
              position="top"
              content={(props: any) => {
                const { x, y, width, value, payload } = props;
                const acum = payload?.accumulated;
                return (
                  <text x={x + width / 2} y={y - 10} fill="#fff" textAnchor="middle" dominantBaseline="bottom"
                    fontSize={11} fontWeight="600" style={{ textShadow: '0 1px 3px rgba(0,0,0,0.8)' }}>
                    {value}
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