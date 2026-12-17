import { useState } from 'react';
import { toast } from 'sonner';
import { Download, Share, Plus, MoreVertical, Check } from 'lucide-react';
import { Button } from '@shared/components/ui/Button';
import { Modal } from '@shared/components/ui/Modal';
import { useInstallState, promptInstall, isIos } from '@/lib/pwaInstall';

/**
 * The always-available way to install the app.
 *
 * Chrome can be asked to show its real install dialog, so there it is one tap.
 * Safari exposes no install API at all, so iOS can only be *shown* where the
 * Share button is — and the same fallback covers Chrome once its one-shot
 * prompt has been used, because the browser's menu item still works.
 *
 * Rendering nothing when the app is already installed keeps the header honest:
 * the button is only there when pressing it can achieve something.
 */
export function InstallButton({ variant = 'icon' }: { variant?: 'icon' | 'full' }) {
  const state = useInstallState();
  const [helpOpen, setHelpOpen] = useState(false);

  if (state === 'installed' || state === 'unavailable') return null;

  async function handleClick() {
    if (state === 'ready') {
      const outcome = await promptInstall();
      if (outcome === 'accepted') {
        toast.success('Ilova o‘rnatildi', {
          description: 'Endi uni telefoningiz ekranidan ochishingiz mumkin.',
        });
        return;
      }
      // Chrome's dialog was declined, or the event had already been spent.
      // Either way, nagging with instructions here would be rude.
      if (outcome === 'unavailable') setHelpOpen(true);
      return;
    }
    setHelpOpen(true);
  }

  const ios = isIos();

  return (
    <>
      {variant === 'icon' ? (
        <button
          onClick={handleClick}
          aria-label="Ilovani o‘rnatish"
          title="Ilovani o‘rnatish"
          className="grid size-9 shrink-0 place-items-center rounded-xl pill-brand shadow-glow transition active:scale-95"
        >
          <Download className="size-4" />
        </button>
      ) : (
        <Button onClick={handleClick} className="w-full">
          <Download className="size-4" />
          Ilovani o&rsquo;rnatish
        </Button>
      )}

      <Modal
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        title="Ilovani o‘rnatish"
        description={
          ios
            ? 'Safari’da bir necha bosqich — keyin ilova telefoningiz ekranida turadi.'
            : 'Brauzer menyusi orqali ilovani ekraningizga qo‘shing.'
        }
        footer={
          <Button variant="secondary" onClick={() => setHelpOpen(false)} className="w-full">
            Tushunarli
          </Button>
        }
      >
        <ol className="space-y-3 text-sm text-ink-700 dark:text-ink-200">
          {ios ? (
            <>
              <li className="flex items-center gap-2.5">
                <Step n={1} />
                <span className="flex flex-wrap items-center gap-1.5">
                  Pastdagi
                  <Share className="inline size-4 text-brand-600 dark:text-brand-300" aria-label="Ulashish" />
                  tugmasini bosing
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Step n={2} />
                <span className="flex flex-wrap items-center gap-1.5">
                  <Plus className="inline size-4 text-brand-600 dark:text-brand-300" aria-hidden />
                  &ldquo;Add to Home Screen&rdquo; ni tanlang
                </span>
              </li>
            </>
          ) : (
            <>
              <li className="flex items-center gap-2.5">
                <Step n={1} />
                <span className="flex flex-wrap items-center gap-1.5">
                  Yuqoridagi
                  <MoreVertical className="inline size-4 text-brand-600 dark:text-brand-300" aria-label="Menyu" />
                  menyusini oching
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Step n={2} />
                <span>&ldquo;Ilovani o‘rnatish&rdquo; / &ldquo;Install app&rdquo; ni tanlang</span>
              </li>
            </>
          )}
          <li className="flex items-center gap-2.5">
            <Step n={3} />
            <span className="flex flex-wrap items-center gap-1.5">
              <Check className="inline size-4 text-brand-600 dark:text-brand-300" aria-hidden />
              Tasdiqlang &mdash; tayyor
            </span>
          </li>
        </ol>
      </Modal>
    </>
  );
}

function Step({ n }: { n: number }) {
  return (
    <span className="grid size-6 shrink-0 place-items-center rounded-full bg-brand-500/15 text-[11px] font-semibold text-brand-700 dark:text-brand-300">
      {n}
    </span>
  );
}
