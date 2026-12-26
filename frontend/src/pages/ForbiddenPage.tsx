import { useNavigate } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { Button } from '../components/atoms/Button';

export function ForbiddenPage() {
  const navigate = useNavigate();

  return (
    <section className="kube-card kube-forbidden-card" role="alert">
      <div className="kube-forbidden-card__header">
        <ShieldAlert size={24} />
        <h2 className="kube-card__title">خطای ۴۰۳ — دسترسی غیرمجاز</h2>
      </div>
      <p className="kube-card__text">
        بخش «مدیریت کاتالوگ کالاها» منحصراً برای نقش مدیر انبار است. با نقش انباردار می‌توانید از بخش‌های موجودی، ورود و خروج کالا استفاده کنید.
      </p>
      <Button type="button" variant="primary" onClick={() => navigate('/')}>
        بازگشت به داشبورد موجودی
      </Button>
    </section>
  );
}