import { NavLink, useLocation } from 'react-router-dom';
import { BarChart3, FolderKanban, Upload, Settings, Zap } from 'lucide-react';
import fluxLogo from '@/assets/flux-logo.png';

const navItems = [
  { to: '/', icon: BarChart3, label: 'Dashboard Real' },
  { to: '/projeto', icon: FolderKanban, label: 'Dashboard Projeto' },
  { to: '/upload', icon: Upload, label: 'Upload de Planilhas' },
  { to: '/configuracoes', icon: Settings, label: 'Configurações' },
];

export default function Sidebar() {
  const location = useLocation();

  return (
    <aside style={{ background: '#080812', borderRight: '1px solid rgba(0,200,255,0.1)' }}
      className="fixed left-0 top-0 h-screen w-64 flex flex-col z-30">
      {/* Logo */}
      <div style={{ padding: '20px', borderBottom: '1px solid rgba(0,200,255,0.1)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
        <img src={fluxLogo} alt="Flux Tecnologia" style={{ height: 40, maxHeight: 40, objectFit: 'contain' }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Zap style={{ width: 14, height: 14, color: '#00c8ff' }} />
          <span style={{ fontSize: 14, fontWeight: 700, color: '#00c8ff', letterSpacing: '2px', textTransform: 'uppercase' }}>PortaFlow</span>
        </div>
      </div>

      <nav style={{ flex: 1, padding: '16px 12px', display: 'flex', flexDirection: 'column', gap: 4 }}>
        {navItems.map(item => {
          const isActive = location.pathname === item.to;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '10px 12px',
                borderRadius: 8,
                fontSize: 14,
                fontWeight: 500,
                textDecoration: 'none',
                position: 'relative',
                background: isActive ? 'rgba(0,200,255,0.12)' : 'transparent',
                color: isActive ? '#00c8ff' : 'rgba(255,255,255,0.5)',
                borderLeft: isActive ? '3px solid #00c8ff' : '3px solid transparent',
                transition: 'all 0.15s',
              }}
              onMouseEnter={e => {
                if (!isActive) {
                  (e.currentTarget as HTMLAnchorElement).style.background = 'rgba(255,255,255,0.04)';
                  (e.currentTarget as HTMLAnchorElement).style.color = '#fff';
                }
              }}
              onMouseLeave={e => {
                if (!isActive) {
                  (e.currentTarget as HTMLAnchorElement).style.background = 'transparent';
                  (e.currentTarget as HTMLAnchorElement).style.color = 'rgba(255,255,255,0.5)';
                }
              }}
            >
              <item.icon style={{ width: 16, height: 16, color: isActive ? '#00c8ff' : 'inherit', flexShrink: 0 }} />
              {item.label}
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}
