import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowUpFromLine, Camera, CheckCircle2, ShieldCheck } from 'lucide-react';
import { ApiError } from '../services/api/apiClient';
import { registerOutbound } from '../services/api/outboundApi';
import type { OutboundVoucher } from '../services/api/outboundApi';
import { Badge } from '../components/atoms/Badge';
import { Button } from '../components/atoms/Button';
import { InputField } from '../components/atoms/InputField';
import { ApiAlert } from '../components/molecules/ApiAlert';
import { OcrScanModal } from '../components/organisms/OcrScanModal';
import type { OcrReviewPayload } from '../components/organisms/OcrScanModal';
import { OutboundReceiptCard } from '../components/organisms/OutboundReceiptCard';

type OutboundFormState = 'entering' | 'submitting' | 'corrupt' | 'success';

interface OutboundFieldErrors {
  voucher_number?: string;
  tracking_code?: string;
  serial_number?: string;
}

function getOutboundErrorTitle(status: number): string | undefined {
  switch (status) {
    case 400:
      return 'خطای ۴۰۰ — عدم تطابق دو کد یا نقص ورودی';
    case 404:
      return 'خطای ۴۰۴ — کالا در سامانه یافت نشد';
    case 409:
      return 'خطای ۴۰۹ — خروج مجدد یا تعارض موجودی';
    default:
      return undefined;
  }
}

