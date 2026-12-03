import type { ReactNode } from 'react';
import { cn } from '../../lib/utils';

export function Card({
  className,
  children,
  as: Tag = 'section',
}: {
  className?: string;
  children: ReactNode;
  as?: 'section' | 'div' | 'article';
}) {
  return <Tag className={cn('card p-5', className)}>{children}</Tag>;
}

export function CardHeader({
  title,
  subtitle,
  icon,
  action,
  className,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <header className={cn('mb-4 flex items-start justify-between gap-3', className)}>
      <div className="flex items-start gap-3">
        {icon && (
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand-500/15 text-brand-700 ring-1 ring-brand-500/25 dark:bg-brand-500/18 dark:text-brand-400">
            {icon}
          </span>
        )}
        <div>
          <h2 className="text-[15px] font-semibold tracking-[-0.01em]">{title}</h2>
          {subtitle && <p className="mt-0.5 text-xs text-ink-500 dark:text-ink-400">{subtitle}</p>}
        </div>
      </div>
      {action}
    </header>
  );
}

export function Badge({
  children,
  tone = 'neutral',
  className,
}: {
  children: ReactNode;
  tone?: 'neutral' | 'brand' | 'success' | 'warn' | 'danger' | 'violet';
  className?: string;
}) {
  const tones = {
    neutral: 'bg-ink-100 text-ink-600 dark:bg-white/8 dark:text-ink-300',
    brand: 'bg-brand-500/12 text-brand-700 dark:text-brand-300',
    success: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300',
    warn: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
    danger: 'bg-rose-500/12 text-rose-700 dark:text-rose-300',
    violet: 'bg-violet-500/12 text-violet-700 dark:text-violet-300',
  } as const;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium whitespace-nowrap',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
      {icon && (
        <span className="grid size-12 place-items-center rounded-2xl bg-ink-100 text-ink-400 dark:bg-white/5">
          {icon}
        </span>
      )}
      <div>
        <p className="font-medium">{title}</p>
        {description && <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('skeleton h-4 w-full', className)} />;
}

export function Avatar({ text, className }: { text: string; className?: string }) {
  // Deterministic hue per person so the same client always gets the same colour.
  const hue = [...text].reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % 360;
  return (
    <span
      className={cn(
        'grid size-9 shrink-0 place-items-center rounded-full text-xs font-semibold text-white',
        className,
      )}
      style={{ background: `linear-gradient(140deg, hsl(${hue} 68% 54%), hsl(${(hue + 40) % 360} 70% 44%))` }}
    >
      {text}
    </span>
  );
}
