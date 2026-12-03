import { useEffect, useRef, useState } from 'react';

/**
 * Animates a number up to its target.
 *
 * Used on the balance, which is the first thing a customer looks at — watching
 * it climb reads as "this is your money" far better than a figure that is just
 * suddenly there.
 *
 * Driven by requestAnimationFrame rather than a timer so it stays in step with
 * the display and stops when the tab is hidden. Anyone who has asked their
 * device to reduce motion gets the final value immediately.
 */
export function useCountUp(target: number, duration = 900): number {
  const [value, setValue] = useState(() => (prefersReducedMotion() ? target : 0));
  const frame = useRef<number | null>(null);
  const from = useRef(0);

  useEffect(() => {
    if (prefersReducedMotion()) {
      setValue(target);
      return;
    }

    // Count from wherever we are, so a refresh that nudges the balance
    // animates the difference rather than restarting from zero.
    const start = performance.now();
    const begin = from.current;
    const delta = target - begin;

    if (delta === 0) return;

    const tick = (now: number) => {
      const t = Math.min((now - begin === 0 ? now - start : now - start) / duration, 1);
      // easeOutExpo: fast at first, settling gently on the real figure.
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      const next = Math.round(begin + delta * eased);
      setValue(next);
      from.current = next;
      if (t < 1) frame.current = requestAnimationFrame(tick);
    };

    frame.current = requestAnimationFrame(tick);
    return () => {
      if (frame.current !== null) cancelAnimationFrame(frame.current);
    };
  }, [target, duration]);

  return value;
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
