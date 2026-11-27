import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const SOURCE_LABELS: Record<string, string> = {
  instagram: 'Instagram / reklama',
  referral: 'Do‘st tavsiyasi',
  walk_in: 'O‘zi kelgan',
  other: 'Boshqa',
};

export const LEDGER_LABELS: Record<string, string> = {
  purchase_cashback: 'Xarid keshbegi',
  referral_cashback: 'Tavsiya bonusi',
  redemption: 'Bonus bilan to‘lov',
  adjustment: 'Qo‘lda tuzatish',
  reversal: 'Bekor qilish',
  signup_bonus: 'Ro‘yxatdan o‘tish bonusi',
};

export const ROLE_LABELS: Record<string, string> = {
  owner: 'Ega',
  admin: 'Administrator',
  manager: 'Filial menejeri',
  staff: 'Kassir',
  client: 'Mijoz',
};

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export const CLAIM_TYPE_LABELS: Record<string, string> = {
  return: 'Qaytarish',
  repair: 'Ta’mirlash',
  replace: 'Almashtirish',
};

export const CLAIM_STATUS_LABELS: Record<string, string> = {
  open: 'Yangi',
  in_progress: 'Ko‘rib chiqilmoqda',
  resolved: 'Hal qilindi',
  rejected: 'Rad etildi',
};

export const WARRANTY_STATUS_LABELS: Record<string, string> = {
  active: 'Amalda',
  claimed: 'Yopilgan',
  void: 'Bekor qilingan',
};

export const SMS_KIND_LABELS: Record<string, string> = {
  warranty: 'Kafolat',
  purchase: 'Xarid',
  bonus: 'Bonus',
  pin: 'PIN',
  claim: 'Murojaat',
  manual: 'Qo‘lda',
};

export const SMS_STATUS_LABELS: Record<string, string> = {
  sent: 'Yuborildi',
  failed: 'Xato',
  skipped: 'O‘tkazib yuborilgan',
};
