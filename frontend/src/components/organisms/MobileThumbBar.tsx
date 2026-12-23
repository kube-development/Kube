import { NavLink } from 'react-router-dom';
import { ArrowDownToLine, ArrowUpFromLine, Clock, LayoutGrid, Package } from 'lucide-react';
import { NAV_ITEMS } from '../../config/navigation';
import type { NavIconName } from '../../config/navigation';
import { useAuth } from '../../context/AuthContext';

function renderIcon(name: NavIconName) {
  switch (name) {
    case 'inventory': return <LayoutGrid size={20} />;
    case 'inbound':   return <ArrowDownToLine size={20} />;
    case 'outbound':  return <ArrowUpFromLine size={20} />;
    case 'history':   return <Clock size={20} />;
    case 'catalog':   return <Package size={20} />;
  }
}

export function MobileThumbBar() {
  const { user } = useAuth();
  if (!user) return null;

  const visibleItems = NAV_ITEMS.filter((item) => item.roles.includes(user.role));

  return (
    <nav
      className="kube-thumb-bar"
      aria-label="ناوبری اصلی موبایل"
      style={{ gridTemplateColumns: `repeat(${visibleItems.length}, 1fr)` }}
    >
      {visibleItems.map((item) => (
        <NavLink
          key={item.id}
          to={item.path}
          end={item.path === '/'}
          className={({ isActive }) =>
            `kube-thumb-bar__item ${isActive ? 'kube-thumb-bar__item--active' : ''}`
          }
        >
          {renderIcon(item.id)}
          <span>{item.mobileLabel}</span>
        </NavLink>
      ))}
    </nav>
  );
}