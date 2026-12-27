import { CheckCircle2, Plus, RotateCcw } from 'lucide-react';
import type { OutboundVoucher } from '../../services/api/outboundApi';
import { Badge } from '../atoms/Badge';
import { Button } from '../atoms/Button';

interface OutboundReceiptCardProps {
  message: string;
  voucher: OutboundVoucher;
  onRegisterNextItem: () => void;
  onStartNewVoucher: () => void;
}

export function OutboundReceiptCard({
  message,
  voucher,
  onRegisterNextItem,
  onStartNewVoucher,
}: OutboundReceiptCardProps) {
  return (
    <section
      className="kube-card kube-receipt-card kube-receipt-card--warning"
      role="status"
      aria-live="polite"
      aria-label="رسید ثبت خروج کالا"
    >
      <div className="kube-receipt-card__header">
        <div className="kube-receipt-card__title-wrap">
          <CheckCircle2
            size={24}
            className="kube-receipt-card__icon kube-receipt-card__icon--warning"
            aria-hidden="true"
          />
          <div>
            <h2 className="kube-card__title">{message}</h2>
            <p className="kube-card__meta">
              وضعیت این قلم کالا در سامانه به «خارج‌شده» تغییر یافت و از موجودی انبار کسر شد.
            </p>
          </div>
        </div>
        <Badge tone="warning">
          <span className="mono-ltr">DISPATCHED</span>
        </Badge>
      </div>

      <dl className="kube-receipt-card__grid">
        <div className="kube-receipt-card__item">
          <dt>شماره حواله خروج</dt>
          <dd className="mono-14">{voucher.voucher_number}</dd>
        </div>
        <div className="kube-receipt-card__item">
          <dt>کد رهگیری</dt>
          <dd className="mono-14">{voucher.tracking_code}</dd>
        </div>
        <div className="kube-receipt-card__item">
          <dt>شماره سریال</dt>
          <dd className="mono-14">{voucher.serial_number}</dd>
        </div>
        <div className="kube-receipt-card__item kube-receipt-card__item--warning-highlight">
          <dt>موجودی جدید کالا</dt>
          <dd className="kube-receipt-card__stock kube-receipt-card__stock--warning">
            <span className="mono-ltr">{voucher.stock_count}</span>
            <span>عدد</span>
          </dd>
        </div>
      </dl>

      <div className="kube-receipt-card__footer">
        <span className="kube-receipt-card__tx">
          شماره تراکنش: <span className="mono-14">#{voucher.transaction_id}</span>
        </span>
        <div className="kube-receipt-card__actions">
          <Button type="button" variant="warning" onClick={onRegisterNextItem}>
            <Plus size={18} aria-hidden="true" />
            <span>ثبت قلم بعدی از همین حواله</span>
          </Button>
          <Button type="button" variant="secondary" onClick={onStartNewVoucher}>
            <RotateCcw size={18} aria-hidden="true" />
            <span>ثبت حواله جدید</span>
          </Button>
        </div>
      </div>
    </section>
  );
}
