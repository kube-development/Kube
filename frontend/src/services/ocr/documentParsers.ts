import { normalizeDigitsToEnglish, normalizeOcrText } from './digitNormalizer.ts';
import type {
  DocumentScanType,
  IDocumentParser,
  ParsedDocumentResult,
} from './ocrTypes.ts';

const CODE_TOKEN_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_/-]{2,}$/;

const KNOWN_LABEL_PATTERN =
  /^(?:شماره\s*بارنامه|بارنامه|شماره\s*حواله(?:\s*خروج)?|حواله(?:\s*خروج)?|کد\s*رهگیری|رهگیری|شماره\s*سریال|سریال|waybill(?:\s*(?:no|number))?|voucher(?:\s*(?:no|number))?|tracking(?:\s*(?:no|code|number))?|serial(?:\s*(?:no|number))?|s\/n)\b/i;

function sanitizeExtractedCode(candidate: string): string {
  const cleaned = normalizeDigitsToEnglish(candidate)
    .trim()
    .replace(/^[:;=\-–—\s]+/, '')
    .replace(/[.,;:،؛)\]}]+$/, '')
    .replace(/\s+/g, '');

  if (!cleaned) return '';
  if (KNOWN_LABEL_PATTERN.test(cleaned)) return '';
  if (!/[A-Za-z0-9]/.test(cleaned)) return '';
  return cleaned;
}

function extractByLabels(
  lines: string[],
  labelRegex: RegExp,
  tokenRegex: RegExp
): string {
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const match = labelRegex.exec(line);
    if (!match) continue;

    const rest = line.slice(match.index + match[0].length).trim();
    if (rest) {
      const firstToken = rest.split(/\s+/)[0] ?? '';
      const candidate = sanitizeExtractedCode(firstToken);
      if (candidate && CODE_TOKEN_PATTERN.test(candidate)) {
        return candidate;
      }
      if (candidate && /[0-9]/.test(candidate)) {
        return candidate;
      }
      continue;
    }

    // اگر مقدار روی خط بعدی قرار گرفته باشد
    const nextLine = lines[i + 1]?.trim() ?? '';
    if (nextLine && !KNOWN_LABEL_PATTERN.test(nextLine)) {
      const nextToken = nextLine.split(/\s+/)[0] ?? '';
      const candidate = sanitizeExtractedCode(nextToken);
      if (candidate && (CODE_TOKEN_PATTERN.test(candidate) || /[0-9]/.test(candidate))) {
        return candidate;
      }
    }
  }

  for (const line of lines) {
    const tokenMatch = tokenRegex.exec(line);
    if (tokenMatch?.[0]) {
      return sanitizeExtractedCode(tokenMatch[0].replace(/\s+/g, '-'));
    }
  }

  return '';
}

function extractTrackingCode(lines: string[]): string {
  return extractByLabels(
    lines,
    /(?<![A-Za-z0-9-])(?:کد\s*رهگیری|رهگیری|tracking\s*(?:code|number|no)?)\s*[:;=\-–—]?/i,
    /\bTRK[-_ ]?[A-Z0-9][A-Z0-9_-]{2,}\b/i
  );
}

function extractSerialNumber(lines: string[]): string {
  return extractByLabels(
    lines,
    /(?<![A-Za-z0-9-])(?:شماره\s*سریال|سریال|serial\s*(?:number|no)?|s\/n|sn(?=\s*[:;=]))\s*[:;=\-–—]?/i,
    /\bSER[-_ ]?[A-Z0-9][A-Z0-9_-]{2,}\b/i
  );
}

export class WaybillParser implements IDocumentParser {
  parse(rawText: string, confidence = 0): ParsedDocumentResult {
    const normalizedText = normalizeOcrText(rawText);
    const lines = normalizedText ? normalizedText.split('\n').filter(Boolean) : [];

    const documentNumber = extractByLabels(
      lines,
      /(?<![A-Za-z0-9-])(?:شماره\s*بارنامه|بارنامه|waybill\s*(?:number|no)?)\s*[:;=\-–—]?/i,
      /\bWB[-_ ]?[A-Z0-9][A-Z0-9_-]{1,}\b/i
    );

    return {
      documentNumber,
      trackingCode: extractTrackingCode(lines),
      serialNumber: extractSerialNumber(lines),
      rawText: normalizedText,
      confidence,
    };
  }
}

export class VoucherParser implements IDocumentParser {
  parse(rawText: string, confidence = 0): ParsedDocumentResult {
    const normalizedText = normalizeOcrText(rawText);
    const lines = normalizedText ? normalizedText.split('\n').filter(Boolean) : [];

    const documentNumber = extractByLabels(
      lines,
      /(?<![A-Za-z0-9-])(?:شماره\s*حواله(?:\s*خروج)?|حواله(?:\s*خروج)?|voucher\s*(?:number|no)?)\s*[:;=\-–—]?/i,
      /\bVCH[-_ ]?[A-Z0-9][A-Z0-9_-]{1,}\b/i
    );

    return {
      documentNumber,
      trackingCode: extractTrackingCode(lines),
      serialNumber: extractSerialNumber(lines),
      rawText: normalizedText,
      confidence,
    };
  }
}

export class DocumentParserFactory {
  static createParser(type: DocumentScanType): IDocumentParser {
    if (type === 'INBOUND') {
      return new WaybillParser();
    }
    if (type === 'OUTBOUND') {
      return new VoucherParser();
    }
    throw new Error(`نوع سند برای پارس OCR نامعتبر است: ${String(type)}`);
  }
}
