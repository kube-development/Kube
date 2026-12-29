export type DocumentScanType = 'INBOUND' | 'OUTBOUND';

export interface OcrRawResult {
  rawText: string;
  confidence: number;
}

export interface IOcrEngine {
  extractText(imageBlob: Blob): Promise<OcrRawResult>;
  terminate(): Promise<void>;
}

export interface ParsedDocumentResult {
  documentNumber: string;
  trackingCode: string;
  serialNumber: string;
  rawText: string;
  confidence: number;
}

export interface IDocumentParser {
  parse(rawText: string, confidence?: number): ParsedDocumentResult;
}

export type OcrProgressHandler = (status: string, progress: number) => void;
