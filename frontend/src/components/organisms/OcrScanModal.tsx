import { useCallback, useEffect, useId, useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Loader2,
  RotateCcw,
  ScanText,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import {
  DocumentParserFactory,
  TesseractOcrAdapter,
  normalizeDigitsToEnglish,
  validateOcrImageFile,
} from '../../services/ocr/index.ts';
import type {
  DocumentScanType,
  IOcrEngine,
  ParsedDocumentResult,
} from '../../services/ocr/index.ts';
import { Badge } from '../atoms/Badge';
import { Button } from '../atoms/Button';
import { InputField } from '../atoms/InputField';
import { ApiAlert } from '../molecules/ApiAlert';
import { Modal } from '../molecules/Modal';

export interface OcrReviewPayload {
  documentNumber: string;
  trackingCode: string;
  serialNumber: string;
}

type ScanStep = 'choose' | 'camera' | 'processing' | 'review';

interface OcrScanModalProps {
  isOpen: boolean;
  documentType: DocumentScanType;
  onClose: () => void;
  onApply: (data: OcrReviewPayload) => void;
  engine?: IOcrEngine;
}

const LOW_CONFIDENCE_THRESHOLD = 45;
const HIGH_CONFIDENCE_THRESHOLD = 75;

function mapCameraError(err: unknown): string {
  const errName =
    err && typeof err === 'object' && 'name' in err && typeof err.name === 'string'
      ? err.name
      : '';

  if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError') {
    return 'دسترسی به دوربین رد شد. می‌توانید مجوز دوربین را فعال کنید، فایل تصویر انتخاب کنید یا فوراً اطلاعات را به‌صورت دستی وارد کنید.';
  }
  if (errName === 'NotFoundError' || errName === 'DevicesNotFoundError') {
    return 'دوربینی روی این دستگاه پیدا نشد. می‌توانید فایل تصویر انتخاب کنید یا اطلاعات را به‌صورت دستی وارد کنید.';
  }
  if (errName === 'NotReadableError' || errName === 'TrackStartError') {
    return 'دوربین در حال استفاده توسط برنامه دیگری است یا در دسترس نیست. لطفاً فایل تصویر انتخاب کنید یا دستی وارد کنید.';
  }
  return 'راه‌اندازی دوربین با خطا مواجه شد. می‌توانید فایل تصویر انتخاب کنید یا اطلاعات را به‌صورت دستی وارد کنید.';
}

function getConfidenceTone(confidence: number): 'success' | 'warning' | 'error' {
  if (confidence >= HIGH_CONFIDENCE_THRESHOLD) return 'success';
  if (confidence >= LOW_CONFIDENCE_THRESHOLD) return 'warning';
  return 'error';
}