export function OutboundPage() {
  const trackingInputRef = useRef<HTMLInputElement>(null);

  const [voucherNumber, setVoucherNumber] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [trackingCode, setTrackingCode] = useState('');
  const [serialNumber, setSerialNumber] = useState('');

  const [formState, setFormState] = useState<OutboundFormState>('entering');
  const [fieldErrors, setFieldErrors] = useState<OutboundFieldErrors>({});
  const [errorStatus, setErrorStatus] = useState<number | null>(null);
  const [errorTitle, setErrorTitle] = useState<string | undefined>(undefined);
  const [errorMessage, setErrorMessage] = useState('');
  const [isScannerOpen, setIsScannerOpen] = useState(false);

  const [lastResult, setLastResult] = useState<{
    message: string;
    voucher: OutboundVoucher;
  } | null>(null);

  const isLocked = formState === 'submitting';
  const hasTracking = Boolean(trackingCode.trim());
  const hasSerial = Boolean(serialNumber.trim());
  const isDualMode = hasTracking && hasSerial;

  const clearFieldError = (field: keyof OutboundFieldErrors) => {
    setFieldErrors((prev) => {
      if (
        (field === 'tracking_code' || field === 'serial_number') &&
        (errorStatus === 400 || (!trackingCode.trim() && !serialNumber.trim()))
      ) {
        const next = { ...prev };
        delete next.tracking_code;
        delete next.serial_number;
        return next;
      }
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
    if (formState === 'corrupt') {
      setErrorStatus(null);
      setErrorTitle(undefined);
      setErrorMessage('');
      setFormState('entering');
    }
  };

  const handleApplyOcrResult = (data: OcrReviewPayload) => {
    if (data.documentNumber) {
      setVoucherNumber(data.documentNumber);
      clearFieldError('voucher_number');
    }
    if (data.trackingCode) {
      setTrackingCode(data.trackingCode);
      clearFieldError('tracking_code');
    }
    if (data.serialNumber) {
      setSerialNumber(data.serialNumber);
      clearFieldError('serial_number');
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isLocked) return;

    const cleanVoucher = voucherNumber.trim();
    const cleanRecipient = recipientName.trim();
    const cleanTracking = trackingCode.trim();
    const cleanSerial = serialNumber.trim();

    const errors: OutboundFieldErrors = {};
    if (!cleanVoucher) {
      errors.voucher_number = 'وارد کردن شماره حواله خروج الزامی است.';
    }
    if (!cleanTracking && !cleanSerial) {
      const msg = 'پر کردن حداقل یکی از دو کد (رهگیری یا سریال) الزامی است.';
      errors.tracking_code = msg;
      errors.serial_number = msg;
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setFormState('corrupt');
      setErrorTitle('خطای ورودی فرم');
      setErrorMessage('شماره حواله و حداقل یکی از کد رهگیری یا شماره سریال را وارد کنید.');
      return;
    }

    setFormState('submitting');
    setFieldErrors({});
    setErrorStatus(null);
    setErrorTitle(undefined);
    setErrorMessage('');
    setIsScannerOpen(false);

    try {
      const result = await registerOutbound({
        voucher_number: cleanVoucher,
        recipient_name: cleanRecipient || undefined,
        tracking_code: cleanTracking || undefined,
        serial_number: cleanSerial || undefined,
      });
      setLastResult(result);
      setFormState('success');
    } catch (err) {
      setFormState('corrupt');
      if (err instanceof ApiError) {
        setErrorStatus(err.status);
        setErrorTitle(getOutboundErrorTitle(err.status));
        setErrorMessage(err.message);

        if (err.status === 400 && cleanTracking && cleanSerial) {
          setFieldErrors({
            tracking_code: 'عدم تطابق با شماره سریال واردشده.',
            serial_number: 'عدم تطابق با کد رهگیری واردشده.',
          });
        } else if (err.status === 404) {
          const nextErrors: OutboundFieldErrors = {};
          if (cleanTracking) nextErrors.tracking_code = 'این کد در سامانه یافت نشد.';
          if (cleanSerial) nextErrors.serial_number = 'این سریال در سامانه یافت نشد.';
          setFieldErrors(nextErrors);
        } else if (err.status === 409) {
          const nextErrors: OutboundFieldErrors = {};
          if (cleanTracking) nextErrors.tracking_code = 'این قلم قبلاً خارج شده یا موجودی کافی نیست.';
          if (cleanSerial) nextErrors.serial_number = 'این قلم قبلاً خارج شده یا موجودی کافی نیست.';
          setFieldErrors(nextErrors);
        }
      } else if (err instanceof Error) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage('ثبت حواله خروج کالا با خطا مواجه شد.');
      }
    }
  };

  const handleRegisterNextItem = () => {
    setTrackingCode('');
    setSerialNumber('');
    setFieldErrors({});
    setErrorStatus(null);
    setErrorTitle(undefined);
    setErrorMessage('');
    setLastResult(null);
    setFormState('entering');
    window.setTimeout(() => {
      trackingInputRef.current?.focus();
    }, 0);
  };

  const handleStartNewVoucher = () => {
    setVoucherNumber('');
    setRecipientName('');
    setTrackingCode('');
    setSerialNumber('');
    setFieldErrors({});
    setErrorStatus(null);
    setErrorTitle(undefined);
    setErrorMessage('');
    setLastResult(null);
    setFormState('entering');
  };

  return (
    <div className="kube-outbound-page">
      <section className="kube-card kube-outbound-hero" aria-label="هویت عملیات خروج کالا">
        <div className="kube-outbound-hero__main">
          <div className="kube-outbound-hero__icon" aria-hidden="true">
            <ArrowUpFromLine size={24} />
          </div>
          <div>
            <h1 className="kube-card__title">ثبت حواله و خروج کالا از انبار</h1>
            <p className="kube-card__meta">
              برای خروج ایمن و جلوگیری از مغایرت موجودی، شماره حواله و شناسه‌های یکتای قلم کالا با تطبیق دوگانه ثبت می‌شوند.
            </p>
          </div>
        </div>
        <Badge tone="warning">
          <span className="mono-ltr">OUTBOUND</span>
          <span>خروج کالا</span>
        </Badge>
      </section>

      {formState === 'success' && lastResult ? (
        <OutboundReceiptCard
          message={lastResult.message}
          voucher={lastResult.voucher}
          onRegisterNextItem={handleRegisterNextItem}
          onStartNewVoucher={handleStartNewVoucher}
        />
      ) : (
        <form
          className="kube-card kube-outbound-form"
          onSubmit={(e) => void handleSubmit(e)}
          noValidate
        >
          {formState === 'corrupt' && errorMessage && (
            <ApiAlert tone="error" title={errorTitle} message={errorMessage} />
          )}

          <div className="kube-form-grid">
            <InputField
              id="outbound-voucher-number"
              label="شماره حواله خروج *"
              type="text"
              placeholder="VCH-1405-001"
              isMono
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              value={voucherNumber}
              disabled={isLocked}
              error={fieldErrors.voucher_number}
              helperText="فقط حروف انگلیسی، عدد یا خط تیره (چپ‌به‌راست)"
              onChange={(e) => {
                setVoucherNumber(e.target.value);
                clearFieldError('voucher_number');
              }}
            />

            <InputField
              id="outbound-recipient-name"
              label="تحویل‌گیرنده / خریدار (اختیاری)"
              type="text"
              placeholder="مثلاً: نمایندگی لوازم خانگی ارشدی"
              value={recipientName}
              disabled={isLocked}
              onChange={(e) => setRecipientName(e.target.value)}
            />
          </div>

          <div className="kube-outbound-divider" />

          <div className="kube-outbound-guide">
            <ApiAlert
              tone="warning"
              title="راهنمای تطبیق کدهای خروج"
              message="پر کردن حداقل یکی از دو کد (کد رهگیری یا شماره سریال) الزامی است؛ اما برای کنترل تطابق دوگانه و جلوگیری از خروج اشتباهی کالا، ارسال هم‌زمان هر دو کد توصیه می‌شود."
            />

            <div className="kube-outbound-mode" aria-live="polite">
              <ShieldCheck size={18} aria-hidden="true" />
              <span>
                {isDualMode
                  ? 'حالت تطبیق دوگانه فعال است: سرور تعلق هر دو کد به یک قلم کالا را بررسی می‌کند.'
                  : hasTracking || hasSerial
                    ? 'حالت تک‌کد: برای کنترل تطابق دوگانه، وارد کردن کد دوم هم توصیه می‌شود.'
                    : 'حداقل یکی از دو کد رهگیری یا شماره سریال را وارد کنید.'}
              </span>
            </div>
          </div>

          <div className="kube-form-grid">
            <InputField
              ref={trackingInputRef}
              id="outbound-tracking-code"
              label="کد رهگیری"
              type="text"
              placeholder="TRK-SN8-0001"
              isMono
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              value={trackingCode}
              disabled={isLocked}
              error={fieldErrors.tracking_code}
              helperText="کد یکتای درج‌شده روی برچسب یا بارنامه"
              onChange={(e) => {
                setTrackingCode(e.target.value);
                clearFieldError('tracking_code');
              }}
            />

            <InputField
              id="outbound-serial-number"
              label="شماره سریال"
              type="text"
              placeholder="SER-SN8-0001"
              isMono
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              value={serialNumber}
              disabled={isLocked}
              error={fieldErrors.serial_number}
              helperText="شماره سریال یکتای دستگاه"
              onChange={(e) => {
                setSerialNumber(e.target.value);
                clearFieldError('serial_number');
              }}
            />
          </div>

          <div className="kube-outbound-actions">
            <Button
              type="button"
              variant="secondary"
              disabled={isLocked}
              onClick={() => setIsScannerOpen(true)}
              className="kube-outbound-actions__scan"
            >
              <Camera size={20} aria-hidden="true" />
              <span>اسکن حواله/لیبل با دوربین</span>
            </Button>

            <Button
              type="submit"
              variant="warning"
              isLoading={isLocked}
              loadingText="در حال ثبت حواله..."
              className="kube-outbound-actions__submit"
            >
              <CheckCircle2 size={20} aria-hidden="true" />
              <span>ثبت خروج کالا</span>
            </Button>
          </div>
        </form>
      )}

      {isScannerOpen && (
        <OcrScanModal
          isOpen={isScannerOpen}
          documentType="OUTBOUND"
          onClose={() => setIsScannerOpen(false)}
          onApply={handleApplyOcrResult}
        />
      )}
    </div>
  );
}
