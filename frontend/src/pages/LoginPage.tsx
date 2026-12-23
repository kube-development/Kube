import { useState } from 'react';
import type { FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ApiError } from '../services/api/apiClient';
import { BrandHeader } from '../components/molecules/BrandHeader';
import { InputField } from '../components/atoms/InputField';
import { Button } from '../components/atoms/Button';

type LoginFormState = 'entering' | 'submitting' | 'corrupt';

export function LoginPage() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [formState, setFormState] = useState<LoginFormState>('entering');
  const [errorMessage, setErrorMessage] = useState('');

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const isLocked = formState === 'submitting';

  // حالت Refreshed: با تغییر هر فیلد، وضعیت خطا پاک و فرم دوباره آماده می‌شود
  const handleFieldChange = (setter: (val: string) => void) => (value: string) => {
    setter(value);
    if (formState === 'corrupt') {
      setFormState('entering');
      setErrorMessage('');
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isLocked) return;

    if (!username.trim() || !password.trim()) {
      setFormState('corrupt');
      setErrorMessage('وارد کردن نام کاربری و رمز عبور الزامی است.');
      return;
    }

    setFormState('submitting');
    setErrorMessage('');

    try {
      await login(username.trim(), password);
      navigate('/', { replace: true });
    } catch (err) {
      setFormState('corrupt');
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
      } else if (err instanceof Error) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage('ورود ناموفق بود. لطفاً مجدداً تلاش کنید.');
      }
    }
  };

  return (
    <div className="kube-login-page">
      <BrandHeader showUserControls={false} />
      <main className="kube-login-page__body">
        <section className="kube-card kube-login-card" aria-labelledby="login-heading">
          <div>
            <h1 id="login-heading" className="kube-login-card__title">
              ورود به سامانه کیوب
            </h1>
            <p className="kube-login-card__subtitle">
              مدیریت موجودی و رهگیری دوگانه انبار لوازم خانگی
            </p>
          </div>

          {formState === 'corrupt' && errorMessage && (
            <div className="kube-alert kube-alert--error" role="alert">
              <AlertTriangle size={20} style={{ flexShrink: 0 }} />
              <span>{errorMessage}</span>
            </div>
          )}

          <form className="kube-form" onSubmit={(e) => void handleSubmit(e)} noValidate>
            <InputField
              id="login-username"
              label="نام کاربری"
              type="text"
              autoComplete="username"
              placeholder="نام کاربری خود را وارد کنید"
              isMono
              value={username}
              disabled={isLocked}
              onChange={(e) => handleFieldChange(setUsername)(e.target.value)}
            />

            <InputField
              id="login-password"
              label="رمز عبور"
              type="password"
              autoComplete="current-password"
              placeholder="رمز عبور را وارد کنید"
              isMono
              value={password}
              disabled={isLocked}
              onChange={(e) => handleFieldChange(setPassword)(e.target.value)}
            />

            <Button
              type="submit"
              variant="primary"
              fullWidth
              isLoading={isLocked}
              loadingText="در حال احراز هویت..."
            >
              ورود به سامانه
            </Button>
          </form>
        </section>
      </main>
    </div>
  );
}