import { Phone, DollarSign, Zap, ArrowRight, LucideIcon } from 'lucide-react';

interface KPICardProps {
  title: string;
  value: string;
  icon: LucideIcon;
  variant?: 'default' | 'destructive' | 'primary' | 'success';
}

const borderColors = {
  default: '#00c8ff',
  destructive: '#ff4757',
  primary: '#00c8ff',
  success: '#00e676',
};

const valueColors = {
  default: '#ffffff',
  destructive: '#ff4757',
  primary: '#00c8ff',
  success: '#00e676',
};

const iconColors = {
  default: '#00c8ff',
  destructive: '#ff4757',
  primary: '#00c8ff',
  success: '#00e676',
};

const cardBg = {
  default: '#0d0d1a',
  destructive: '#0d0d1a',
  primary: '#0d0d1a',
  success: 'rgba(0,230,118,0.04)',
};

const cardBorder = {
  default: '1px solid rgba(0,200,255,0.15)',
  destructive: '1px solid rgba(255,71,87,0.2)',
  primary: '1px solid rgba(0,200,255,0.15)',
  success: '1px solid rgba(0,230,118,0.3)',
};

const cardShadow = {
  default: 'none',
  destructive: 'none',
  primary: 'none',
  success: '0 0 20px rgba(0,230,118,0.15)',
};

export default function KPICard({ title, value, icon: Icon, variant = 'default', compact = false }: KPICardProps & { compact?: boolean }) {
  return (
    <div
      style={{
        background: cardBg[variant],
        border: cardBorder[variant],
        boxShadow: cardShadow[variant],
        borderLeft: `4px solid ${borderColors[variant]}`,
        borderRadius: 10,
        padding: compact ? '14px 16px' : 20,
        minHeight: compact ? 80 : 100,
        display: 'flex',
        flexDirection: 'column',
        gap: compact ? 6 : 10,
        transition: 'transform 0.2s, box-shadow 0.2s',
      }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-2px)';
        (e.currentTarget as HTMLDivElement).style.boxShadow =
          variant === 'success'
            ? '0 0 28px rgba(0,230,118,0.25)'
            : `0 4px 20px rgba(0,0,0,0.4)`;
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)';
        (e.currentTarget as HTMLDivElement).style.boxShadow = cardShadow[variant];
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: compact ? 10 : 11, fontWeight: 700, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '1px' }}>
          {title}
        </span>
        <Icon style={{ width: compact ? 14 : 16, height: compact ? 14 : 16, color: iconColors[variant], flexShrink: 0 }} />
      </div>
      <span style={{ fontSize: compact ? 24 : 32, fontWeight: 700, color: valueColors[variant], lineHeight: 1.1 }}>
        {value}
      </span>
    </div>
  );
}

export function getRealKPIConfig() {
  return [
    { key: 'lines',   title: 'Total de Linhas Migradas', icon: Phone,      variant: 'default' as const },
    { key: 'savings', title: 'Total Economizado',        icon: DollarSign, variant: 'success' as const },
  ];
}

export function getProjectKPIConfig() {
  return [
    { key: 'lines',        title: 'Total de Linhas no Projeto',     icon: Phone,      variant: 'default'     as const },
    { key: 'fluxLines',    title: 'Linhas já na Flux',              icon: Zap,        variant: 'primary'     as const },
    { key: 'toPort',       title: 'A Portar',                       icon: ArrowRight, variant: 'default'     as const },
    { key: 'toPortNoDeff', title: 'A Portar s/ Defferrari',         icon: ArrowRight, variant: 'destructive' as const },
    { key: 'savings',      title: 'Economia Projetada ao Concluir', icon: DollarSign, variant: 'success'     as const },
  ];
}
