import { format, formatDistanceToNowStrict, isValid, parseISO } from 'date-fns';
import { uz } from 'date-fns/locale';

/**
 * Money formatting for a business that deals in millions and billions of so'm.
 *
 *   money(14_500_000)        -> "14 500 000 so'm"   exact: tables, slips, receipts
 *   compactMoney(1_240_000_000) -> "1,24 mlrd"      scannable: KPI cards, chart axes
 *
 * Grouping uses a non-breaking space so an amount never wraps mid-number, and
 * the decimal separator is a comma, as written in Uzbek and Russian.
 */
const nf = new Intl.NumberFormat('ru-RU');

export function money(value: number | null | undefined, currency = "so'm"): string {
  if (value == null || Number.isNaN(value)) return `0 ${currency}`;
  return `${nf.format(Math.round(value))} ${currency}`;
}

/** Digits only, grouped — for table cells that already have a currency header. */
export function amount(value: number | null | undefined): string {
  if (value == null || Number.isNaN(value)) return '0';
  return nf.format(Math.round(value));
}

const UNITS = [
  { limit: 1e12, suffix: 'trln', divisor: 1e12 },
  { limit: 1e9, suffix: 'mlrd', divisor: 1e9 },
  { limit: 1e6, suffix: 'mln', divisor: 1e6 },
  { limit: 1e3, suffix: 'ming', divisor: 1e3 },
] as const;

/** Keeps roughly three significant digits: 1,24 mlrd / 12,4 mlrd / 124 mlrd. */
function decimalsFor(scaled: number): number {
  const abs = Math.abs(scaled);
  if (abs >= 100) return 0;
  if (abs >= 10) return 1;
  return 2;
}

function trimDecimals(value: number, digits: number): string {
  const fixed = value.toFixed(digits);
  // Drop a trailing ",00" / ",0" so round numbers stay short.
  const cleaned = digits > 0 ? fixed.replace(/\.?0+$/, '') : fixed;
  return cleaned.replace('.', ',');
}

/**
 * Short form for scanning. No currency suffix — pass one where it is not
 * already implied by the label.
 */
export function compactMoney(value: number | null | undefined): string {
  if (value == null || Number.isNaN(value)) return '0';
  const abs = Math.abs(value);
  if (abs < 1000) return nf.format(Math.round(value));

  for (const unit of UNITS) {
    // Slightly under the limit so a value that rounds up to 1000 of the smaller
    // unit (999 999 999) is shown as "1 mlrd" rather than "1000 mln".
    if (abs >= unit.limit * 0.9995) {
      const scaled = value / unit.divisor;
      // "ming" reads better without decimals once it is a whole thousand.
      const digits = unit.suffix === 'ming' ? (Math.abs(scaled) >= 100 ? 0 : 1) : decimalsFor(scaled);
      return `${trimDecimals(scaled, digits)} ${unit.suffix}`;
    }
  }
  return nf.format(Math.round(value));
}

/** Compact plus the currency, for KPI cards: "1,24 mlrd so'm". */
export function compactMoneyWithCurrency(
  value: number | null | undefined,
  currency = "so'm",
): string {
  return `${compactMoney(value)} ${currency}`;
}

/** Signed compact value, for deltas and settlement positions. */
export function signedCompactMoney(value: number | null | undefined): string {
  const n = value ?? 0;
  if (n === 0) return '0';
  return `${n > 0 ? '+' : '−'}${compactMoney(Math.abs(n))}`;
}

export function num(value: number | null | undefined): string {
  return nf.format(value ?? 0);
}

/* ------------------------- amount entry helpers -------------------------- */

/** Strips everything but digits — what we keep as the real value. */
export function digitsOnly(input: string): string {
  return input.replace(/\D/g, '');
}

/** Groups a digit string for display while typing: "14500000" -> "14 500 000". */
export function groupDigits(input: string): string {
  const digits = digitsOnly(input).replace(/^0+(?=\d)/, '');
  if (!digits) return '';
  return nf.format(Number(digits));
}

/** Reads a typed, grouped amount back as a number. Empty input gives null. */
export function parseAmount(input: string): number | null {
  const digits = digitsOnly(input).replace(/^0+(?=\d)/, '');
  if (!digits) return null;
  const value = Number(digits);
  return Number.isFinite(value) ? value : null;
}

function toDate(value: string | Date | null | undefined): Date | null {
  if (!value) return null;
  const date = typeof value === 'string' ? parseISO(value) : value;
  return isValid(date) ? date : null;
}

export function shortDate(value: string | Date | null | undefined): string {
  const date = toDate(value);
  return date ? format(date, 'd MMM yyyy', { locale: uz }) : '—';
}

export function dateTime(value: string | Date | null | undefined): string {
  const date = toDate(value);
  return date ? format(date, 'd MMM yyyy, HH:mm', { locale: uz }) : '—';
}

export function timeAgo(value: string | Date | null | undefined): string {
  const date = toDate(value);
  return date ? `${formatDistanceToNowStrict(date, { locale: uz })} oldin` : '—';
}

export function inputDate(value: Date = new Date()): string {
  return format(value, 'yyyy-MM-dd');
}

export function phoneDisplay(phone: string | null | undefined): string {
  if (!phone) return '—';
  const m = /^\+998(\d{2})(\d{3})(\d{2})(\d{2})$/.exec(phone);
  return m ? `+998 ${m[1]} ${m[2]} ${m[3]} ${m[4]}` : phone;
}

export function initials(first?: string | null, last?: string | null): string {
  return `${first?.[0] ?? ''}${last?.[0] ?? ''}`.toUpperCase() || '?';
}

export function fullName(person?: { firstName?: string; lastName?: string } | null): string {
  if (!person) return '—';
  return [person.firstName, person.lastName].filter(Boolean).join(' ') || '—';
}
