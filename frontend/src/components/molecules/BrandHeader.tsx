import { Box, LogOut, Moon, Sun } from 'lucide-react';
import { useTheme } from '../../hooks/useTheme';
import { useAuth } from '../../hooks/useAuth';
import { Badge } from '../atoms/Badge';
import { Button } from '../atoms/Button';

interface BrandHeaderProps {
  pageTitle?: string;
  mobilePageTitle?: string;
  showUserControls?: boolean;
  isShellHeader?: boolean;
}

export function BrandHeader({
  pageTitle,
  mobilePageTitle,
  showUserControls = true,
  isShellHeader = false,
}: BrandHeaderProps) {
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const mobileOnlyClass = isShellHeader ? 'kube-mobile-only' : undefined;

  return (
    <header className="kube-header">
      <div className="kube-header__brand">
        <div
          className={isShellHeader ? 'kube-header__logo-box kube-mobile-only' : 'kube-header__logo-box'}
          aria-hidden="true"
        >
          <Box size={22} />
        </div>
        <div className="kube-header__text">
          <div className="kube-header__title">
            {pageTitle ? (
              mobilePageTitle ? (
                <>
                  <span className="kube-desktop-only">{pageTitle}</span>
                  <span className="kube-mobile-only">{mobilePageTitle}</span>
                </>
              ) : (
                pageTitle
              )
            ) : (
              <>کیوب | <span className="mono-ltr">Kube</span></>
            )}
          </div>
          {pageTitle && (
            <div className={isShellHeader ? 'kube-header__subtitle kube-mobile-only' : 'kube-header__subtitle'}>
              کیوب | <span className="mono-ltr">Kube</span>
            </div>
          )}
        </div>
      </div>

      <div className="kube-header__actions">
        {showUserControls && user && (
          <Badge tone={user.role === 'admin' ? 'success' : 'neutral'} className={mobileOnlyClass}>
            {user.role === 'admin' ? 'مدیر انبار' : 'انباردار'}
          </Badge>
        )}

        <Button
          type="button"
          variant="ghost"
          onClick={toggleTheme}
          aria-label={theme === 'light' ? 'تغییر به حالت تیره' : 'تغییر به حالت روشن'}
          title={theme === 'light' ? 'حالت تیره' : 'حالت روشن'}
        >
          {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
        </Button>

        {showUserControls && user && (
          <Button
            type="button"
            variant="ghost"
            className={mobileOnlyClass}
            onClick={() => void logout()}
            aria-label="خروج از سامانه"
            title="خروج از سامانه"
          >
            <LogOut size={20} />
          </Button>
        )}
      </div>
    </header>
  );
}