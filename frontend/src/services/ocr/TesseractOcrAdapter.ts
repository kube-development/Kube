import type { Worker } from 'tesseract.js';
import { normalizeOcrText } from './digitNormalizer.ts';
import type { IOcrEngine, OcrProgressHandler, OcrRawResult } from './ocrTypes.ts';

function translateStatus(status: string): string {
  switch (status) {
    case 'loading tesseract core':
      return 'در حال بارگذاری هسته OCR (WASM)...';
    case 'initializing tesseract':
      return 'در حال آماده‌سازی موتور OCR...';
    case 'loading language traineddata':
      return 'در حال دریافت مدل زبان فارسی و انگلیسی (fas+eng)...';
    case 'initializing api':
      return 'در حال راه‌اندازی پردازشگر تصویر...';
    case 'recognizing text':
      return 'در حال استخراج متن از تصویر...';
    default:
      return 'در حال پردازش تصویر در مرورگر...';
  }
}

/**
 * Adapter + DIP: tesseract.js را درون Web Worker ایزوله اجرا می‌کند
 * و هیچ تصویری به سرور ارسال نمی‌شود.
 */
export class TesseractOcrAdapter implements IOcrEngine {
  private workerPromise: Promise<Worker> | null = null;
  private onProgress: OcrProgressHandler | undefined;

  constructor(onProgress?: OcrProgressHandler) {
    this.onProgress = onProgress;
  }

  setProgressHandler(onProgress?: OcrProgressHandler): void {
    this.onProgress = onProgress;
  }

  private async getWorker(): Promise<Worker> {
    if (!this.workerPromise) {
      this.workerPromise = (async () => {
        const { createWorker } = await import('tesseract.js');
        // OEM = 1 (LSTM_ONLY) بدون وابستگی به enum زمان اجرا
        return createWorker('fas+eng', 1, {
          logger: (message) => {
            if (!this.onProgress) return;
            const percent = Math.max(0, Math.min(100, Math.round(message.progress * 100)));
            this.onProgress(translateStatus(message.status), percent);
          },
        });
      })();
    }

    try {
      return await this.workerPromise;
    } catch (err) {
      this.workerPromise = null;
      throw err;
    }
  }

  async extractText(imageBlob: Blob): Promise<OcrRawResult> {
    this.onProgress?.('در حال آماده‌سازی موتور OCR...', 0);
    const worker = await this.getWorker();
    const result = await worker.recognize(imageBlob);

    const rawText = normalizeOcrText(result.data.text || '');
    const confidence = Number.isFinite(result.data.confidence)
      ? Math.max(0, Math.min(100, Math.round(result.data.confidence)))
      : 0;

    return { rawText, confidence };
  }

  async terminate(): Promise<void> {
    if (!this.workerPromise) return;
    const pending = this.workerPromise;
    this.workerPromise = null;
    try {
      const worker = await pending;
      await worker.terminate();
    } catch {
      // اگر worker از قبل ناموفق یا بسته شده باشد خطایی پرتاب نمی‌کنیم
    }
  }
}
