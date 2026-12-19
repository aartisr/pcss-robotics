import { useEffect, useMemo, useState } from 'react';
import { Puck, type Data } from '@puckeditor/core';
import { ArrowLeft } from 'lucide-react';
import '@puckeditor/core/puck.css';
import { createPageConfig } from './config';
import { defaultPage, loadPage } from './pageData';
import { PAGE_IDS, PAGE_LABELS, editorHref, editorPageFromSearch, pageHref } from './pageRegistry';
import type { NavSection } from '../types';
import { useAuth } from '../context/AuthContext';
import { claimEditorSsoAttempt, EDITOR_SSO_ATTEMPT_KEY } from './editorSso';
import { localSignOutActive } from '../context/autoSso';

const labels = PAGE_LABELS;

async function editorResponse(response: Response) {
  if (!response.headers.get('content-type')?.includes('application/json')) {
    throw new Error(`Editor API is unavailable (HTTP ${response.status}). Check the /api/editor route in this deployment.`);
  }
  return response.json();
}

export default function Admin() {
  const auth = useAuth();
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [configured, setConfigured] = useState(true);
  const [missingPublishConfig, setMissingPublishConfig] = useState<string[]>([]);
  const [serviceError, setServiceError] = useState('');
  const [redirectingToSignIn, setRedirectingToSignIn] = useState(false);
  const [page, setPage] = useState<NavSection>(() => editorPageFromSearch(window.location.search));
  const [data, setData] = useState<Data>(() => defaultPage(editorPageFromSearch(window.location.search)));
  const [loading, setLoading] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [message, setMessage] = useState('');
  const [signingOut, setSigningOut] = useState(false);
  const config = useMemo(() => createPageConfig(() => {}), []);

  useEffect(() => {
    fetch('/api/editor?session=1', { credentials: 'same-origin' })
      .then(async response => {
        const result = await editorResponse(response);
        if (!response.ok) throw new Error(`Editor API returned HTTP ${response.status}.`);
        setAuthenticated(Boolean(result.authenticated));
        setConfigured(Boolean(result.configured));
        setMissingPublishConfig(Array.isArray(result.missingPublishConfig) ? result.missingPublishConfig : []);
      })
      .catch(error => { setAuthenticated(false); setServiceError(error instanceof Error ? error.message : 'Editor API is unavailable.'); });
  }, []);

  useEffect(() => {
    if (auth.status !== 'ready' || authenticated === null) return;
    if (auth.canEdit) {
      try { window.sessionStorage.removeItem(EDITOR_SSO_ATTEMPT_KEY); } catch { /* Storage may be unavailable. */ }
      return;
    }
    if (auth.authenticated || !auth.configured || !configured || serviceError || redirectingToSignIn) return;
    try { if (localSignOutActive(window.localStorage)) return; } catch { return; }
    try {
      if (!claimEditorSsoAttempt(window.sessionStorage)) return;
    } catch { return; }
    setRedirectingToSignIn(true);
    auth.signIn(editorHref(page));
  }, [auth.status, auth.authenticated, auth.configured, auth.canEdit, auth.signIn, authenticated, configured, serviceError, redirectingToSignIn, page]);

  useEffect(() => {
    if (!authenticated) return;
    let current = true;
    setLoading(true);
    setMessage('');
    loadPage(page).then(next => { if (current) { setData(next); setDirty(false); } }).finally(() => { if (current) setLoading(false); });
    return () => { current = false; };
  }, [page, authenticated]);

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => { if (dirty) { event.preventDefault(); event.returnValue = ''; } };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  async function publish(next: Data) {
    setMessage('Publishing…');
    try {
      const response = await fetch(`/api/editor?page=${page}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin', body: JSON.stringify({ action: 'save', data: next }) });
      const result = await editorResponse(response);
      if (!response.ok) throw new Error(result.error ?? 'Publish failed.');
      setData(next);
      setDirty(false);
      setMessage('Published. Your page is live.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Publish failed.');
      throw error;
    }
  }

  async function signOut() {
    if (signingOut || (dirty && !window.confirm('Sign out of Robotics? Unpublished changes will be lost.'))) return;
    setSigningOut(true);
    setMessage('Signing out…');
    try {
      if (await auth.signOut()) setAuthenticated(false);
      else setMessage('Sign-out failed. Please try again.');
    } catch {
      setMessage('Sign-out failed. Please try again.');
    } finally {
      setSigningOut(false);
    }
  }

  if (authenticated === null || auth.status === 'loading' || redirectingToSignIn) return <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-200" role="status">{redirectingToSignIn ? 'Checking your school sign-in…' : 'Opening editor…'}</div>;
  if (!authenticated) {
    const editorSessionMismatch = auth.canEdit;
    const explanation = editorSessionMismatch
      ? 'Your email is approved, but the editor could not open your session. Please retry.'
      : auth.authenticated
        ? `Signed in as ${auth.user?.email ?? 'your school account'}. This email is not on the site's editor list.`
        : 'Sign in with a school email on the editor list to edit and publish pages.';
    const action = editorSessionMismatch ? 'Retry editor' : auth.authenticated ? 'Use another account' : 'Sign in to edit';
    return <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 text-white"><section className="w-full max-w-md rounded-3xl border border-slate-700 bg-slate-900 p-8 shadow-2xl"><p className="text-sm font-semibold text-sky-300">PCSS II Robotics</p><h1 className="mt-2 text-3xl font-bold">Page editor</h1><p className="mt-3 text-sm leading-relaxed text-slate-300">{explanation}</p><button type="button" onClick={() => editorSessionMismatch ? window.location.reload() : auth.authenticated ? auth.useAnotherAccount(editorHref(page)) : auth.signIn(editorHref(page))} className="mt-6 min-h-12 w-full rounded-xl bg-sky-600 px-4 font-bold hover:bg-sky-500">{action}</button>{message && <p role="alert" className="mt-4 text-sm text-amber-300">{message}</p>}{serviceError && <p role="alert" className="mt-4 text-sm text-amber-300">{serviceError}</p>}{!serviceError && !configured && <p role="alert" className="mt-4 text-sm text-slate-400">OIDC sign-in is not configured for this deployment.</p>}</section></main>;
  }

  return <div className="flex h-dvh min-w-0 flex-col bg-white">
    <header className="grid shrink-0 grid-cols-2 items-center gap-2 border-b border-slate-200 bg-slate-950 px-3 py-3 text-white sm:flex sm:flex-wrap sm:px-4">
      <div className="col-span-2 min-w-0 sm:mr-auto">
        <strong className="text-sm">PCSS II Page editor</strong>
        <p className="text-xs text-slate-300">{page === 'team' ? 'Select Team roster, then open a member by name on the right.' : page === 'robots' ? 'Select any engineering question to edit its text and steps.' : 'Choose a page, edit it, then Publish.'}{dirty ? ' Unpublished changes.' : ''}</p>
      </div>
      <label className="sr-only sm:not-sr-only sm:text-sm" htmlFor="page-choice">Page</label>
      <select id="page-choice" value={page} onChange={event => { const next = event.target.value as NavSection; if (!dirty || window.confirm('Leave this page? Unpublished changes will be lost.')) setPage(next); }} className="col-span-2 min-h-11 min-w-0 w-full rounded-lg border border-slate-500 bg-slate-900 px-3 text-white sm:w-auto">{PAGE_IDS.map(id => <option key={id} value={id}>{labels[id]}</option>)}</select>
      <a href={pageHref(page)} className="flex min-h-11 items-center justify-center gap-2 rounded-lg border border-slate-500 px-3 text-center text-sm font-semibold hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"><ArrowLeft className="size-4" aria-hidden="true" />Exit editor</a>
      <button type="button" disabled={signingOut} onClick={() => { void signOut(); }} className="min-h-11 rounded-lg border border-slate-500 px-3 text-sm hover:bg-slate-800 disabled:cursor-wait disabled:opacity-60">{signingOut ? 'Signing out…' : 'Sign out of Robotics'}</button>
    </header>
    {missingPublishConfig.length > 0 && <p role="alert" className="shrink-0 border-b border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950">Publishing is unavailable: set {missingPublishConfig.join(' and ')} in Vercel Project Settings → Environment Variables, then redeploy. Your edits will not be saved until this is configured.</p>}
    {message && <p role="status" className="shrink-0 border-b border-sky-200 bg-sky-50 px-4 py-2 text-sm text-slate-900">{message}</p>}
    <div className="min-h-0 min-w-0 flex-1">
      {loading ? <div className="p-8 text-slate-700">Loading {labels[page]}…</div> : <Puck key={page} config={config} data={data} ui={((page === 'team' && data.content[1]?.type === 'TeamRoster') || (page === 'robots' && data.content[1]?.type === 'EngineeringTopic')) ? { itemSelector: { index: 1 }, rightSideBarVisible: true } : undefined} height="100%" onChange={() => setDirty(true)} onPublish={publish} />}
    </div>
  </div>;
}
