import { forwardRef, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '../../lib/utils';

interface WrapProps {
  label?: ReactNode;
  hint?: ReactNode;
  error?: string;
  className?: string;
  children: ReactNode;
}

export function FieldWrap({ label, hint, error, className, children }: WrapProps) {
  return (
    <label className={cn('block', className)}>
      {label && <span className="label">{label}</span>}
      {children}
      {error ? (
        <span className="mt-1.5 block text-xs text-rose-600 dark:text-rose-400">{error}</span>
      ) : hint ? (
        <span className="mt-1.5 block text-xs text-ink-500 dark:text-ink-400">{hint}</span>
      ) : null}
    </label>
  );
}

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: ReactNode;
  hint?: ReactNode;
  error?: string;
  wrapClassName?: string;
  /** Icon rendered inside the field, on the left. */
  leading?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, hint, error, className, wrapClassName, leading, ...props },
  ref,
) {
  return (
    <FieldWrap label={label} hint={hint} error={error} className={wrapClassName}>
      <span className="relative block">
        {leading && (
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-ink-400">
            {leading}
          </span>
        )}
        <input
          ref={ref}
          className={cn('field', leading && 'pl-11', error && 'field-error', className)}
          {...props}
        />
      </span>
    </FieldWrap>
  );
});

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: ReactNode;
  hint?: ReactNode;
  error?: string;
  wrapClassName?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, hint, error, className, wrapClassName, children, ...props },
  ref,
) {
  return (
    <FieldWrap label={label} hint={hint} error={error} className={wrapClassName}>
      <span className="relative block">
        <select
          ref={ref}
          className={cn('field cursor-pointer appearance-none pr-10', error && 'field-error', className)}
          {...props}
        >
          {children}
        </select>
        {/* The native arrow is removed by appearance-none; this replaces it. */}
        <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-400" />
      </span>
    </FieldWrap>
  );
});

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: ReactNode;
  hint?: ReactNode;
  error?: string;
  wrapClassName?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, hint, error, className, wrapClassName, ...props },
  ref,
) {
  return (
    <FieldWrap label={label} hint={hint} error={error} className={wrapClassName}>
      <textarea ref={ref} rows={3} className={cn('field resize-y', error && 'field-error', className)} {...props} />
    </FieldWrap>
  );
});

export function Switch({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: ReactNode;
  description?: ReactNode;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-4 rounded-xl border border-ink-200 bg-white px-4 py-3 text-left transition hover:border-ink-300 dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-white/20"
    >
      <span>
        <span className="block text-sm font-medium">{label}</span>
        {description && <span className="mt-0.5 block text-xs text-ink-500 dark:text-ink-400">{description}</span>}
      </span>
      <span
        className={cn(
          'relative h-6 w-11 shrink-0 rounded-full transition-colors',
          checked ? 'bg-brand-600' : 'bg-ink-300 dark:bg-white/15',
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 size-5 rounded-full bg-white shadow transition-all',
            checked ? 'left-5.5' : 'left-0.5',
          )}
        />
      </span>
    </button>
  );
}
