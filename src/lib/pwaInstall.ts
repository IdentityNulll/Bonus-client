import { useSyncExternalStore } from 'react';

/**
 * PWA install, captured before React exists.
 *
 * Chrome fires `beforeinstallprompt` once, as soon as it decides the app is
 * installable — which in practice is moments after load, before the customer
 * has logged in and long before any component that wants an install button has
 * mounted. A listener registered inside a component misses the event outright,
 * the saved event is never there, and the install button silently never
 * appears. So the listener is registered at module load (see main.tsx) and the
 * event is parked here for whoever asks for it later.
 *
 * The event may only be prompted once. After it is used we drop it and fall
 * back to telling the customer where the browser's own menu item is, rather
 * than leaving a button that would do nothing.
 */

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export type InstallState =
  /** Already running from the home screen — nothing to offer. */
  | 'installed'
  /** Chrome handed us a real install prompt we can fire. */
  | 'ready'
  /** No programmatic install, but we know the manual steps for this browser. */
  | 'manual'
  /** Desktop browser with no install path worth advertising. */
  | 'unavailable';

let deferred: BeforeInstallPromptEvent | null = null;
let installed = false;
let promptUsed = false;

const listeners = new Set<() => void>();
function emit() {
  for (const listener of listeners) listener();
}

export function isStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    // Safari's own flag, which predates the standard media query.
    (window.navigator as { standalone?: boolean }).standalone === true
  );
}

export function isIos(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent;
  // iPadOS 13+ reports itself as a Mac, so the touch check is what catches it.
  return /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
}

/** True for browsers whose menu has an "Install app" / "Add to Home screen" item. */
function hasManualInstall(): boolean {
  if (isIos()) return true;
  if (typeof navigator === 'undefined') return false;
  // Android browsers all offer it; desktop is left alone so we don't advertise
  // a menu item that may not be there.
  return /Android/.test(navigator.userAgent);
}

/**
 * A plain string, so `useSyncExternalStore` compares snapshots by value and
 * never re-renders in a loop the way a fresh object would.
 */
export function getInstallState(): InstallState {
  if (installed || isStandalone()) return 'installed';
  if (deferred && !promptUsed) return 'ready';
  if (hasManualInstall()) return 'manual';
  return 'unavailable';
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useInstallState(): InstallState {
  return useSyncExternalStore(subscribe, getInstallState, () => 'unavailable' as InstallState);
}

/** Fires the browser's own install dialog. Resolves once the customer answers. */
export async function promptInstall(): Promise<'accepted' | 'dismissed' | 'unavailable'> {
  if (!deferred || promptUsed) return 'unavailable';
  const event = deferred;
  promptUsed = true;
  emit();
  try {
    await event.prompt();
    const { outcome } = await event.userChoice;
    if (outcome === 'accepted') installed = true;
    deferred = null;
    emit();
    return outcome;
  } catch {
    // Already consumed, or the browser refused. Fall back to the manual steps.
    deferred = null;
    emit();
    return 'unavailable';
  }
}

/** Called once, as early as possible, from the app entry point. */
export function startInstallWatch(): void {
  if (typeof window === 'undefined') return;

  window.addEventListener('beforeinstallprompt', (event) => {
    // Without this Chrome shows its own mini-infobar, and the invitation lands
    // wherever Chrome decides rather than where it belongs in the UI.
    event.preventDefault();
    deferred = event as BeforeInstallPromptEvent;
    promptUsed = false;
    emit();
  });

  window.addEventListener('appinstalled', () => {
    installed = true;
    deferred = null;
    emit();
  });

  // Covers the customer launching the installed app from the home screen in a
  // tab that is already open.
  window.matchMedia('(display-mode: standalone)').addEventListener('change', emit);
}
