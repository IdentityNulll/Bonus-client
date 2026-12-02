import { useEffect, useState } from 'react';
import { Share, Plus, X, Download, Smartphone } from 'lucide-react';
import { Button } from '@shared/components/ui/Button';

/**
 * Invites the customer to install the app to their home screen.
 *
 * The two platforms need opposite treatment. Chrome fires
 * `beforeinstallprompt` and will show a real install dialog, so Android gets a
 * single button. Safari fires nothing and has no API to trigger the flow, so
 * iOS can only be *told* where the Share button is — without that, almost
 * nobody discovers Add to Home Screen and the whole PWA plan quietly fails.
 */

const DISMISSED_KEY = 'bonus.install.dismissed';

/** Chrome's install event, which is not in the DOM typings. */
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

function isStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    // Safari's own flag, which predates the standard media query.
    (window.navigator as { standalone?: boolean }).standalone === true
  );
}

function isIos(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent;
  // iPadOS 13+ reports itself as a Mac, so the touch check is what catches it.
  return /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
}

export function InstallPrompt() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [showIosHelp, setShowIosHelp] = useState(false);
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    // Already installed, or previously dismissed — stay out of the way.
    if (isStandalone()) return;
    let dismissed = false;
    try {
      dismissed = localStorage.getItem(DISMISSED_KEY) === '1';
    } catch {
      // Private mode can throw on access; treat it as "not dismissed".
    }
    if (dismissed) return;

    setHidden(false);

    const onPrompt = (event: Event) => {
      // Chrome shows its own mini-infobar unless this is cancelled, and we want
      // the invitation to appear where it makes sense, not at the top of the page.
      event.preventDefault();
      setDeferred(event as BeforeInstallPromptEvent);
    };
    const onInstalled = () => setHidden(true);

    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  function dismiss() {
    setHidden(true);
    try {
      localStorage.setItem(DISMISSED_KEY, '1');
    } catch {
      // Nothing to do — it just reappears next visit.
    }
  }

  async function install() {
    if (!deferred) return;
    await deferred.prompt();
    const { outcome } = await deferred.userChoice;
    setDeferred(null);
    if (outcome === 'accepted') setHidden(true);
  }

  const ios = isIos();
  // Nothing to offer: not iOS, and Chrome has not said the app is installable.
  if (hidden || (!ios && !deferred)) return null;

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
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-300">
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

      {!ios && deferred && (
        <Button onClick={install} className="mt-3 w-full">
          <Download className="size-4" />
          O&rsquo;rnatish
        </Button>
      )}

      {ios && !showIosHelp && (
        <Button variant="secondary" onClick={() => setShowIosHelp(true)} className="mt-3 w-full">
          Qanday o&rsquo;rnataman?
        </Button>
      )}

      {/* Safari gives no programmatic install, so this is the whole flow. */}
      {ios && showIosHelp && (
        <ol className="mt-3 space-y-2 text-sm text-ink-700 dark:text-ink-200">
          <li className="flex items-center gap-2">
            <Step n={1} />
            <span className="flex flex-wrap items-center gap-1">
              Pastdagi
              <Share className="inline size-4 text-brand-600 dark:text-brand-300" aria-label="Ulashish" />
              tugmasini bosing
            </span>
          </li>
          <li className="flex items-center gap-2">
            <Step n={2} />
            <span className="flex flex-wrap items-center gap-1">
              <Plus className="inline size-4 text-brand-600 dark:text-brand-300" aria-hidden />
              &ldquo;Add to Home Screen&rdquo; ni tanlang
            </span>
          </li>
          <li className="flex items-center gap-2">
            <Step n={3} />
            <span>&ldquo;Add&rdquo; ni bosing &mdash; tayyor</span>
          </li>
        </ol>
      )}
    </div>
  );
}

function Step({ n }: { n: number }) {
  return (
    <span className="grid size-5 shrink-0 place-items-center rounded-full bg-brand-500/12 text-[11px] font-semibold text-brand-700 dark:text-brand-300">
      {n}
    </span>
  );
}
