import { useNavigate } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { Button } from '../components/atoms/Button';

export function ForbiddenPage() {
  const navigate = useNavigate();

  return (
    <section className="kube-card" style={{ maxWidth: '520px', margin: '32px auto', display: 'flex', flexDirection: 'column', gap: '16px', alignItems: 'flex-start' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--status-error-text)' }}>
        <ShieldAlert size={24} />
        <h2 style={{ fontSize: '20px', fontWeight: 700 }}>خطای ۴۰۳ — دسترسی غیرمجاز</h2>
      </div>
      <p style={{ color: 'var(--text-secondary)', fontSize: '16px' }}>
        بخش «مدیریت کاتالوگ کالاها» منحصراً برای نقش مدیر انبار است. با نقش انباردار می‌توانید از بخش‌های موجودی، ورود و خروج کالا استفاده کنید.
      </p>
      <Button type="button" variant="primary" onClick={() => navigate('/')}>
        بازگشت به داشبورد موجودی
      </Button>
    </section>
  );
}