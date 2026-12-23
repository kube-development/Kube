import { Box, LogOut, Moon, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { Badge } from '../atoms/Badge';
import { Button } from '../atoms/Button';

interface BrandHeaderProps {
  pageTitle?: string;
  showUserControls?: boolean;
}

export function BrandHeader({ pageTitle, showUserControls = true }: BrandHeaderProps) {
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();

  return (
    <header className="kube-header">
      <div className="kube-header__brand">
        <div className="kube-header__logo-box" aria-hidden="true">
          <Box size={22} />
        </div>
        <div>
          <div className="kube-header__title">
            {pageTitle ? pageTitle : <>کیوب | <span className="mono-ltr">Kube</span></>}
          </div>
          {pageTitle && (
            <div className="kube-header__subtitle">
              کیوب | <span className="mono-ltr">Kube</span>
            </div>
          )}
        </div>
      </div>

      <div className="kube-header__actions">
        {showUserControls && user && (
          <Badge tone={user.role === 'admin' ? 'success' : 'neutral'}>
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