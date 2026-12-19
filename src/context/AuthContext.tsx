import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { claimAutoSsoAttempt, clearLocalSignOut, localSignOutActive, markLocalSignOut } from './autoSso';
import { AuthCheckOverlay } from '../components/AuthCheckOverlay';

type AuthState = { status: 'loading' | 'ready' | 'error'; configured: boolean; authenticated: boolean; canEdit: boolean; broker: boolean; role: 'editor' | 'member' | null; user: { name?: string; email?: string } | null };
type AuthContextValue = AuthState & { signIn: (returnTo?: string) => void; signOut: () => Promise<boolean>; useAnotherAccount: (returnTo?: string) => void; refresh: () => Promise<void> };
const initial: AuthState = { status: 'loading', configured: false, authenticated: false, canEdit: false, broker: false, role: null, user: null };
const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>(initial);
  const [redirectPhase, setRedirectPhase] = useState<'silent' | 'sign-in' | 'switch-account' | null>(null);
  const [redirectError, setRedirectError] = useState(false);
  const redirecting = useRef(false);
  const redirectTimer = useRef<number | null>(null);
  const redirectWatchdog = useRef<number | null>(null);
  const lastManualRedirect = useRef<{ returnTo: string; phase: 'sign-in' | 'switch-account' } | null>(null);
  const refreshVersion = useRef(0);
  const refresh = useCallback(async () => {
    const version = ++refreshVersion.current;
    setState(current => ({ ...current, status: 'loading' }));
    setRedirectPhase(null);
    try {
      const response = await fetch('/api/auth/session', { credentials: 'same-origin', cache: 'no-store', signal: AbortSignal.timeout(8_000) });
      if (!response.ok) throw new Error('Authentication service unavailable');
      const result = await response.json();
      if (version !== refreshVersion.current) return;
      if (result.authenticated === true) { try { clearLocalSignOut(window.localStorage); } catch { /* Memory fallback remains available. */ } }
      setState({ status: 'ready', configured: result.configured === true, authenticated: result.authenticated === true, canEdit: result.canEdit === true, broker: result.broker === true, role: result.role === 'editor' ? 'editor' : result.authenticated ? 'member' : null, user: result.user ?? null });
    } catch { if (version === refreshVersion.current) setState({ ...initial, status: 'error' }); }
  }, []);
  useEffect(() => { void refresh(); }, [refresh]);
  useLayoutEffect(() => {
    if (redirecting.current) return;
    if (state.status !== 'ready' || !state.configured || !state.broker || window.location.pathname.startsWith('/admin')) return;
    const current = new URL(window.location.href);
    if (current.searchParams.has('auth')) return;
    const force = current.searchParams.get('sso') === '1';
    if (state.authenticated && !force) return;
    if (!force) { try { if (localSignOutActive(window.localStorage)) return; } catch { return; } }
    try { if (!claimAutoSsoAttempt(window.sessionStorage, force)) return; } catch { return; }
    if (force) {
      current.searchParams.delete('sso');
      window.history.replaceState(window.history.state, '', current.pathname + current.search + current.hash);
    }
    const returnTo = current.pathname + current.search + current.hash;
    redirecting.current = true;
    setRedirectPhase('silent');
    try { window.location.assign(`/api/auth/start?silent=1&returnTo=${encodeURIComponent(returnTo)}`); }
    catch { redirecting.current = false; setRedirectPhase(null); setRedirectError(true); }
  }, [state.status, state.configured, state.broker, state.authenticated]);
  useEffect(() => () => {
    if (redirectTimer.current !== null) window.clearTimeout(redirectTimer.current);
    if (redirectWatchdog.current !== null) window.clearTimeout(redirectWatchdog.current);
  }, []);
  const blocked = state.status === 'loading' || redirectPhase !== null;
  useLayoutEffect(() => {
    if (!blocked) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previous; };
  }, [blocked]);
  useLayoutEffect(() => {
    if (!blocked) return;
    const stopSiteShortcuts = (event: KeyboardEvent) => event.stopImmediatePropagation();
    window.addEventListener('keydown', stopSiteShortcuts, true);
    window.addEventListener('keyup', stopSiteShortcuts, true);
    return () => {
      window.removeEventListener('keydown', stopSiteShortcuts, true);
      window.removeEventListener('keyup', stopSiteShortcuts, true);
    };
  }, [blocked]);
  const startManualSignIn = useCallback((returnTo: string, phase: 'sign-in' | 'switch-account') => {
    if (redirecting.current) return;
    redirecting.current = true;
    lastManualRedirect.current = { returnTo, phase };
    try { clearLocalSignOut(window.localStorage); } catch { /* Continue with explicit sign-in. */ }
    // Commit the interstitial before navigation. A same-event assign can prevent React from ever painting it.
    flushSync(() => { setRedirectError(false); setRedirectPhase(phase); });
    const destination = `/api/auth/start?${phase === 'switch-account' ? 'chooseAccount=1&' : ''}returnTo=${encodeURIComponent(returnTo)}`;
    const fail = () => { redirecting.current = false; setRedirectPhase(null); setRedirectError(true); };
    redirectTimer.current = window.setTimeout(() => {
      redirectTimer.current = null;
      try {
        window.location.assign(destination);
        // If navigation was blocked or stalled, restore a usable page with a retry action.
        redirectWatchdog.current = window.setTimeout(fail, 15_000);
      } catch { fail(); }
    }, 90);
  }, []);
  const signIn = useCallback((returnTo = window.location.pathname + window.location.search) => startManualSignIn(returnTo, 'sign-in'), [startManualSignIn]);
  const useAnotherAccount = useCallback((returnTo = window.location.pathname + window.location.search) => startManualSignIn(returnTo, 'switch-account'), [startManualSignIn]);
  const signOut = useCallback(async () => { try { const response = await fetch('/api/auth/logout', { method: 'POST', headers: { Origin: window.location.origin }, credentials: 'same-origin' }); if (!response.ok) return false; try { markLocalSignOut(window.localStorage); } catch { /* Memory fallback prevents immediate sign-in. */ } await refresh(); return true; } catch { return false; } }, [refresh]);
  return <AuthContext.Provider value={{ ...state, signIn, signOut, useAnotherAccount, refresh }}>
    <div inert={blocked} aria-busy={blocked} className={blocked ? 'pointer-events-none select-none' : undefined}>{children}</div>
    {blocked && <AuthCheckOverlay phase={redirectPhase ?? 'session'} />}
    {redirectError && <div className="fixed inset-x-4 bottom-4 z-[1001] mx-auto flex max-w-md items-center gap-3 rounded-xl border border-amber-300 bg-[#0b1e3b] p-4 text-sm text-white shadow-2xl" role="alert"><span className="flex-1">School sign-in did not open. Please try again.</span><button type="button" onClick={() => { const last = lastManualRedirect.current; if (last) startManualSignIn(last.returnTo, last.phase); else signIn(); }} className="min-h-11 rounded-lg bg-sky-600 px-3 font-semibold hover:bg-sky-500">Retry</button><button type="button" onClick={() => setRedirectError(false)} className="min-h-11 px-2 font-semibold">Dismiss</button></div>}
    <span className="sr-only" role="status" aria-live="polite">{!blocked && state.status === 'ready' ? 'School sign-in check complete.' : !blocked && state.status === 'error' ? 'School sign-in could not be checked. Public pages are available.' : ''}</span>
  </AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('AuthProvider is missing');
  return value;
}