export function OcrScanModal({
  isOpen,
  documentType,
  onClose,
  onApply,
  engine,
}: OcrScanModalProps) {
  const fileInputId = useId();
  const rawTextId = useId();

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const adapterRef = useRef<TesseractOcrAdapter | null>(null);
  const scanTokenRef = useRef(0);

  const [step, setStep] = useState<ScanStep>('choose');
  const [fallbackError, setFallbackError] = useState('');
  const [isStartingCamera, setIsStartingCamera] = useState(false);

  const [progressStatus, setProgressStatus] = useState('در حال آماده‌سازی موتور OCR...');
  const [progressPercent, setProgressPercent] = useState(0);

  const [documentNumber, setDocumentNumber] = useState('');
  const [trackingCode, setTrackingCode] = useState('');
  const [serialNumber, setSerialNumber] = useState('');
  const [rawText, setRawText] = useState('');
  const [confidence, setConfidence] = useState(0);

  const isInbound = documentType === 'INBOUND';
  const documentLabel = isInbound ? 'شماره بارنامه' : 'شماره حواله خروج';
  const documentPlaceholder = isInbound ? 'WB-1405-001' : 'VCH-1405-001';
  const modalTitle = isInbound
    ? 'اسکن و بازبینی بارنامه ورود (OCR)'
    : 'اسکن و بازبینی حواله خروج (OCR)';

  const stopCameraStream = useCallback(() => {
    const stream = streamRef.current;
    if (!stream) return;
    for (const track of stream.getTracks()) {
      track.stop();
    }
    streamRef.current = null;
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const resetReviewFields = () => {
    setDocumentNumber('');
    setTrackingCode('');
    setSerialNumber('');
    setRawText('');
    setConfidence(0);
  };

  useEffect(() => {
    if (!isOpen) return;
    return () => {
      scanTokenRef.current += 1;
      stopCameraStream();
    };
  }, [isOpen, stopCameraStream]);

  useEffect(() => {
    if (step !== 'camera') return;
    const videoEl = videoRef.current;
    const stream = streamRef.current;
    if (!videoEl || !stream) return;

    videoEl.srcObject = stream;
    void videoEl.play().catch(() => {
      // اگر autoplay متوقف شد، کاربر همچنان می‌تواند از انتخاب فایل یا ورود دستی استفاده کند
    });
  }, [step]);

  useEffect(() => {
    return () => {
      void adapterRef.current?.terminate();
      adapterRef.current = null;
    };
  }, []);

  const handleCloseToManual = () => {
    scanTokenRef.current += 1;
    stopCameraStream();
    onClose();
  };

  const handleBackToChoose = () => {
    scanTokenRef.current += 1;
    stopCameraStream();
    setFallbackError('');
    setProgressPercent(0);
    setStep('choose');
  };

  const runOcrOnBlob = async (imageBlob: Blob) => {
    const currentToken = scanTokenRef.current + 1;
    scanTokenRef.current = currentToken;

    setFallbackError('');
    setProgressStatus('در حال آماده‌سازی موتور OCR...');
    setProgressPercent(0);
    setStep('processing');

    try {
      let activeEngine: IOcrEngine;
      if (engine) {
        activeEngine = engine;
      } else {
        if (!adapterRef.current) {
          adapterRef.current = new TesseractOcrAdapter();
        }
        adapterRef.current.setProgressHandler((status, progress) => {
          if (scanTokenRef.current !== currentToken) return;
          setProgressStatus(status);
          setProgressPercent(progress);
        });
        activeEngine = adapterRef.current;
      }

      const ocrResult = await activeEngine.extractText(imageBlob);
      if (scanTokenRef.current !== currentToken) return;

      const parser = DocumentParserFactory.createParser(documentType);
      const parsed: ParsedDocumentResult = parser.parse(
        ocrResult.rawText,
        ocrResult.confidence
      );

      setDocumentNumber(parsed.documentNumber);
      setTrackingCode(parsed.trackingCode);
      setSerialNumber(parsed.serialNumber);
      setRawText(parsed.rawText);
      setConfidence(parsed.confidence);
      setStep('review');
    } catch {
      if (scanTokenRef.current !== currentToken) return;
      setStep('choose');
      setFallbackError(
        'پردازش تصویر با موتور OCR در مرورگر ناموفق بود. لطفاً تصویر واضح‌تری انتخاب کنید یا اطلاعات را به‌صورت دستی وارد کنید.'
      );
    }
  };

  const handleOpenCamera = async () => {
    if (isStartingCamera) return;
    setFallbackError('');

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      typeof navigator.mediaDevices.getUserMedia !== 'function'
    ) {
      setFallbackError(
        'دسترسی به دوربین در این مرورگر یا آدرس در دسترس نیست (برای دوربین موبایل HTTPS یا localhost لازم است). می‌توانید تصویر انتخاب کنید یا اطلاعات را دستی وارد کنید.'
      );
      return;
    }

    setIsStartingCamera(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
      streamRef.current = stream;
      setStep('camera');
    } catch (err) {
      stopCameraStream();
      setFallbackError(mapCameraError(err));
    } finally {
      setIsStartingCamera(false);
    }
  };

  const handleCaptureFrame = () => {
    const videoEl = videoRef.current;
    if (!videoEl || videoEl.videoWidth === 0 || videoEl.videoHeight === 0) {
      setFallbackError(
        'تصویر دوربین هنوز آماده نیست. لحظه‌ای صبر کنید یا فایل تصویر انتخاب کنید.'
      );
      return;
    }

    const canvas = document.createElement('canvas');
    canvas.width = videoEl.videoWidth;
    canvas.height = videoEl.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      stopCameraStream();
      setStep('choose');
      setFallbackError(
        'ثبت تصویر از دوربین امکان‌پذیر نبود. می‌توانید فایل تصویر انتخاب کنید یا دستی وارد کنید.'
      );
      return;
    }

    ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);
    stopCameraStream();

    canvas.toBlob(
      (blob) => {
        if (!blob) {
          setStep('choose');
          setFallbackError(
            'تبدیل تصویر دوربین ناموفق بود. لطفاً دوباره تلاش کنید یا فایل تصویر انتخاب کنید.'
          );
          return;
        }
        void runOcrOnBlob(blob);
      },
      'image/jpeg',
      0.92
    );
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // پاک کردن مقدار input تا انتخاب دوباره همان فایل هم رویداد onChange را اجرا کند
    event.target.value = '';
    if (!file) return;

    const validation = validateOcrImageFile(file);
    if (!validation.ok) {
      setFallbackError(validation.error);
      return;
    }

    void runOcrOnBlob(file);
  };

  const handleApplyToForm = () => {
    onApply({
      documentNumber: normalizeDigitsToEnglish(documentNumber).trim(),
      trackingCode: normalizeDigitsToEnglish(trackingCode).trim(),
      serialNumber: normalizeDigitsToEnglish(serialNumber).trim(),
    });
    resetReviewFields();
    onClose();
  };

  if (!isOpen) return null;

  const isLowQuality = confidence < LOW_CONFIDENCE_THRESHOLD || !rawText.trim();

  const renderFooter = () => {
    if (step === 'camera') {
      return (
        <div className="kube-modal__actions">
          <Button type="button" variant="secondary" onClick={handleBackToChoose}>
            بازگشت
          </Button>
          <Button type="button" variant="primary" onClick={handleCaptureFrame}>
            <Camera size={18} aria-hidden="true" />
            <span>ثبت تصویر و شروع OCR</span>
          </Button>
        </div>
      );
    }

    if (step === 'processing') {
      return (
        <div className="kube-modal__actions">
          <Button type="button" variant="secondary" onClick={handleCloseToManual}>
            انصراف و ورود دستی
          </Button>
        </div>
      );
    }

    if (step === 'review') {
      return (
        <div className="kube-modal__actions">
          <Button type="button" variant="secondary" onClick={handleBackToChoose}>
            <RotateCcw size={18} aria-hidden="true" />
            <span>اسکن مجدد</span>
          </Button>
          <Button type="button" variant="secondary" onClick={handleCloseToManual}>
            بازگشت به ورود دستی
          </Button>
          <Button
            type="button"
            variant={isInbound ? 'success' : 'warning'}
            onClick={handleApplyToForm}
          >
            <CheckCircle2 size={18} aria-hidden="true" />
            <span>تایید و انتقال به فرم</span>
          </Button>
        </div>
      );
    }

    return (
      <div className="kube-modal__actions">
        <Button type="button" variant="secondary" onClick={handleCloseToManual}>
          بازگشت به ورود دستی
        </Button>
      </div>
    );
  };

  return (
    <Modal
      isOpen={isOpen}
      title={modalTitle}
      onClose={handleCloseToManual}
      size="md"
      footer={renderFooter()}
    >
      <div className="kube-ocr">
        {fallbackError && (
          <ApiAlert
            tone="warning"
            title="امکان اسکن مستقیم نبود"
            message={fallbackError}
            onClose={() => setFallbackError('')}
          />
        )}

        {step === 'choose' && (
          <>
            <div className="kube-ocr__privacy">
              <ShieldCheck size={18} aria-hidden="true" />
              <span>
                پردازش OCR کاملاً داخل مرورگر شما (Web Worker) انجام می‌شود و هیچ تصویری به سرور ارسال نمی‌شود.
              </span>
            </div>

            <div className="kube-ocr__source-grid">
              <Button
                type="button"
                variant={isInbound ? 'success' : 'warning'}
                fullWidth
                isLoading={isStartingCamera}
                loadingText="در حال اتصال به دوربین..."
                onClick={() => void handleOpenCamera()}
              >
                <Camera size={20} aria-hidden="true" />
                <span>باز کردن دوربین</span>
              </Button>

              <Button
                type="button"
                variant="secondary"
                fullWidth
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload size={20} aria-hidden="true" />
                <span>انتخاب فایل تصویر</span>
              </Button>

              <input
                ref={fileInputRef}
                id={fileInputId}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="kube-visually-hidden"
                aria-label="انتخاب فایل تصویر برای اسکن OCR"
                onChange={handleFileChange}
              />
            </div>

            <p className="kube-field__helper kube-ocr__hint">
              فرمت‌های مجاز: JPG، PNG، WEBP · حداکثر حجم: 5MB · برای نتیجه بهتر، تصویر را بدون سایه و روبه‌رو بگیرید.
            </p>
          </>
        )}

        {step === 'camera' && (
          <div className="kube-ocr__camera-wrap">
            <div className="kube-ocr__video-box">
              <video
                ref={videoRef}
                className="kube-ocr__video"
                playsInline
                muted
                autoPlay
                aria-label="پیش‌نمایش زنده دوربین"
              />
              <div className="kube-ocr__frame-guide" aria-hidden="true" />
            </div>
            <p className="kube-field__helper">
              کادر برچسب یا سند را داخل محدوده مشخص‌شده قرار دهید و سپس دکمه ثبت تصویر را بزنید.
            </p>
          </div>
        )}

        {step === 'processing' && (
          <div className="kube-ocr__processing" role="status" aria-live="polite">
            <Loader2 size={32} className="kube-spinner kube-ocr__spinner" aria-hidden="true" />
            <div className="kube-ocr__progress-text">{progressStatus}</div>
            <div
              className="kube-ocr__progress-track"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progressPercent}
            >
              <div
                className="kube-ocr__progress-bar"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <span className="kube-field__helper mono-14">{progressPercent}%</span>
          </div>
        )}

        {step === 'review' && (
          <div className="kube-ocr__review">
            <div className="kube-ocr__review-top">
              <div className="kube-ocr__review-heading">
                <ScanText size={20} aria-hidden="true" />
                <span>بازبینی و ویرایش پیش از انتقال به فرم</span>
              </div>
              <Badge tone={getConfidenceTone(confidence)}>
                <span>اطمینان خوانش:</span>
                <span className="mono-ltr">{confidence}%</span>
              </Badge>
            </div>

            <ApiAlert
              tone={isLowQuality ? 'warning' : 'info'}
              title={isLowQuality ? 'کیفیت خوانش پایین است' : 'کنترل نهایی توسط کاربر'}
              message={
                isLowQuality
                  ? 'ممکن است بخشی از کدها دقیق خوانده نشده باشد. مقادیر را با دقت ویرایش کنید یا به ورود دستی برگردید.'
                  : 'هیچ داده‌ای خودکار به سرور ارسال نمی‌شود. پس از تایید، مقادیر فقط در فرم قرار می‌گیرند تا بازبینی و ثبت نهایی کنید.'
              }
            />

            <div className="kube-form">
              <InputField
                id="ocr-review-doc-number"
                label={documentLabel}
                type="text"
                placeholder={documentPlaceholder}
                isMono
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck={false}
                value={documentNumber}
                onChange={(e) => setDocumentNumber(normalizeDigitsToEnglish(e.target.value))}
              />

              <div className="kube-form-grid">
                <InputField
                  id="ocr-review-tracking"
                  label="کد رهگیری"
                  type="text"
                  placeholder="TRK-SN8-0001"
                  isMono
                  autoCapitalize="off"
                  autoCorrect="off"
                  spellCheck={false}
                  value={trackingCode}
                  onChange={(e) => setTrackingCode(normalizeDigitsToEnglish(e.target.value))}
                />

                <InputField
                  id="ocr-review-serial"
                  label="شماره سریال"
                  type="text"
                  placeholder="SER-SN8-0001"
                  isMono
                  autoCapitalize="off"
                  autoCorrect="off"
                  spellCheck={false}
                  value={serialNumber}
                  onChange={(e) => setSerialNumber(normalizeDigitsToEnglish(e.target.value))}
                />
              </div>

              <div className="kube-field">
                <label htmlFor={rawTextId} className="kube-field__label">
                  متن خام استخراج‌شده (ارقام نرمال‌شده)
                </label>
                <textarea
                  id={rawTextId}
                  rows={4}
                  dir="auto"
                  className="kube-field__input kube-field__textarea"
                  value={rawText}
                  onChange={(e) => setRawText(e.target.value)}
                  placeholder="متنی از تصویر استخراج نشد."
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
