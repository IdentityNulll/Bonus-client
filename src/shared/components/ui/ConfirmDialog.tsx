import { useCallback, useRef, useState, type ReactNode } from 'react';
import { AlertTriangle } from 'lucide-react';
import { Modal } from './Modal';
import { Button } from './Button';

export interface ConfirmOptions {
  title: string;
  description?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'danger' | 'primary';
}

interface State extends ConfirmOptions {
  open: boolean;
}

/**
 * Themed replacement for window.confirm().
 *
 *   const { confirm, dialog } = useConfirm();
 *   if (!(await confirm({ title: '…' }))) return;
 *   …
 *   return <>{dialog}</>;
 */
export function useConfirm() {
  const [state, setState] = useState<State>({ open: false, title: '' });
  // Kept in a ref, not in state: resolving a promise inside a setState updater
  // would fire twice under StrictMode's double-invoked updaters.
  const resolveRef = useRef<((value: boolean) => void) | null>(null);

  const confirm = useCallback(
    (options: ConfirmOptions) =>
      new Promise<boolean>((resolve) => {
        resolveRef.current = resolve;
        setState({ ...options, open: true });
      }),
    [],
  );

  const close = useCallback((result: boolean) => {
    resolveRef.current?.(result);
    resolveRef.current = null;
    setState((prev) => ({ ...prev, open: false }));
  }, []);

  const dialog = (
    <Modal
      open={state.open}
      onClose={() => close(false)}
      title={state.title}
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={() => close(false)}>
            {state.cancelLabel ?? 'Bekor qilish'}
          </Button>
          <Button variant={state.tone === 'danger' ? 'danger' : 'primary'} onClick={() => close(true)}>
            {state.confirmLabel ?? 'Tasdiqlash'}
          </Button>
        </>
      }
    >
      <div className="flex gap-3">
        <span
          className={`grid size-10 shrink-0 place-items-center rounded-xl ${
            state.tone === 'danger'
              ? 'bg-rose-500/12 text-rose-700 dark:text-rose-400'
              : 'bg-brand-500/12 text-brand-600 dark:text-brand-300'
          }`}
        >
          <AlertTriangle className="size-5" />
        </span>
        <p className="pt-1 text-sm text-ink-600 dark:text-ink-300">{state.description}</p>
      </div>
    </Modal>
  );

  return { confirm, dialog };
}
