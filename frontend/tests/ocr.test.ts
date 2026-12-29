import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  DocumentParserFactory,
  MAX_OCR_IMAGE_BYTES,
  VoucherParser,
  WaybillParser,
  normalizeDigitsToEnglish,
  normalizeOcrText,
  validateOcrImageFile,
} from '../src/services/ocr/index.ts';
import type { IOcrEngine, OcrRawResult } from '../src/services/ocr/index.ts';

describe('digitNormalizer', () => {
  it('converts Persian digits (۰-۹) to English digits (0-9)', () => {
    assert.equal(normalizeDigitsToEnglish('۰۱۲۳۴۵۶۷۸۹'), '0123456789');
    assert.equal(normalizeDigitsToEnglish('WB-۱۴۰۵-۰۰۱'), 'WB-1405-001');
  });

  it('converts Arabic-Indic digits (٠-٩) to English digits (0-9)', () => {
    assert.equal(normalizeDigitsToEnglish('٠١٢٣٤٥٦٧٨٩'), '0123456789');
    assert.equal(normalizeDigitsToEnglish('TRK-SN٨-٢٠٢٦'), 'TRK-SN8-2026');
  });

  it('keeps standard English digits and text unchanged', () => {
    assert.equal(normalizeDigitsToEnglish('SER-WT901-0042'), 'SER-WT901-0042');
  });

  it('normalizes Arabic letters, ZWNJ, CRLF, and extra whitespace', () => {
    const raw = 'شماره\u200cبارنامه:\r\n  WB-۱۴۰۵-۰۲  \t  كليد ي';
    assert.equal(normalizeOcrText(raw), 'شماره بارنامه:\nWB-1405-02 کلید ی');
  });
});

