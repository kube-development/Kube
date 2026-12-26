import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';

export type ApiAlertTone = 'error' | 'success' | 'warning' | 'info';

interface ApiAlertProps {
  tone: ApiAlertTone;
  message: string;
  onClose?: () => void;
}

function renderIcon(tone: ApiAlertTone) {
  switch (tone) {
    case 'success':
      return <CheckCircle2 size={20} className="kube-alert__icon" aria-hidden="true" />;
    case 'info':
      return <Info size={20} className="kube-alert__icon" aria-hidden="true" />;
    case 'warning':
    case 'error':
      return <AlertTriangle size={20} className="kube-alert__icon" aria-hidden="true" />;
  }
}

export function ApiAlert({ tone, message, onClose }: ApiAlertProps) {
  const role = tone === 'error' || tone === 'warning' ? 'alert' : 'status';

  return (
    <div className={`kube-alert kube-alert--${tone}`} role={role}>
      {renderIcon(tone)}
      <span className="kube-alert__message">{message}</span>
      {onClose && (
        <button
          type="button"
          className="kube-alert__close"
          onClick={onClose}
          aria-label="بستن پیام"
        >
          <X size={18} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
