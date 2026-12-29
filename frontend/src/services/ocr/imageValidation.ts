export const MAX_OCR_IMAGE_BYTES = 5 * 1024 * 1024; // 5MB

export const ALLOWED_OCR_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;

const ALLOWED_EXTENSIONS = /\.(jpe?g|png|webp)$/i;

export type ImageValidationResult =
  | { ok: true }
  | { ok: false; error: string };

export function validateOcrImageFile(file: {
  name: string;
  size: number;
  type: string;
}): ImageValidationResult {
  const mime = file.type.trim().toLowerCase();
  const hasAllowedMime = (ALLOWED_OCR_MIME_TYPES as readonly string[]).includes(mime);
  const hasAllowedExtension = ALLOWED_EXTENSIONS.test(file.name.trim());

  if (!hasAllowedMime && !(mime === '' && hasAllowedExtension)) {
    return {
      ok: false,
      error: 'فرمت تصویر مجاز نیست. لطفاً فقط فایل JPG، PNG یا WEBP انتخاب کنید.',
    };
  }

  if (file.size <= 0) {
    return {
      ok: false,
      error: 'فایل تصویر انتخاب‌شده خالی است.',
    };
  }

  if (file.size > MAX_OCR_IMAGE_BYTES) {
    return {
      ok: false,
      error: 'حجم تصویر نباید بیشتر از 5MB باشد.',
    };
  }

  return { ok: true };
}
