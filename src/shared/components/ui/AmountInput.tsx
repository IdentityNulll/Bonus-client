import { forwardRef, useId, type ReactNode } from 'react';
import { Coins } from 'lucide-react';
import { cn } from '../../lib/utils';
import { compactMoney, groupDigits, parseAmount } from '../../lib/format';
import { FieldWrap } from './Field';

export interface AmountInputProps {
  label?: ReactNode;
  hint?: ReactNode;
  error?: string;
  wrapClassName?: string;
  className?: string;
  /** The real value. `null` means empty. */
  value: number | null;
  onChange: (value: number | null) => void;
  currency?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  autoFocus?: boolean;
  /** Shows "= 14,5 mln" under the field. On by default — it catches a stray zero. */
  showReadback?: boolean;
  min?: number;
  max?: number;
  name?: string;
}

/**
 * Money entry for amounts in the millions.
 *
 * Digits are grouped while typing ("14 500 000"), because an ungrouped
 * `type="number"` field makes 14500000 and 145000000 look almost identical.
 * The compact readback below the field is the real safeguard: a mis-typed zero
 * shows up immediately as "145 mln" instead of "14,5 mln".
 */
export const AmountInput = forwardRef<HTMLInputElement, AmountInputProps>(function AmountInput(
  {
    label,
    hint,
    error,
    wrapClassName,
    className,
    value,
    onChange,
    currency = "so'm",
    placeholder = '0',
    required,
    disabled,
    autoFocus,
    showReadback = true,
    min,
    max,
    name,
  },
  ref,
) {
  const id = useId();
  const display = value == null ? '' : groupDigits(String(Math.round(value)));
  const outOfRange =
    value != null && ((min != null && value < min) || (max != null && value > max));

  return (
    <FieldWrap
      label={label}
      error={error}
      hint={
        error
          ? undefined
          : showReadback && value != null && value >= 1000
            ? `= ${compactMoney(value)} ${currency}`
            : hint
      }
      className={wrapClassName}
    >
      <span className="relative block">
        <input
          ref={ref}
          id={id}
          name={name}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          required={required}
          disabled={disabled}
          autoFocus={autoFocus}
          value={display}
          placeholder={placeholder}
          aria-invalid={Boolean(error) || outOfRange}
          onChange={(e) => onChange(parseAmount(e.target.value))}
          className={cn(
            'field tnum pr-14 text-right text-[15px] font-medium',
            (error || outOfRange) && 'field-error',
            className,
          )}
        />
        <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-ink-400">
          {currency}
        </span>
      </span>
    </FieldWrap>
  );
});

/** Small inline amount with a unit, for summary rows. */
export function AmountBadge({ value, currency = "so'm" }: { value: number; currency?: string }) {
  return (
    <span className="tnum inline-flex items-center gap-1 text-sm font-medium">
      <Coins className="size-3.5 text-ink-400" />
      {compactMoney(value)} {currency}
    </span>
  );
}
