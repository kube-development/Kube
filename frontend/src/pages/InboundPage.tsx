import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowDownToLine, Camera, CheckCircle2 } from 'lucide-react';
import { ApiError } from '../services/api/apiClient';
import type { Product } from '../services/api/catalogApi';
import { registerInbound } from '../services/api/inboundApi';
import type { InboundReceipt } from '../services/api/inboundApi';
import { Badge } from '../components/atoms/Badge';
import { Button } from '../components/atoms/Button';
import { InputField } from '../components/atoms/InputField';
import { ApiAlert } from '../components/molecules/ApiAlert';
import { InboundReceiptCard } from '../components/organisms/InboundReceiptCard';
import { OcrScanModal } from '../components/organisms/OcrScanModal';
import type { OcrReviewPayload } from '../components/organisms/OcrScanModal';
import { ProductPicker } from '../components/organisms/ProductPicker';

type InboundFormState = 'entering' | 'submitting' | 'corrupt' | 'success';

interface InboundFieldErrors {
  product?: string;
  waybill_number?: string;
  tracking_code?: string;
  serial_number?: string;
}

export function InboundPage() {
  const trackingInputRef = useRef<HTMLInputElement>(null);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [waybillNumber, setWaybillNumber] = useState('');
  const [supplierName, setSupplierName] = useState('');
  const [trackingCode, setTrackingCode] = useState('');
  const [serialNumber, setSerialNumber] = useState('');

  const [formState, setFormState] = useState<InboundFormState>('entering');
  const [fieldErrors, setFieldErrors] = useState<InboundFieldErrors>({});
  const [errorMessage, setErrorMessage] = useState('');
  const [isScannerOpen, setIsScannerOpen] = useState(false);

  const [lastResult, setLastResult] = useState<{
    message: string;
    receipt: InboundReceipt;
  } | null>(null);
  const [productsReloadVersion, setProductsReloadVersion] = useState(0);

  const isLocked = formState === 'submitting';

  const clearFieldError = (field: keyof InboundFieldErrors) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
    if (formState === 'corrupt') {
      setErrorMessage('');
      setFormState('entering');
    }
  };

  const handleSelectProduct = (product: Product) => {
    setSelectedProduct(product);
    clearFieldError('product');
  };

  const handleClearProduct = () => {
    setSelectedProduct(null);
  };

  const handleScanClick = () => {
    if (isLocked) return;
    setIsScannerOpen(true);
  };

  const handleApplyOcrResult = (data: OcrReviewPayload) => {
    if (data.documentNumber) {
      setWaybillNumber(data.documentNumber);
      clearFieldError('waybill_number');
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

    const errors: InboundFieldErrors = {};
    if (!selectedProduct) {
      errors.product = 'انتخاب کالا از کاتالوگ الزامی است.';
    }
    if (!waybillNumber.trim()) {
      errors.waybill_number = 'وارد کردن شماره بارنامه الزامی است.';
    }
    if (!trackingCode.trim()) {
      errors.tracking_code = 'وارد کردن کد رهگیری الزامی است.';
    }
    if (!serialNumber.trim()) {
      errors.serial_number = 'وارد کردن شماره سریال الزامی است.';
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setFormState('corrupt');
      setErrorMessage('لطفاً فیلدهای الزامی مشخص‌شده را تکمیل کنید.');
      return;
    }

    if (!selectedProduct) return;

    setFormState('submitting');
    setErrorMessage('');
    setFieldErrors({});
    setIsScannerOpen(false);

    try {
      const result = await registerInbound({
        waybill_number: waybillNumber.trim(),
        supplier_name: supplierName.trim() || undefined,
        product_id: selectedProduct.id,
        tracking_code: trackingCode.trim(),
        serial_number: serialNumber.trim(),
      });

      setLastResult(result);
      setSelectedProduct((prev) =>
        prev && prev.id === result.receipt.product_id
          ? { ...prev, stock_count: result.receipt.stock_count }
          : prev
      );
      setProductsReloadVersion((v) => v + 1);
      setFormState('success');
    } catch (err) {
      setFormState('corrupt');
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
        if (err.status === 409) {
          if (err.duplicateField === 'tracking_code') {
            setFieldErrors({
              tracking_code: 'این کد رهگیری قبلاً در سامانه ثبت شده است.',
            });
          } else if (err.duplicateField === 'serial_number') {
            setFieldErrors({
              serial_number: 'این شماره سریال قبلاً در سامانه ثبت شده است.',
            });
          } else if (err.duplicateField === 'both') {
            setFieldErrors({
              tracking_code: 'این کد رهگیری قبلاً در سامانه ثبت شده است.',
              serial_number: 'این شماره سریال قبلاً در سامانه ثبت شده است.',
            });
          }
        }
      } else if (err instanceof Error) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage('ثبت بارنامه ورود کالا با خطا مواجه شد.');
      }
    }
  };

  const handleRegisterNextItem = () => {
    setTrackingCode('');
    setSerialNumber('');
    setFieldErrors({});
    setErrorMessage('');
    setLastResult(null);
    setFormState('entering');
    window.setTimeout(() => {
      trackingInputRef.current?.focus();
    }, 0);
  };

  const handleStartNewWaybill = () => {
    setSelectedProduct(null);
    setWaybillNumber('');
    setSupplierName('');
    setTrackingCode('');
    setSerialNumber('');
    setFieldErrors({});
    setErrorMessage('');
    setLastResult(null);
    setFormState('entering');
  };

  return (
    <div className="kube-inbound-page">
      <section className="kube-card kube-inbound-hero" aria-label="هویت عملیات ورود کالا">
        <div className="kube-inbound-hero__main">
          <div className="kube-inbound-hero__icon" aria-hidden="true">
            <ArrowDownToLine size={24} />
          </div>
          <div>
            <h1 className="kube-card__title">ثبت بارنامه و ورود کالا به انبار</h1>
            <p className="kube-card__meta">
              هر قلم فیزیکی با شماره بارنامه و دو شناسه یکتا (کد رهگیری و شماره سریال) در انبار ثبت و به موجودی افزوده می‌شود.
            </p>
          </div>
        </div>
        <Badge tone="success">
          <span className="mono-ltr">INBOUND</span>
          <span>ورود کالا</span>
        </Badge>
      </section>

      {formState === 'success' && lastResult ? (
        <InboundReceiptCard
          message={lastResult.message}
          receipt={lastResult.receipt}
          product={selectedProduct}
          onRegisterNextItem={handleRegisterNextItem}
          onStartNewWaybill={handleStartNewWaybill}
        />
      ) : (
        <form
          className="kube-card kube-inbound-form"
          onSubmit={(e) => void handleSubmit(e)}
          noValidate
        >
          {formState === 'corrupt' && errorMessage && (
            <ApiAlert tone="error" message={errorMessage} />
          )}

          <ProductPicker
            selectedProduct={selectedProduct}
            onSelect={handleSelectProduct}
            onClearSelection={handleClearProduct}
            disabled={isLocked}
            error={fieldErrors.product}
            reloadVersion={productsReloadVersion}
          />

          <div className="kube-inbound-divider" />

          <div className="kube-form-grid">
            <InputField
              id="inbound-waybill-number"
              label="شماره بارنامه *"
              type="text"
              placeholder="WB-1405-001"
              isMono
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              value={waybillNumber}
              disabled={isLocked}
              error={fieldErrors.waybill_number}
              helperText="فقط حروف انگلیسی، عدد یا خط تیره (چپ‌به‌راست)"
              onChange={(e) => {
                setWaybillNumber(e.target.value);
                clearFieldError('waybill_number');
              }}
            />

            <InputField
              id="inbound-supplier-name"
              label="تامین‌کننده / فرستنده (اختیاری)"
              type="text"
              placeholder="مثلاً: گروه صنعتی انتخاب"
              value={supplierName}
              disabled={isLocked}
              onChange={(e) => setSupplierName(e.target.value)}
            />
          </div>

          <div className="kube-form-grid">
            <InputField
              ref={trackingInputRef}
              id="inbound-tracking-code"
              label="کد رهگیری *"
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
              id="inbound-serial-number"
              label="شماره سریال *"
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

          <div className="kube-inbound-actions">
            <Button
              type="button"
              variant="secondary"
              disabled={isLocked}
              onClick={handleScanClick}
              className="kube-inbound-actions__scan"
            >
              <Camera size={20} aria-hidden="true" />
              <span className="kube-desktop-only">اسکن بارنامه با دوربین</span>
              <span className="kube-mobile-only">اسکن بارنامه</span>
            </Button>

            <Button
              type="submit"
              variant="success"
              isLoading={isLocked}
              loadingText="در حال ثبت..."
              className="kube-inbound-actions__submit"
            >
              <CheckCircle2 size={20} aria-hidden="true" />
              <span>ثبت ورود کالا</span>
            </Button>
          </div>
        </form>
      )}

      {isScannerOpen && (
        <OcrScanModal
          isOpen={isScannerOpen}
          documentType="INBOUND"
          onClose={() => setIsScannerOpen(false)}
          onApply={handleApplyOcrResult}
        />
      )}
    </div>
  );
}
