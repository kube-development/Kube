import { CheckCircle2, Plus, RotateCcw } from 'lucide-react';
import type { Product } from '../../services/api/catalogApi';
import type { InboundReceipt } from '../../services/api/inboundApi';
import { Badge } from '../atoms/Badge';
import { Button } from '../atoms/Button';

interface InboundReceiptCardProps {
  message: string;
  receipt: InboundReceipt;
  product: Product | null;
  onRegisterNextItem: () => void;
  onStartNewWaybill: () => void;
}

export function InboundReceiptCard({
  message,
  receipt,
  product,
  onRegisterNextItem,
  onStartNewWaybill,
}: InboundReceiptCardProps) {
  return (
    <section
      className="kube-card kube-receipt-card"
      role="status"
      aria-live="polite"
      aria-label="رسید ثبت ورود کالا"
    >
      <div className="kube-receipt-card__header">
        <div className="kube-receipt-card__title-wrap">
          <CheckCircle2 size={24} className="kube-receipt-card__icon" aria-hidden="true" />
          <div>
            <h2 className="kube-card__title">{message}</h2>
            {product && (
              <p className="kube-card__meta">
                {product.name} — {product.brand}{' '}
                <span className="mono-14">{product.model}</span> ({product.color})
              </p>
            )}
          </div>
        </div>
        <Badge tone="success">
          <span className="mono-ltr">IN_STOCK</span>
        </Badge>
      </div>

      <dl className="kube-receipt-card__grid">
        <div className="kube-receipt-card__item">
          <dt>شماره بارنامه</dt>
          <dd className="mono-14">{receipt.waybill_number}</dd>
        </div>
        <div className="kube-receipt-card__item">
          <dt>کد رهگیری</dt>
          <dd className="mono-14">{receipt.tracking_code}</dd>
        </div>
        <div className="kube-receipt-card__item">
          <dt>شماره سریال</dt>
          <dd className="mono-14">{receipt.serial_number}</dd>
        </div>
        <div className="kube-receipt-card__item kube-receipt-card__item--highlight">
          <dt>موجودی جدید کالا</dt>
          <dd className="kube-receipt-card__stock">
            <span className="mono-ltr">{receipt.stock_count}</span>
            <span>عدد</span>
          </dd>
        </div>
      </dl>

      <div className="kube-receipt-card__footer">
        <span className="kube-receipt-card__tx">
          شماره تراکنش: <span className="mono-14">#{receipt.transaction_id}</span>
        </span>
        <div className="kube-receipt-card__actions">
          <Button type="button" variant="success" onClick={onRegisterNextItem}>
            <Plus size={18} aria-hidden="true" />
            <span>ثبت قلم بعدی از همین بارنامه</span>
          </Button>
          <Button type="button" variant="secondary" onClick={onStartNewWaybill}>
            <RotateCcw size={18} aria-hidden="true" />
            <span>ثبت بارنامه جدید</span>
          </Button>
        </div>
      </div>
    </section>
  );
}
