import { useState } from 'react';
import { toast } from 'sonner';
import { ArrowLeft, BadgePercent, FileText, Hash, Phone, Search, ShieldCheck } from 'lucide-react';
import { useWarrantyCheck } from '@/api/hooks';
import { Badge, Card } from '@shared/components/ui/Card';
import { Button } from '@shared/components/ui/Button';
import { Input } from '@shared/components/ui/Field';
import type { PublicWarranty } from '@shared/api/types';
import { errorMessage } from '@shared/lib/api';
import { useTheme } from '@shared/hooks/useTheme';
import { shortDate } from '@shared/lib/format';

/**
 * Public warranty check — no login.
 *
 * This is the page the printed slip points to: the customer types the warranty
 * number and their own phone number and sees whether the cover is still valid.
 */
export function CheckPage() {
  const { dark, toggle } = useTheme();
  const check = useWarrantyCheck();
  const [number, setNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [result, setResult] = useState<{ warranty: PublicWarranty; shop: { name: string } } | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    try {
      setResult(await check.mutateAsync({ number: number.trim(), phone: phone.trim() }));
    } catch (error) {
      setResult(null);
      toast.error(errorMessage(error, 'Kafolat topilmadi'));
    }
  }

  const w = result?.warranty;

  return (
    <div className="flex min-h-dvh flex-col items-center p-5">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="grid size-10 place-items-center rounded-xl bg-linear-to-br from-brand-500 to-violet-500 text-white shadow-soft">
              <BadgePercent className="size-5" />
            </span>
            <div className="leading-tight">
              <p className="font-semibold">Kafolat tekshiruvi</p>
              <p className="text-[11px] text-ink-500 dark:text-ink-400">
                {result?.shop.name ?? 'Raqam bo‘yicha qidirish'}
              </p>
            </div>
          </div>
          <button
            onClick={toggle}
            className="text-xs text-ink-500 underline-offset-4 hover:underline dark:text-ink-400"
          >
            {dark ? 'Yorug‘' : 'Qorong‘i'}
          </button>
        </div>

        <form onSubmit={submit} className="card space-y-4 p-5">
          <Input
            label="Kafolat raqami"
            required
            autoFocus
            value={number}
            onChange={(e) => setNumber(e.target.value.toUpperCase())}
            placeholder="WR-2026-000124"
            leading={<Hash className="size-4" />}
            className="tnum tracking-wider"
            hint="Kafolat varaqasining yuqori o‘ng burchagida"
          />
          <Input
            label="Telefon raqamingiz"
            type="tel"
            inputMode="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="90 123 45 67"
            leading={<Phone className="size-4" />}
            hint="Xarid vaqtida ro‘yxatdan o‘tgan raqam"
          />
          <Button type="submit" size="lg" className="w-full" loading={check.isPending}>
            <Search className="size-4" />
            Tekshirish
          </Button>
        </form>

        {w && (
          <Card className="animate-fade-up mt-4 space-y-4">
            <div className="flex items-start gap-3">
              <span
                className={`grid size-10 shrink-0 place-items-center rounded-xl ${
                  w.status === 'active' && !w.isExpired
                    ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-400'
                    : 'bg-amber-500/12 text-amber-600 dark:text-amber-400'
                }`}
              >
                <ShieldCheck className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{w.productName}</p>
                <p className="tnum text-xs tracking-wide text-ink-500 dark:text-ink-400">{w.number}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {w.status === 'void' ? (
                    <Badge tone="danger">Bekor qilingan</Badge>
                  ) : w.status === 'claimed' ? (
                    <Badge tone="neutral">Yopilgan</Badge>
                  ) : w.isExpired ? (
                    <Badge tone="warn">Muddati tugagan</Badge>
                  ) : (
                    <Badge tone="success">Amalda · {w.daysLeft} kun qoldi</Badge>
                  )}
                  {w.returnOpen && <Badge tone="brand">Qaytarish mumkin</Badge>}
                  {w.openClaims > 0 && <Badge tone="warn">Murojaat ko‘rilmoqda</Badge>}
                </div>
              </div>
            </div>

            <dl className="grid grid-cols-2 gap-3 text-sm">
              {[
                ['Mijoz', w.customerName],
                ['Xarid sanasi', shortDate(w.startsAt)],
                ['Muddat', `${w.months} oy`],
                ['Amal qiladi', shortDate(w.expiresAt)],
                ...(w.serialNumber ? [['Seriya raqami', w.serialNumber]] : []),
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-[11px] uppercase tracking-wider text-ink-400">{label}</dt>
                  <dd className="mt-0.5 font-medium">{value}</dd>
                </div>
              ))}
            </dl>

            {w.terms && (
              <details className="rounded-xl bg-ink-100 p-3 dark:bg-white/5">
                <summary className="flex items-center gap-2 text-xs font-medium">
                  <FileText className="size-3.5" />
                  Kafolat shartlari
                </summary>
                <p className="mt-2 text-xs leading-relaxed text-ink-600 dark:text-ink-300">{w.terms}</p>
              </details>
            )}

            <p className="text-xs text-ink-500 dark:text-ink-400">
              Qaytarish yoki ta’mirlash so‘rovi yuborish uchun ilovaga telefon raqamingiz va PIN kod
              bilan kiring.
            </p>
          </Card>
        )}

        <a
          href="/"
          className="mt-5 inline-flex items-center gap-1.5 text-sm text-ink-500 transition hover:text-ink-800 dark:text-ink-400 dark:hover:text-white"
        >
          <ArrowLeft className="size-4" />
          Bonus ilovasiga kirish
        </a>
      </div>
    </div>
  );
}
