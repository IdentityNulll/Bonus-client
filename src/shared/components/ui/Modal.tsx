import { useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { cn } from '../../lib/utils';

const EXIT_MS = 200;

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = 'md',
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  size?: 'sm' | 'md' | 'lg';
}) {
  /**
   * Mount/unmount is driven by our own timer rather than an animation library:
   * if an exit animation never reports completion, a full-screen overlay would
   * stay in the DOM and silently swallow every click on the page.
   */
  const [mounted, setMounted] = useState(false);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (open) {
      setMounted(true);
      // One frame later, so the enter transition actually runs. The timer is a
      // fallback: rAF never fires while the tab is hidden, and the dialog must
      // not stay invisible if it was opened in a background tab.
      const frame = requestAnimationFrame(() => setShown(true));
      const fallback = window.setTimeout(() => setShown(true), 60);
      return () => {
        cancelAnimationFrame(frame);
        window.clearTimeout(fallback);
      };
    }
    setShown(false);
    const timer = window.setTimeout(() => setMounted(false), EXIT_MS);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!mounted) return null;

  const widths = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-3xl' } as const;

  return createPortal(
    <div
      className={cn(
        'fixed inset-0 z-50 flex items-end justify-center p-0 transition-opacity duration-200 sm:items-center sm:p-4',
        // pointer-events-none while hidden: even if the unmount timer is missed,
        // the overlay can never block interaction.
        shown ? 'opacity-100' : 'pointer-events-none opacity-0',
      )}
    >
      <div data-print-hide onClick={onClose} className="absolute inset-0 bg-ink-950/50 backdrop-blur-sm" />
      <div
        role="dialog"
        aria-modal="true"
        className={cn(
          'relative z-10 w-full overflow-hidden rounded-t-3xl bg-white shadow-lift transition-all duration-200 ease-out sm:rounded-xl2',
          'dark:bg-ink-900 dark:ring-1 dark:ring-white/10',
          shown ? 'translate-y-0 scale-100 opacity-100' : 'translate-y-3 scale-[0.98] opacity-0',
          widths[size],
        )}
      >
        <header
          data-print-hide
          className="flex items-start justify-between gap-4 border-b border-ink-200/70 px-5 py-4 dark:border-white/8"
        >
          <div>
            <h3 className="font-semibold">{title}</h3>
            {description && <p className="mt-0.5 text-xs text-ink-500 dark:text-ink-400">{description}</p>}
          </div>
          <button
            onClick={onClose}
            aria-label="Yopish"
            className="-mr-1 grid size-8 shrink-0 place-items-center rounded-lg text-ink-400 transition hover:bg-ink-100 hover:text-ink-700 dark:hover:bg-white/8 dark:hover:text-white"
          >
            <X className="size-4" />
          </button>
        </header>
        <div className="max-h-[70vh] overflow-y-auto px-5 py-4">{children}</div>
        {footer && (
          <footer
            data-print-hide
            className="flex justify-end gap-2 border-t border-ink-200/70 bg-ink-50/60 px-5 py-3.5 dark:border-white/8 dark:bg-white/[0.02]"
          >
            {footer}
          </footer>
        )}
      </div>
    </div>,
    document.body,
  );
}
