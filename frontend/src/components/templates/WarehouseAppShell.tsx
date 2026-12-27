import { Outlet, useLocation } from 'react-router-dom';
import { NAV_ITEMS } from '../../config/navigation';
import { BrandHeader } from '../molecules/BrandHeader';
import { DesktopSidebar } from '../organisms/DesktopSidebar';
import { MobileThumbBar } from '../organisms/MobileThumbBar';

export function WarehouseAppShell() {
  const location = useLocation();
  const currentNav = NAV_ITEMS.find((item) => item.path === location.pathname);

  return (
    <div className="kube-shell">
      <DesktopSidebar />
      <div className="kube-shell__main">
        <BrandHeader
          pageTitle={currentNav?.pageTitle || 'سامانه مدیریت انبار کیوب'}
          mobilePageTitle={currentNav?.mobilePageTitle || 'انبار کیوب'}
          isShellHeader
        />
        <main className="kube-shell__content">
          <Outlet />
        </main>
      </div>
      <MobileThumbBar />
    </div>
  );
}