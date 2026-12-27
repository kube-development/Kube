export interface SpecEntry {
  id: string;
  key: string;
  value: string;
}

export type SpecsValidationResult =
  | { ok: true; json: string; entries: SpecEntry[] }
  | { ok: false; error: string };

let nextSpecId = 1;

export function createSpecEntry(key = '', value = ''): SpecEntry {
  const entry: SpecEntry = { id: `spec-${nextSpecId}`, key, value };
  nextSpecId += 1;
  return entry;
}

function formatSpecValue(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  return JSON.stringify(value);
}

export function parseSpecsToRecord(raw?: string | null): Record<string, unknown> {
  if (!raw || !raw.trim()) return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      return {};
    }
    return parsed as Record<string, unknown>;
  } catch {
    return {};
  }
}

export function specsToDisplayList(raw?: string | null): Array<{ key: string; value: string }> {
  const record = parseSpecsToRecord(raw);
  return Object.entries(record)
    .filter(([key]) => key.trim().length > 0)
    .map(([key, value]) => ({
      key: key.trim(),
      value: formatSpecValue(value),
    }));
}

export function specsToEntries(raw?: string | null): SpecEntry[] {
  const pairs = specsToDisplayList(raw);
  return pairs.map((pair) => createSpecEntry(pair.key, pair.value));
}

export function entriesToSpecsJson(entries: SpecEntry[]): string {
  const result: Record<string, string> = {};
  for (const entry of entries) {
    const key = entry.key.trim();
    if (!key) continue;
    result[key] = entry.value.trim();
  }
  return JSON.stringify(result);
}

export function validateRawSpecsJson(raw: string): SpecsValidationResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: true, json: '{}', entries: [] };
  }

  try {
    const parsed: unknown = JSON.parse(trimmed);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      return {
        ok: false,
        error: 'مشخصات فنی باید یک آبجکت JSON معتبر باشد (مثلاً {"capacity": "27ft"}).',
      };
    }

    const record = parsed as Record<string, unknown>;
    const entries = Object.entries(record).map(([key, value]) =>
      createSpecEntry(key, formatSpecValue(value))
    );
    return {
      ok: true,
      json: JSON.stringify(record),
      entries,
    };
  } catch {
    return {
      ok: false,
      error: 'ساختار JSON مشخصات فنی نامعتبر است. کلیدها و مقادیر باید داخل {} و با نقل‌قول دوتایی باشند.',
    };
  }
}

export function isLatinSpecPair(key: string, value: string): boolean {
  const hasPersian = /[\u0600-\u06FF]/;
  return !hasPersian.test(key) && !hasPersian.test(value);
}

export function formatPrettySpecsJson(raw?: string | null): string {
  const record = parseSpecsToRecord(raw);
  if (Object.keys(record).length === 0) return '{}';
  return JSON.stringify(record, null, 2);
}
