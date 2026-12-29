export { normalizeDigitsToEnglish, normalizeOcrText } from './digitNormalizer.ts';
export {
  DocumentParserFactory,
  VoucherParser,
  WaybillParser,
} from './documentParsers.ts';
export {
  ALLOWED_OCR_MIME_TYPES,
  MAX_OCR_IMAGE_BYTES,
  validateOcrImageFile,
} from './imageValidation.ts';
export { TesseractOcrAdapter } from './TesseractOcrAdapter.ts';
export type {
  DocumentScanType,
  IDocumentParser,
  IOcrEngine,
  OcrProgressHandler,
  OcrRawResult,
  ParsedDocumentResult,
} from './ocrTypes.ts';
