import type { MonthlyData } from '@/lib/types';
import { formatValueOrLines } from '@/lib/calculations';

const formatCurrency = (v: number) => `R$ ${v.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`;

interface Props {
  data: MonthlyData[];
  isProjection?: boolean;
}

const tableContainer: React.CSSProperties = {
  background: '#0d0d1a',
  border: '1px solid rgba(0,200,255,0.12)',
  borderRadius: 10,
  overflow: 'hidden',
};

const tableHeader: React.CSSProperties = {
  padding: '10px 20px',
  borderBottom: '1px solid rgba(0,200,255,0.12)',
  background: 'rgba(0,200,255,0.08)',
};

const thStyle: React.CSSProperties = {
  padding: '10px 20px',
  fontSize: 11,
  fontWeight: 700,
  color: '#00c8ff',
  textTransform: 'uppercase',
  letterSpacing: '1px',
  background: 'rgba(0,200,255,0.08)',
};

const tdBase: React.CSSProperties = {
  padding: '8px 20px',
  fontSize: 13,
  borderBottom: '1px solid rgba(255,255,255,0.06)',
};

export default function SummaryTables({ data, isProjection }: Props) {
  if (data.length === 0) return null;

  const totalLines = data.reduce((s, d) => s + d.lines, 0);
  const totalCostBefore = data.reduce((s, d) => s + d.costBefore, 0);
  const totalCostFlux = data.reduce((s, d) => s + d.costFlux, 0);
  const totalSavings = totalCostBefore - totalCostFlux;
  const lastAccumulated = data[data.length - 1]?.accumulated ?? 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Table 1: Lines by Period */}
      <div style={tableContainer}>
        <div style={tableHeader}>
          <h3 style={{ fontSize: 13, fontWeight: 700, color: '#00c8ff', textTransform: 'uppercase', letterSpacing: '1.5px' }}>
            {isProjection ? 'Linhas Previstas por Data' : 'Linhas por Mês'}
          </h3>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th style={{ ...thStyle, textAlign: 'left' }}>{isProjection ? 'Data' : 'Mês'}</th>
                <th style={{ ...thStyle, textAlign: 'right' }}>Linhas {isProjection ? 'Previstas' : 'Migradas'}</th>
                <th style={{ ...thStyle, textAlign: 'right' }}>Total Acumulado</th>
              </tr>
            </thead>
            <tbody>
              {data.map((d, i) => (
                <tr key={d.month} style={{ background: i % 2 === 0 ? '#0d0d1a' : 'rgba(255,255,255,0.02)' }}>
                  <td style={{ ...tdBase, color: 'rgba(255,255,255,0.85)' }}>{d.month}</td>
                  <td style={{ ...tdBase, textAlign: 'right', color: 'rgba(255,255,255,0.85)' }}>{d.lines.toLocaleString('pt-BR')}</td>
                  <td style={{ ...tdBase, textAlign: 'right', color: 'rgba(255,255,255,0.85)' }}>{d.accumulated.toLocaleString('pt-BR')}</td>
                </tr>
              ))}
              <tr style={{ background: 'rgba(0,230,118,0.08)' }}>
                <td style={{ ...tdBase, fontWeight: 700, color: '#fff', borderBottom: 'none' }}>Total Geral</td>
                <td style={{ ...tdBase, textAlign: 'right', fontWeight: 700, color: '#fff', borderBottom: 'none' }}>{totalLines.toLocaleString('pt-BR')}</td>
                <td style={{ ...tdBase, textAlign: 'right', fontWeight: 700, color: '#fff', borderBottom: 'none' }}>{lastAccumulated.toLocaleString('pt-BR')}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Table 2: Cost by Period */}
      <div style={tableContainer}>
        <div style={tableHeader}>
          <h3 style={{ fontSize: 13, fontWeight: 700, color: '#00c8ff', textTransform: 'uppercase', letterSpacing: '1.5px' }}>
            {isProjection ? 'Custo Projetado por Data' : 'Custo por Mês'}
          </h3>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th style={{ ...thStyle, textAlign: 'left' }}>{isProjection ? 'Data' : 'Mês'}</th>
                <th style={{ ...thStyle, textAlign: 'right' }}>Custo Anterior</th>
                <th style={{ ...thStyle, textAlign: 'right' }}>Custo Flux</th>
                <th style={{ ...thStyle, textAlign: 'right' }}>Economia</th>
              </tr>
            </thead>
            <tbody>
              {data.map((d, i) => (
                <tr key={d.month} style={{ background: i % 2 === 0 ? '#0d0d1a' : 'rgba(255,255,255,0.02)' }}>
                  <td style={{ ...tdBase, color: 'rgba(255,255,255,0.85)' }}>{d.month}</td>
                  <td style={{ ...tdBase, textAlign: 'right', color: '#ff4757' }}>{formatCurrency(d.costBefore)}</td>
                  <td style={{ ...tdBase, textAlign: 'right', color: '#00c8ff' }}>{formatValueOrLines(d.costFlux, d.lines)}</td>
                  <td style={{ ...tdBase, textAlign: 'right', color: '#00e676' }}>{formatCurrency(d.savings)}</td>
                </tr>
              ))}
              <tr style={{ background: 'rgba(0,230,118,0.08)' }}>
                <td style={{ ...tdBase, fontWeight: 700, color: '#fff', borderBottom: 'none' }}>Total Geral</td>
                <td style={{ ...tdBase, textAlign: 'right', fontWeight: 700, color: '#ff4757', borderBottom: 'none' }}>{formatCurrency(totalCostBefore)}</td>
                <td style={{ ...tdBase, textAlign: 'right', fontWeight: 700, color: '#00c8ff', borderBottom: 'none' }}>{formatValueOrLines(totalCostFlux, totalLines)}</td>
                <td style={{ ...tdBase, textAlign: 'right', fontWeight: 700, color: '#00e676', borderBottom: 'none' }}>{formatCurrency(totalSavings)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}