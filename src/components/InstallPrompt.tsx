import { useState } from 'react';
import { X, Smartphone } from 'lucide-react';
import { InstallButton } from './InstallButton';
import { useInstallState } from '@/lib/pwaInstall';

/**
 * The invitation on the home tab: a dismissible card explaining *why* to
 * install, with the actual button inside it.
 *
 * Dismissing it only hides this card — the install button in the header stays,
 * so a customer who waves this away on Monday can still install on Friday
 * without having to clear site data.
 */

const DISMISSED_KEY = 'bonus.install.dismissed';

function wasDismissed(): boolean {
  try {
    return localStorage.getItem(DISMISSED_KEY) === '1';
  } catch {
    // Private mode can throw on access; treat it as "not dismissed".
    return false;
  }
}

export function InstallPrompt() {
  const state = useInstallState();
  const [dismissed, setDismissed] = useState(wasDismissed);

  if (dismissed || state === 'installed' || state === 'unavailable') return null;

  function dismiss() {
    setDismissed(true);
    try {
      localStorage.setItem(DISMISSED_KEY, '1');
    } catch {
      // Nothing to do — it simply reappears next visit.
    }
  }

  return (
    <div className="card relative overflow-hidden p-4">
      <button
        type="button"
        onClick={dismiss}
        aria-label="Yopish"
        className="absolute right-2 top-2 rounded-lg p-1.5 text-ink-400 transition hover:bg-ink-100 hover:text-ink-700 dark:hover:bg-white/10 dark:hover:text-white"
      >
        <X className="size-4" />
      </button>

      <div className="flex items-start gap-3 pr-6">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-500/12 text-brand-600 dark:text-brand-300">
          <Smartphone className="size-5" />
        </span>
        <div className="min-w-0">
          <h3 className="text-[15px] font-semibold tracking-[-0.01em]">
            Ilovani telefoningizga o&rsquo;rnating
          </h3>
          <p className="mt-0.5 text-xs text-ink-500 dark:text-ink-400">
            Bonuslaringizni bir bosishda oching &mdash; brauzerni har safar ochmasdan.
          </p>
        </div>
      </div>

      <div className="mt-3">
        <InstallButton variant="full" />
      </div>
    </div>
  );
}
