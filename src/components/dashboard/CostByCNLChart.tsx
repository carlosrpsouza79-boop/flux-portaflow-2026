import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LabelList } from 'recharts';
import type { CNLCostData } from '@/lib/types';
import { formatValueOrLines } from '@/lib/calculations';

interface Props {
  data: CNLCostData[];
  title: string;
}

const formatCurrency = (v: number) => `R$ ${v.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`;

/**
 * Componente customizado para o Tick do eixo X
 * Exibe o CNL e a Localidade logo abaixo com fontes maiores e negrito
 */
const CustomXAxisTick = (props: any) => {
  const { x, y, payload } = props;
  const dataItem = props.data[props.index];
  
  if (!dataItem) return null;

  const cnlText = dataItem.cnl.replace(/^CNL\s*[-–]\s*/i, '');
  const localityText = dataItem.localidade || '';

  return (
    <g transform={`translate(${x},${y})`}>
      <text
        x={0}
        y={0}
        dy={18}
        textAnchor="end"
        fill="#f1f5f9" // Cor mais clara para melhor contraste
        fontSize={13}
        fontWeight="800"
        transform="rotate(-45)"
      >
        {cnlText}
      </text>
      <text
        x={0}
        y={0}
        dy={36}
        textAnchor="end"
        fill="rgba(255,255,255,0.7)" // Aumentado o brilho da localidade
        fontSize={11}
        fontWeight="700"
        transform="rotate(-45)"
      >
        {localityText.length > 18 ? `${localityText.substring(0, 18)}...` : localityText}
      </text>
    </g>
  );
};

export default function CostByCNLChart({ data, title }: Props) {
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

  // Scroll horizontal quando há muitos CNLs — min 90px por barra para acomodar o texto maior
  const minWidth = Math.max(data.length * 90, 400);

  return (
    <div style={{ background: '#0d0d1a', border: '1px solid rgba(0,200,255,0.12)', borderRadius: 10, padding: 24 }}>
      <h3 style={{ fontSize: 13, fontWeight: 700, color: '#00c8ff', textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: 16, paddingBottom: 12, borderBottom: '1px solid rgba(0,200,255,0.15)' }}>{title}</h3>
      <div style={{ overflowX: 'auto' }}>
        <div style={{ minWidth }}>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart 
              data={data} 
              barCategoryGap="25%"
              margin={{ top: 30, right: 10, left: 10, bottom: 80 }}
            >
              <defs>
                <linearGradient id="cnlBarGrad" x1="0" y1="1" x2="0" y2="0">
                  <stop offset="0%" stopColor="#0055cc" />
                  <stop offset="100%" stopColor="#00c8ff" />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis
                dataKey="cnl"
                stroke="#6b7280"
                interval={0}
                height={130}
                tick={<CustomXAxisTick data={data} />}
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
                  const item = data.find(d => d.cnl === props.payload.cnl);
                  const cost = item?.totalCost || 0;
                  const displayValue = item ? formatValueOrLines(cost, item.lineCount) : formatCurrency(cost);
                  return [displayValue, cost === 0 ? 'Linhas' : 'Custo Total'];
                }}
                labelFormatter={(label) => {
                  const item = data.find(d => d.cnl === label);
                  return `CNL: ${label}\nLocalidade: ${item?.localidade}\nLinhas: ${item?.lineCount}\nOperadora: ${item?.mainOperator}`;
                }}
              />
              <Bar dataKey="lineCount" fill="url(#cnlBarGrad)" radius={[6, 6, 0, 0]} minPointSize={4}>
                <LabelList
                  dataKey="lineCount"
                  position="top"
                  content={(props: any) => {
                    const { x, y, width, value, payload } = props;
                    const item = data.find(d => d.cnl === payload?.cnl);
                    const cost = item?.totalCost || 0;
                    const displayValue = isNaN(cost) || cost === 0 ? `${value}` : formatValueOrLines(cost, value);
                    return (
                      <text x={x + width / 2} y={y - 10} fill="#fff" textAnchor="middle" dominantBaseline="bottom"
                        fontSize={12} fontWeight="800" style={{ textShadow: '0 1px 3px rgba(0,0,0,0.8)' }}>
                        {displayValue}
                      </text>
                    );
                  }}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}