describe('DocumentParserFactory', () => {
  it('returns WaybillParser for INBOUND and VoucherParser for OUTBOUND', () => {
    assert.ok(DocumentParserFactory.createParser('INBOUND') instanceof WaybillParser);
    assert.ok(DocumentParserFactory.createParser('OUTBOUND') instanceof VoucherParser);
  });

  it('throws on unsupported document type', () => {
    assert.throws(
      () => DocumentParserFactory.createParser('INVALID' as 'INBOUND'),
      /نامعتبر/
    );
  });

  it('parses Persian INBOUND waybill with Persian digits', () => {
    const parser = DocumentParserFactory.createParser('INBOUND');
    const result = parser.parse(
      'شماره بارنامه: WB-۱۴۰۵-۰۰۷\nکد رهگیری: TRK-SN8-۰۰۰۱\nشماره سریال: SER-SN8-۰۰۰۱',
      88
    );

    assert.equal(result.documentNumber, 'WB-1405-007');
    assert.equal(result.trackingCode, 'TRK-SN8-0001');
    assert.equal(result.serialNumber, 'SER-SN8-0001');
    assert.equal(result.confidence, 88);
    assert.ok(result.rawText.includes('WB-1405-007'));
  });

  it('parses English INBOUND waybill labels', () => {
    const parser = DocumentParserFactory.createParser('INBOUND');
    const result = parser.parse(
      'Waybill No: WB-2026-09\nTracking Code: TRK-WT901-0042\nSerial Number: SER-WT901-0042',
      91
    );

    assert.equal(result.documentNumber, 'WB-2026-09');
    assert.equal(result.trackingCode, 'TRK-WT901-0042');
    assert.equal(result.serialNumber, 'SER-WT901-0042');
  });

  it('parses OUTBOUND voucher with Arabic digits and multi-line labels', () => {
    const parser = DocumentParserFactory.createParser('OUTBOUND');
    const result = parser.parse(
      'شماره حواله خروج:\nVCH-١٤٠٥-١٢\nکد رهگیری:\nTRK-AKH-٠٠٠٥\nشماره سریال:\nSER-AKH-٠٠٠٥',
      79
    );

    assert.equal(result.documentNumber, 'VCH-1405-12');
    assert.equal(result.trackingCode, 'TRK-AKH-0005');
    assert.equal(result.serialNumber, 'SER-AKH-0005');
  });

  it('extracts standalone WB/VCH/TRK/SER tokens when labels are noisy or absent', () => {
    const inbound = DocumentParserFactory.createParser('INBOUND').parse(
      'انبار لوازم خانگی کیوب\nWB-1405-19\nTRK-990011\nSER-887766',
      60
    );
    assert.equal(inbound.documentNumber, 'WB-1405-19');
    assert.equal(inbound.trackingCode, 'TRK-990011');
    assert.equal(inbound.serialNumber, 'SER-887766');

    const outbound = DocumentParserFactory.createParser('OUTBOUND').parse(
      'حواله\nVCH-1405-33\nTRK-554433\nSER-221100',
      64
    );
    assert.equal(outbound.documentNumber, 'VCH-1405-33');
    assert.equal(outbound.trackingCode, 'TRK-554433');
    assert.equal(outbound.serialNumber, 'SER-221100');
  });

  it('does not cross-grab adjacent labels when a value is empty', () => {
    const result = DocumentParserFactory.createParser('INBOUND').parse(
      'شماره بارنامه:\nکد رهگیری: TRK-1111\nشماره سریال: SER-2222',
      70
    );

    assert.equal(result.documentNumber, '');
    assert.equal(result.trackingCode, 'TRK-1111');
    assert.equal(result.serialNumber, 'SER-2222');
  });

  it('integrates cleanly with an IOcrEngine mock (DIP verification)', async () => {
    const mockEngine: IOcrEngine = {
      async extractText(): Promise<OcrRawResult> {
        return {
          rawText: 'حواله خروج: VCH-۱۴۰۵-۰۴\nTracking: TRK-SN8-۰۰۱۲\nS/N: SER-SN8-۰۰۱۲',
          confidence: 83,
        };
      },
      async terminate(): Promise<void> {
        // no-op
      },
    };

    const raw = await mockEngine.extractText(new Blob(['fake'], { type: 'image/png' }));
    const parsed = DocumentParserFactory.createParser('OUTBOUND').parse(
      raw.rawText,
      raw.confidence
    );

    assert.equal(parsed.documentNumber, 'VCH-1405-04');
    assert.equal(parsed.trackingCode, 'TRK-SN8-0012');
    assert.equal(parsed.serialNumber, 'SER-SN8-0012');
    assert.equal(parsed.confidence, 83);
  });
});

describe('validateOcrImageFile', () => {
  it('accepts JPG, PNG, and WEBP files up to 5MB', () => {
    assert.deepEqual(
      validateOcrImageFile({ name: 'waybill.jpg', size: 1024, type: 'image/jpeg' }),
      { ok: true }
    );
    assert.deepEqual(
      validateOcrImageFile({ name: 'label.png', size: MAX_OCR_IMAGE_BYTES, type: 'image/png' }),
      { ok: true }
    );
    assert.deepEqual(
      validateOcrImageFile({ name: 'doc.webp', size: 2048, type: 'image/webp' }),
      { ok: true }
    );
    assert.deepEqual(
      validateOcrImageFile({ name: 'scan.png', size: 512, type: '' }),
      { ok: true }
    );
  });

  it('rejects unsupported formats, empty files, and files over 5MB', () => {
    const badType = validateOcrImageFile({ name: 'doc.pdf', size: 500, type: 'application/pdf' });
    assert.equal(badType.ok, false);

    const empty = validateOcrImageFile({ name: 'empty.png', size: 0, type: 'image/png' });
    assert.equal(empty.ok, false);

    const tooLarge = validateOcrImageFile({
      name: 'huge.jpg',
      size: MAX_OCR_IMAGE_BYTES + 1,
      type: 'image/jpeg',
    });
    assert.equal(tooLarge.ok, false);
  });
});
