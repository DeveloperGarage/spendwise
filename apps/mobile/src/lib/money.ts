/**
 * Keep digits and at most one decimal point, with at most two digits after it.
 * Rupee signs, spaces, and grouping commas are dropped.
 */
export function sanitizeRupeeInput(text: string): string {
  let out = '';
  let sawDot = false;
  let decimals = 0;
  for (const c of text) {
    if (c >= '0' && c <= '9') {
      if (sawDot) {
        if (decimals >= 2) continue;
        decimals += 1;
      }
      out += c;
      continue;
    }
    if (c === '.' && !sawDot) {
      sawDot = true;
      out += '.';
    }
  }
  return out;
}

/** Integer paise for a typed rupee draft. A trailing dot counts as whole rupees. */
export function rupeeDraftToPaise(text: string): number {
  const clean = sanitizeRupeeInput(text);
  const body = clean.endsWith('.') ? clean.slice(0, -1) : clean;
  if (!body) return 0;
  const dot = body.indexOf('.');
  const whole = dot === -1 ? body : body.slice(0, dot);
  const frac = dot === -1 ? '' : body.slice(dot + 1);
  const rupees = whole ? Number(whole) : 0;
  const paise = frac.length === 0 ? 0 : Number(frac.padEnd(2, '0'));
  if (!Number.isFinite(rupees) || !Number.isFinite(paise)) return 0;
  return rupees * 100 + paise;
}

/** Bare rupee text for a smaller field. 1050 paise is "10.50". Zero is empty. */
export function paiseToRupeeDraft(paise: number): string {
  const abs = Math.abs(Math.trunc(paise));
  if (abs === 0) return '';
  const rupees = Math.trunc(abs / 100);
  const rest = abs % 100;
  if (rest === 0) return String(rupees);
  return `${rupees}.${String(rest).padStart(2, '0')}`;
}

/**
 * Amount field text. Keeps a trailing dot and an unfinished decimal so typing
 * "10.5" is not rewritten to "10.50" before the next digit.
 */
export function formatRupeeDraft(text: string): string {
  const clean = sanitizeRupeeInput(text);
  if (!clean) return '₹ 0';
  const dot = clean.indexOf('.');
  const wholeRaw = dot === -1 ? clean : clean.slice(0, dot);
  const frac = dot === -1 ? null : clean.slice(dot + 1);
  const grouped = groupIndian(Number(wholeRaw || '0'));
  if (frac === null) return `₹ ${grouped}`;
  return `₹ ${grouped}.${frac}`;
}

/** Prefill an amount field from stored paise. */
export function formatPaiseAsRupeeInput(paise: number): string {
  return formatRupeeDraft(paiseToRupeeDraft(paise));
}

/** Groups digits using the Indian numbering system (e.g. 1234567 -> "12,34,567"). */
export function groupIndian(value: number): string {
  const digits = Math.abs(Math.trunc(value)).toString();
  if (digits.length <= 3) return digits;
  const last3 = digits.slice(-3);
  const rest = digits.slice(0, -3);
  return `${rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',')},${last3}`;
}

/**
 * Formats integer paise from the API (e.g. 156000 → "₹ 1,560.00").
 * Money is paise everywhere except the text a person types; see docs/api.md.
 */
export function formatPaise(paise: number): string {
  const abs = Math.abs(paise);
  const rupees = Math.trunc(abs / 100);
  const rest = abs % 100;
  const amount = `${groupIndian(rupees)}.${String(rest).padStart(2, '0')}`;
  return `₹${amount}`;
}

export const signedFormatPaise = (paise: number): string => {
  const sign = paise < 0 ? '-' : '';
  const amount = formatPaise(paise);
  return `${sign} ${amount}`;
}

/** Parse free-form text into a non-negative whole number, ignoring non-digits. */
export const parseWholeNumber = (text: string): number =>
  Number(text.replace(/[^0-9]/g, '')) || 0;