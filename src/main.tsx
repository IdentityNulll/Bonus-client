import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import App from './App';
import { AuthProvider } from '@shared/store/auth';
import './index.css';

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
