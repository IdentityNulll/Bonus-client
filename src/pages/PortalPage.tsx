import { useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import {
  ArrowDownLeft,
  ArrowUpRight,
  BadgePercent,
  Copy,
  Gift,
  KeyRound,
  LogOut,
  Moon,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Sun,
  TrendingUp,
  UserRound,
  Users,
} from 'lucide-react';
import { useChangePin, usePortal } from '@/api/hooks';
import { InstallPrompt } from '@/components/InstallPrompt';
import { WarrantyList } from '@/components/WarrantyList';
import { useAuth } from '@shared/store/auth';
import { useTheme } from '@shared/hooks/useTheme';
import { Badge, Card, CardHeader, EmptyState, Skeleton } from '@shared/components/ui/Card';
import { Button } from '@shared/components/ui/Button';
import { Input } from '@shared/components/ui/Field';
import { Modal } from '@shared/components/ui/Modal';
import { errorMessage } from '@shared/lib/api';
import { copyText, LEDGER_LABELS } from '@shared/lib/utils';
import { dateTime, fullName, initials, money, num, phoneDisplay, shortDate } from '@shared/lib/format';

type Tab = 'home' | 'purchases' | 'warranty' | 'bonus' | 'friends';

const TABS: { key: Tab; label: string; icon: typeof Gift; needsWarranty?: boolean }[] = [
  { key: 'home', label: 'Asosiy', icon: Sparkles },
  { key: 'purchases', label: 'Xaridlar', icon: ShoppingBag },
  { key: 'warranty', label: 'Kafolat', icon: ShieldCheck, needsWarranty: true },
  { key: 'bonus', label: 'Bonus', icon: Gift },
  { key: 'friends', label: 'Do‘stlar', icon: Users },
];

export function PortalPage() {
  const { logout } = useAuth();
  const { dark, toggle } = useTheme();
  const { data, isLoading } = usePortal();
  const changePin = useChangePin();

  const [tab, setTab] = useState<Tab>('home');
  const [pinOpen, setPinOpen] = useState(false);
  const [pins, setPins] = useState({ currentPin: '', newPin: '', repeat: '' });

  if (isLoading || !data) {
    return (
      <div className="mx-auto max-w-md space-y-4 p-4">
        <Skeleton className="h-40 rounded-xl2" />
        <Skeleton className="h-24 rounded-xl2" />
        <Skeleton className="h-64 rounded-xl2" />
      </div>
    );
  }

  const { profile, balance, stats, purchases, ledger, friends, rules } = data;
  const currency = rules.currency;
  const tabs = TABS.filter((t) => !t.needsWarranty || rules.warrantyEnabled);

  async function submitPin(e: React.FormEvent) {
    e.preventDefault();
    if (pins.newPin !== pins.repeat) {
      toast.error('Yangi PIN kodlar mos kelmadi');
      return;
    }
    try {
      await changePin.mutateAsync({ currentPin: pins.currentPin, newPin: pins.newPin });
      setPins({ currentPin: '', newPin: '', repeat: '' });
      setPinOpen(false);
      toast.success('PIN kod yangilandi');
    } catch (error) {
      toast.error(errorMessage(error));
    }
  }

  async function shareCode() {
    const text = `${rules.businessName}da mening taklif kodim: ${profile.referralCode}. Shu kod bilan xarid qilsang, ikkimiz ham bonus olamiz!`;
    if (navigator.share) {
      try {
        await navigator.share({ title: rules.businessName, text });
        return;
      } catch {
        /* user dismissed the share sheet */
      }
    }
    const ok = await copyText(text);
    toast[ok ? 'success' : 'error'](ok ? 'Matn nusxalandi' : 'Nusxalab bo‘lmadi');
  }

  return (
    <div className="min-h-dvh pb-24">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-ink-200/70 bg-ink-50/85 backdrop-blur-xl dark:border-white/8 dark:bg-ink-950/80">
        <div className="mx-auto flex max-w-md items-center gap-3 px-4 py-3">
          <span className="grid size-9 place-items-center rounded-xl bg-linear-to-br from-brand-500 to-violet-500 text-white">
            <BadgePercent className="size-5" />
          </span>
          <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate text-sm font-semibold">{rules.businessName}</p>
            <p className="text-[11px] text-ink-500 dark:text-ink-400">bonus ilovasi</p>
          </div>
          <button
            onClick={toggle}
            aria-label="Mavzu"
            className="grid size-9 place-items-center rounded-xl border border-ink-200 text-ink-500 dark:border-white/10 dark:text-ink-300"
          >
            {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
          </button>
          <button
            onClick={logout}
            aria-label="Chiqish"
            className="grid size-9 place-items-center rounded-xl border border-ink-200 text-ink-500 dark:border-white/10 dark:text-ink-300"
          >
            <LogOut className="size-4" />
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-md space-y-4 p-4">
        {/* Balance card — always visible */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-xl2 bg-ink-950 p-5 text-white shadow-lift"
        >
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 15% 10%, oklch(0.55 0.24 262 / 0.6), transparent 55%), radial-gradient(circle at 85% 85%, oklch(0.6 0.2 310 / 0.5), transparent 50%)',
            }}
          />
          <div className="relative">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-white/60">Salom, {profile.firstName}!</p>
                <p className="mt-0.5 text-[11px] text-white/45">Bonus balansingiz</p>
              </div>
              <span className="grid size-10 place-items-center rounded-xl bg-white/12 backdrop-blur">
                <Gift className="size-5" />
              </span>
            </div>
            <p className="tnum mt-3 text-4xl font-semibold tracking-[-0.03em]">{money(balance, currency)}</p>
            <div className="mt-4 flex gap-4 text-[11px] text-white/60">
              <span>Jami olingan: {money(stats.earned, currency)}</span>
              <span>Ishlatilgan: {money(stats.spent, currency)}</span>
            </div>
          </div>
        </motion.div>

        {/* Tabs */}
        <div
          className="grid gap-1 rounded-xl bg-ink-100 p-1 dark:bg-white/6"
          style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}
        >
          {tabs.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`flex flex-col items-center gap-1 rounded-lg px-1.5 py-2 text-[11px] font-medium transition ${
                tab === key
                  ? 'bg-white text-ink-900 shadow-soft dark:bg-ink-800 dark:text-white'
                  : 'text-ink-500 dark:text-ink-400'
              }`}
            >
              <Icon className="size-4" />
              {label}
            </button>
          ))}
        </div>

        {tab === 'home' && (
          <div className="animate-fade-up space-y-4">
            {/* Hides itself once installed, or once dismissed. */}
            <InstallPrompt />
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Xaridlar', value: num(stats.purchaseCount), sub: money(stats.totalSpent, currency), icon: ShoppingBag },
                { label: 'Do‘stlar', value: num(stats.friendCount), sub: `${money(stats.friendEarnings, currency)} bonus`, icon: Users },
              ].map((s) => (
                <Card key={s.label} className="p-4">
                  <s.icon className="size-4 text-brand-500" />
                  <p className="tnum mt-2 text-xl font-semibold">{s.value}</p>
                  <p className="text-xs text-ink-500 dark:text-ink-400">{s.label}</p>
                  <p className="tnum mt-1 text-[11px] text-ink-400">{s.sub}</p>
                </Card>
              ))}
            </div>

            {/* Referral code */}
            {rules.referralEnabled && (
              <Card className="bg-linear-to-br from-violet-500/10 to-brand-500/10">
                <CardHeader
                  title="Do‘stingizni taklif qiling"
                  subtitle={`Do‘stingiz xaridining ${((rules.totalCashbackPct * (100 - rules.referralClientSharePct)) / 100).toFixed(1)}% i sizga bonus bo‘lib qaytadi`}
                  icon={<Share2 className="size-4.5" />}
                />
                <div className="flex items-center gap-2">
                  <p className="tnum flex-1 rounded-xl bg-white/70 py-3 text-center text-2xl font-semibold tracking-[0.25em] dark:bg-white/8">
                    {profile.referralCode}
                  </p>
                  <Button
                    variant="secondary"
                    size="icon"
                    onClick={async () => {
                      const ok = await copyText(profile.referralCode);
                      toast[ok ? 'success' : 'error'](ok ? 'Kod nusxalandi' : 'Nusxalab bo‘lmadi');
                    }}
                  >
                    <Copy className="size-4" />
                  </Button>
                </div>
                <Button className="mt-3 w-full" onClick={shareCode}>
                  <Share2 className="size-4" />
                  Do‘stga yuborish
                </Button>
              </Card>
            )}

            {/* How it works */}
            <Card>
              <CardHeader title="Qanday ishlaydi" icon={<TrendingUp className="size-4.5" />} />
              <ul className="space-y-3 text-sm">
                {[
                  `Har bir xaridingizdan ${rules.totalCashbackPct}% bonus olasiz.`,
                  'Bonusni keyingi xaridlarda to‘lov sifatida ishlatasiz.',
                  rules.referralEnabled
                    ? 'Do‘stingiz sizning kodingiz bilan kelsa — uning har xaridida siz ham bonus olasiz.'
                    : 'Bonus faqat o‘z xaridlaringizdan hisoblanadi.',
                ].map((text, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="grid size-6 shrink-0 place-items-center rounded-full bg-brand-500/12 text-[11px] font-semibold text-brand-600 dark:text-brand-300">
                      {i + 1}
                    </span>
                    <span className="text-ink-600 dark:text-ink-300">{text}</span>
                  </li>
                ))}
              </ul>
            </Card>

            {/* Profile */}
            <Card>
              <CardHeader title="Mening ma’lumotlarim" icon={<UserRound className="size-4.5" />} />
              <dl className="space-y-2.5 text-sm">
                {[
                  ['Ism', fullName(profile)],
                  ['Telefon', phoneDisplay(profile.phone)],
                  ['Mijozlikka qo‘shilgan', shortDate(profile.memberSince)],
                  ...(profile.referredBy ? [['Sizni olib kelgan', fullName(profile.referredBy)]] : []),
                ].map(([k, v]) => (
                  <div key={k} className="flex items-center justify-between gap-3">
                    <dt className="text-ink-500 dark:text-ink-400">{k}</dt>
                    <dd className="truncate font-medium">{v}</dd>
                  </div>
                ))}
              </dl>
              <Button variant="secondary" className="mt-4 w-full" onClick={() => setPinOpen(true)}>
                <KeyRound className="size-4" />
                PIN kodni o‘zgartirish
              </Button>
            </Card>
          </div>
        )}

        {tab === 'purchases' && (
          <Card className="animate-fade-up p-0">
            <CardHeader className="p-5 pb-3" title="Olgan mahsulotlarim" subtitle={`${purchases.length} xarid`} />
            {purchases.length === 0 ? (
              <EmptyState icon={<ShoppingBag className="size-6" />} title="Hali xarid yo‘q" description="Birinchi xaridingizdan keyin shu yerda ko‘rinadi" />
            ) : (
              <ul className="divide-y divide-ink-100 dark:divide-white/5">
                {purchases.map((p) => (
                  <li key={p._id} className="flex items-center gap-3 px-5 py-3.5">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{p.productName}</p>
                      <p className="text-xs text-ink-500 dark:text-ink-400">{shortDate(p.purchasedAt)}</p>
                    </div>
                    <div className="text-right">
                      <p className="tnum text-sm font-semibold">{money(p.amount, currency)}</p>
                      <p className="tnum text-xs text-emerald-700 dark:text-emerald-400">
                        +{money(p.clientCashback, currency)} bonus
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        )}

        {tab === 'warranty' && <WarrantyList allowClaims={rules.allowOnlineClaims} />}

        {tab === 'bonus' && (
          <Card className="animate-fade-up p-0">
            <CardHeader className="p-5 pb-3" title="Bonus tarixi" subtitle="Har bir harakat shu yerda" />
            {ledger.length === 0 ? (
              <EmptyState icon={<Gift className="size-6" />} title="Hali bonus yo‘q" />
            ) : (
              <ul className="divide-y divide-ink-100 dark:divide-white/5">
                {ledger.map((l) => (
                  <li key={l._id} className="flex items-center gap-3 px-5 py-3.5">
                    <span
                      className={`grid size-9 shrink-0 place-items-center rounded-xl ${
                        l.amount > 0
                          ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-400'
                          : 'bg-rose-500/12 text-rose-700 dark:text-rose-400'
                      }`}
                    >
                      {l.amount > 0 ? <ArrowUpRight className="size-4" /> : <ArrowDownLeft className="size-4" />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm">{l.description}</p>
                      <p className="text-xs text-ink-500 dark:text-ink-400">{dateTime(l.createdAt)}</p>
                    </div>
                    <div className="text-right">
                      <p
                        className={`tnum text-sm font-semibold ${
                          l.amount > 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'
                        }`}
                      >
                        {l.amount > 0 ? '+' : '−'}
                        {money(Math.abs(l.amount), currency)}
                      </p>
                      <p className="text-[11px] text-ink-400">{LEDGER_LABELS[l.type] ?? l.type}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        )}

        {tab === 'friends' && (
          <Card className="animate-fade-up p-0">
            <CardHeader
              className="p-5 pb-3"
              title="Mening do‘stlarim"
              subtitle={`${friends.length} kishi · ${money(stats.friendEarnings, currency)} bonus olib keldi`}
            />
            {friends.length === 0 ? (
              <EmptyState
                icon={<Users className="size-6" />}
                title="Hali do‘st qo‘shilmagan"
                description="Taklif kodingizni do‘stlaringizga yuboring va har xaridlaridan bonus oling"
              />
            ) : (
              <ul className="divide-y divide-ink-100 dark:divide-white/5">
                {friends.map((f) => (
                  <li key={f._id} className="flex items-center gap-3 px-5 py-3.5">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-violet-500/15 text-xs font-semibold text-violet-700 dark:text-violet-300">
                      {initials(f.firstName, f.lastName)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{fullName(f)}</p>
                      <p className="text-xs text-ink-500 dark:text-ink-400">{shortDate(f.createdAt)} dan</p>
                    </div>
                    <Badge tone="violet">{f.purchaseCount} xarid</Badge>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        )}
      </main>

      <Modal
        open={pinOpen}
        onClose={() => setPinOpen(false)}
        title="PIN kodni o‘zgartirish"
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setPinOpen(false)}>
              Bekor qilish
            </Button>
            <Button form="pin-form" type="submit" loading={changePin.isPending}>
              Saqlash
            </Button>
          </>
        }
      >
        <form id="pin-form" onSubmit={submitPin} className="space-y-3.5">
          {(
            [
              ['currentPin', 'Hozirgi PIN'],
              ['newPin', 'Yangi PIN (4 raqam)'],
              ['repeat', 'Yangi PIN takror'],
            ] as const
          ).map(([key, label]) => (
            <Input
              key={key}
              label={label}
              inputMode="numeric"
              required
              maxLength={6}
              value={pins[key]}
              onChange={(e) => setPins({ ...pins, [key]: e.target.value.replace(/\D/g, '') })}
              className="tnum tracking-[0.3em]"
            />
          ))}
        </form>
      </Modal>
    </div>
  );
}
