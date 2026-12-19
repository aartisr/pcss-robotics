import { createContext, useCallback, useContext, useEffect, useState } from 'react';

type AuthState = { status: 'loading' | 'ready' | 'error'; configured: boolean; authenticated: boolean; canEdit: boolean; role: 'editor' | 'member' | null; user: { name?: string; email?: string } | null };
type AuthContextValue = AuthState & { signIn: (returnTo?: string) => void; signOut: () => Promise<boolean>; useAnotherAccount: (returnTo?: string) => void; refresh: () => Promise<void> };
const initial: AuthState = { status: 'loading', configured: false, authenticated: false, canEdit: false, role: null, user: null };
const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>(initial);
  const refresh = useCallback(async () => {
    try {
      const response = await fetch('/api/auth/session', { credentials: 'same-origin', cache: 'no-store' });
      if (!response.ok) throw new Error('Authentication service unavailable');
      const result = await response.json();
      setState({ status: 'ready', configured: result.configured === true, authenticated: result.authenticated === true, canEdit: result.canEdit === true, role: result.role === 'editor' ? 'editor' : result.authenticated ? 'member' : null, user: result.user ?? null });
    } catch { setState({ ...initial, status: 'error' }); }
  }, []);
  useEffect(() => { void refresh(); }, [refresh]);
  const signIn = useCallback((returnTo = window.location.pathname + window.location.search) => { window.location.assign(`/api/auth/start?returnTo=${encodeURIComponent(returnTo)}`); }, []);
  const useAnotherAccount = useCallback((returnTo = window.location.pathname + window.location.search) => { window.location.assign(`/api/auth/start?chooseAccount=1&returnTo=${encodeURIComponent(returnTo)}`); }, []);
  const signOut = useCallback(async () => { try { const response = await fetch('/api/auth/logout', { method: 'POST', headers: { Origin: window.location.origin }, credentials: 'same-origin' }); if (!response.ok) return false; const result = await response.json(); if (result.logoutUrl) { window.location.assign(result.logoutUrl); return true; } await refresh(); return true; } catch { return false; } }, [refresh]);
  return <AuthContext.Provider value={{ ...state, signIn, signOut, useAnotherAccount, refresh }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('AuthProvider is missing');
  return value;
}
