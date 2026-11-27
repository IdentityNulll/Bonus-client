import { Loader2 } from 'lucide-react';
import { useAuth } from '@shared/store/auth';
import { LoginPage } from '@/pages/LoginPage';
import { PortalPage } from '@/pages/PortalPage';
import { CheckPage } from '@/pages/CheckPage';

/**
 * The customer site is a single screen behind a login — no router needed,
 * and no admin code is present in this bundle at all.
 */
export default function App() {
  const { user, loading } = useAuth();

  // Public warranty check: reachable with just the printed slip, no login.
  if (window.location.pathname.replace(/\/$/, '') === '/check') return <CheckPage />;

  if (loading) {
    return (
      <div className="grid min-h-dvh place-items-center">
        <Loader2 className="size-6 animate-spin text-brand-500" />
      </div>
    );
  }

  return user ? <PortalPage /> : <LoginPage />;
}
