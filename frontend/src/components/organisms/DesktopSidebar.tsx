import { NavLink } from 'react-router-dom';
import { ArrowDownToLine, ArrowUpFromLine, Box, Clock, LayoutGrid, LogOut, Package } from 'lucide-react';
import { NAV_ITEMS } from '../../config/navigation';
import type { NavIconName } from '../../config/navigation';
import { useAuth } from '../../context/AuthContext';
import { Badge } from '../atoms/Badge';
import { Button } from '../atoms/Button';

function renderIcon(name: NavIconName) {
  switch (name) {
    case 'inventory': return <LayoutGrid size={20} />;
    case 'inbound':   return <ArrowDownToLine size={20} />;
    case 'outbound':  return <ArrowUpFromLine size={20} />;
    case 'history':   return <Clock size={20} />;
    case 'catalog':   return <Package size={20} />;
  }
}

export function DesktopSidebar() {
  const { user, logout } = useAuth();
  if (!user) return null;

  const visibleItems = NAV_ITEMS.filter((item) => item.roles.includes(user.role));

  return (
    <aside className="kube-sidebar" aria-label="منوی اصلی دسکتاپ">
      <div>
        <div className="kube-header__brand">
          <div className="kube-header__logo-box" aria-hidden="true">
            <Box size={24} />
          </div>
          <div>
            <div style={{ fontSize: '20px', fontWeight: 700 }}>
              کیوب | <span className="mono-ltr">Kube</span>
            </div>
            <div className="kube-header__subtitle">انبار لوازم خانگی</div>
          </div>
        </div>

        <nav className="kube-sidebar__nav">
          {visibleItems.map((item) => (
            <NavLink
              key={item.id}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                `kube-sidebar__link ${isActive ? 'kube-sidebar__link--active' : ''}`
              }
            >
              <span className="kube-sidebar__link-inner">
                {renderIcon(item.id)}
                <span>{item.desktopLabel}</span>
              </span>
              {item.id === 'catalog' && <Badge tone="neutral">مدیر</Badge>}
            </NavLink>
          ))}
        </nav>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', paddingTop: '16px', borderTop: '1px solid var(--border-default)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '14px', fontWeight: 700 }}>{user.fullName}</span>
          <Badge tone={user.role === 'admin' ? 'success' : 'neutral'}>
            {user.role === 'admin' ? 'مدیر' : 'انباردار'}
          </Badge>
        </div>
        <Button type="button" variant="secondary" fullWidth onClick={() => void logout()}>
          <LogOut size={18} />
          <span>خروج از حساب</span>
        </Button>
      </div>
    </aside>
  );
}