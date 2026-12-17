// First, before anything else renders: Chrome fires `beforeinstallprompt`
// once and early, and an event nobody was listening for is gone for good.
import { startInstallWatch } from './lib/pwaInstall';
import { registerSW } from 'virtual:pwa-register';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import App from './App';
import { AuthProvider } from '@shared/store/auth';
import './index.css';

startInstallWatch();

// Keeps an open app on the current build. With registerType 'autoUpdate' this
// reloads the page as soon as the new service worker takes over, so a customer
// never sits on a stale bundle — which matters most for the bonus balance and
// the warranty rules, where showing yesterday's version is actively wrong.
registerSW({ immediate: true });

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, refetchOnWindowFocus: false, staleTime: 15_000 },
  },
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      {/* Customer site: a staff token is refused even if one is present. */}
      <AuthProvider expect="client" loginPath="/auth/client/login">
        <App />
        <Toaster position="top-center" richColors toastOptions={{ className: 'rounded-xl!' }} />
      </AuthProvider>
    </QueryClientProvider>
  </StrictMode>,
);
