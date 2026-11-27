import { useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { BadgePercent, Gift, KeyRound, Phone, Sparkles, Users } from 'lucide-react';
import { useAuth } from '@shared/store/auth';
import { Button } from '@shared/components/ui/Button';
import { Input } from '@shared/components/ui/Field';
import { errorMessage } from '@shared/lib/api';
import { useTheme } from '@shared/hooks/useTheme';

export function LoginPage() {
  const { login } = useAuth();
  const { dark, toggle } = useTheme();
  const [busy, setBusy] = useState(false);
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const user = await login({ phone: phone.trim(), pin: pin.trim() });
      toast.success(`Salom, ${user.name}!`);
    } catch (error) {
      toast.error(errorMessage(error, 'Kirish amalga oshmadi'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center p-5">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-sm"
      >
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="grid size-10 place-items-center rounded-xl bg-linear-to-br from-brand-500 to-violet-500 text-white shadow-soft">
              <BadgePercent className="size-5" />
            </span>
            <div className="leading-tight">
              <p className="font-semibold">Bonus</p>
              <p className="text-[11px] text-ink-500 dark:text-ink-400">mijoz ilovasi</p>
            </div>
          </div>
          <button
            onClick={toggle}
            className="text-xs text-ink-500 underline-offset-4 hover:underline dark:text-ink-400"
          >
            {dark ? 'Yorug‘' : 'Qorong‘i'}
          </button>
        </div>

        {/* Hero */}
        <div className="relative mb-5 overflow-hidden rounded-xl2 bg-ink-950 p-5 text-white shadow-lift">
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 15% 10%, oklch(0.55 0.24 262 / 0.6), transparent 55%), radial-gradient(circle at 85% 90%, oklch(0.6 0.2 310 / 0.5), transparent 50%)',
            }}
          />
          <div className="relative">
            <Sparkles className="size-5 text-brand-300" />
            <p className="mt-3 text-lg font-semibold leading-snug tracking-[-0.02em]">
              Bonuslaringiz va xaridlaringiz — bir joyda.
            </p>
            <p className="mt-1.5 text-xs text-white/60">
              Telefon raqamingiz va do‘kondan olgan PIN kod bilan kiring.
            </p>
          </div>
        </div>

        <form onSubmit={submit} className="card space-y-4 p-5">
          <Input
            label="Telefon raqam"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            required
            placeholder="90 123 45 67"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            leading={<Phone className="size-4" />}
            hint="Do‘konda ro‘yxatdan o‘tgan raqamingiz"
          />
          <Input
            label="PIN kod"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            required
            placeholder="4 raqam"
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
            leading={<KeyRound className="size-4" />}
            className="tnum tracking-[0.3em]"
          />
          <Button type="submit" size="lg" loading={busy} className="w-full">
            <Gift className="size-4" />
            Bonuslarimni ko‘rish
          </Button>
        </form>

        <ul className="mt-5 space-y-2.5 px-1 text-xs text-ink-500 dark:text-ink-400">
          <li className="flex items-start gap-2">
            <KeyRound className="mt-0.5 size-3.5 shrink-0 text-brand-500" />
            PIN kodni eslamadingizmi? Do‘konga murojaat qiling — xodim yangi PIN beradi.
          </li>
          <li className="flex items-start gap-2">
            <Users className="mt-0.5 size-3.5 shrink-0 text-brand-500" />
            Do‘stingizni taklif qilsangiz, uning xaridlaridan ham bonus olasiz.
          </li>
        </ul>
      </motion.div>
    </div>
  );
}
