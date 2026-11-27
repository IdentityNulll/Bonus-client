import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api, setUnauthorizedHandler, TOKEN_KEY } from '../lib/api';

export type Role = 'owner' | 'admin' | 'staff' | 'client';
export type AccountKind = 'staff' | 'client';

export interface AuthUser {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  role: Role;
  kind: AccountKind;
}

interface AuthState {
  user: AuthUser | null;
  loading: boolean;
  /** Posts credentials to this site's own login endpoint. */
  login: (credentials: Record<string, string>) => Promise<AuthUser>;
  logout: () => void;
  can: (...roles: Role[]) => boolean;
}

const AuthContext = createContext<AuthState | null>(null);

export class WrongSiteError extends Error {}

/**
 * @param expect which kind of account this site serves. A token for the other
 *   kind is discarded instead of being used — so the customer site can never
 *   hold a staff session, even if a token is pasted into its storage.
 * @param loginPath this site's login endpoint. Supplied by the app rather than
 *   branched on here, so the staff endpoint never ends up in the customer
 *   bundle (and vice versa).
 */
export function AuthProvider({
  expect,
  loginPath,
  children,
}: {
  expect: AccountKind;
  loginPath: string;
  children: ReactNode;
}) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => setUser(null));
  }, []);

  // Restore the session on first load.
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .get<{ user: AuthUser }>('/auth/me')
      .then((res) => {
        if (res.data.user.kind !== expect) {
          localStorage.removeItem(TOKEN_KEY);
          return;
        }
        setUser(res.data.user);
      })
      .catch(() => localStorage.removeItem(TOKEN_KEY))
      .finally(() => setLoading(false));
  }, [expect]);

  const accept = useCallback(
    (token: string, nextUser: AuthUser) => {
      if (nextUser.kind !== expect) {
        throw new WrongSiteError(
          expect === 'client'
            ? 'Bu hisob xodim hisobi. Iltimos, admin panel orqali kiring.'
            : 'Bu hisob mijoz hisobi. Iltimos, mijoz ilovasi orqali kiring.',
        );
      }
      localStorage.setItem(TOKEN_KEY, token);
      setUser(nextUser);
      return nextUser;
    },
    [expect],
  );

  const login = useCallback(
    async (credentials: Record<string, string>) => {
      const res = await api.post<{ token: string; user: AuthUser }>(loginPath, credentials);
      return accept(res.data.token, res.data.user);
    },
    [accept, loginPath],
  );

  const value = useMemo<AuthState>(
    () => ({
      user,
      loading,
      login,
      logout,
      can: (...roles) => Boolean(user && roles.includes(user.role)),
    }),
    [user, loading, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
