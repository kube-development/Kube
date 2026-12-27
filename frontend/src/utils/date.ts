const sqliteUtcPattern = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/;

const dateTimeFormatter = new Intl.DateTimeFormat('fa-IR', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
});

export function formatPersianDateTime(raw?: string | null): string {
  if (!raw || !raw.trim()) return '—';
  const trimmed = raw.trim();
  const normalized = sqliteUtcPattern.test(trimmed)
    ? `${trimmed.replace(' ', 'T')}Z`
    : trimmed;
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return trimmed;
  return dateTimeFormatter.format(date);
}
