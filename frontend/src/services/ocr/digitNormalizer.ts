const PERSIAN_DIGIT_START = 0x06f0; // '۰'
const ARABIC_DIGIT_START = 0x0660; // '٠'

export function normalizeDigitsToEnglish(input: string): string {
  let result = '';
  for (let i = 0; i < input.length; i += 1) {
    const code = input.charCodeAt(i);
    if (code >= PERSIAN_DIGIT_START && code <= PERSIAN_DIGIT_START + 9) {
      result += String(code - PERSIAN_DIGIT_START);
    } else if (code >= ARABIC_DIGIT_START && code <= ARABIC_DIGIT_START + 9) {
      result += String(code - ARABIC_DIGIT_START);
    } else {
      result += input[i];
    }
  }
  return result;
}

export function normalizeOcrText(rawText: string): string {
  const withEnglishDigits = normalizeDigitsToEnglish(rawText);
  return withEnglishDigits
    .replace(/\r\n?/g, '\n')
    .replace(/\u064a/g, '\u06cc') // ي -> ی
    .replace(/\u0643/g, '\u06a9') // ك -> ک
    .replace(/\u200c/g, ' ') // نیم‌فاصله برای تطبیق بهتر برچسب‌ها
    .replace(/[\t ]+/g, ' ')
    .split('\n')
    .map((line) => line.trim())
    .join('\n')
    .trim();
}
