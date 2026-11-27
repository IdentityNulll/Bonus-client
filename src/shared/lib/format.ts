import { format, formatDistanceToNowStrict, isValid, parseISO } from 'date-fns';
import { uz } from 'date-fns/locale';

const nf = new Intl.NumberFormat('ru-RU');

export function money(value: number | null | undefined, currency = "so'm"): string {
  if (value == null || Number.isNaN(value)) return `0 ${currency}`;
  return `${nf.format(Math.round(value))} ${currency}`;
}

/** Drops a trailing ".0": 5.0 -> "5", 2.5 -> "2.5" */
const trim = (n: number, digits: number) => String(Number(n.toFixed(digits)));

export function compactMoney(value: number): string {
  const abs = Math.abs(value);
  if (abs >= 1_000_000_000) return `${trim(value / 1_000_000_000, 1)} mlrd`;
  if (abs >= 1_000_000) return `${trim(value / 1_000_000, abs >= 10_000_000 ? 0 : 1)} mln`;
  if (abs >= 1_000) return `${Math.round(value / 1_000)} ming`;
  return nf.format(value);
}

export function num(value: number | null | undefined): string {
  return nf.format(value ?? 0);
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
