import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '../../lib/utils';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'success';
type Size = 'sm' | 'md' | 'lg' | 'icon';

const variants: Record<Variant, string> = {
  // Black on yellow, never white: white on #fece0a is about 1.4:1 and
  // effectively unreadable. The press lifts and settles rather than just
  // swapping colour.
  primary:
    'bg-brand-500 text-ink-950 font-semibold shadow-soft hover:bg-brand-400 hover:shadow-glow active:bg-brand-600 active:scale-[0.985] focus-visible:ring-brand-500/50',
  secondary:
    'border border-ink-200 bg-white text-ink-800 hover:bg-ink-50 focus-visible:ring-ink-400/30 dark:border-white/10 dark:bg-white/5 dark:text-ink-100 dark:hover:bg-white/10',
  ghost:
    'text-ink-600 hover:bg-ink-100 hover:text-ink-900 focus-visible:ring-ink-400/30 dark:text-ink-300 dark:hover:bg-white/8 dark:hover:text-white',
  danger: 'bg-rose-600 text-white hover:bg-rose-500 focus-visible:ring-rose-500/40',
  success: 'bg-emerald-600 text-white hover:bg-emerald-500 focus-visible:ring-emerald-500/40',
};

const sizes: Record<Size, string> = {
  sm: 'h-9 px-3 text-[13px] gap-1.5',
  md: 'h-10.5 px-4 text-sm gap-2',
  lg: 'h-12 px-5 text-[15px] gap-2',
  icon: 'size-10 justify-center',
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant = 'primary', size = 'md', loading, disabled, children, ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-xl font-medium transition-all',
        'focus-visible:outline-none focus-visible:ring-4 disabled:pointer-events-none disabled:opacity-55',
        'active:scale-[0.985]',
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    >
      {loading && <Loader2 className="size-4 animate-spin" />}
      {children}
    </button>
  );
});
