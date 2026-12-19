import assert from 'node:assert/strict';
import test from 'node:test';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { Window } from 'happy-dom';

test('the site stays inert through the session check and becomes usable after success or failure', async () => {
  const browser = new Window({ url: 'http://localhost:3010/' });
  Object.assign(globalThis, { window: browser, document: browser.document, IS_REACT_ACT_ENVIRONMENT: true });
  Object.defineProperty(globalThis, 'navigator', { value: browser.navigator, configurable: true });
  for (const name of ['HTMLElement', 'Element', 'Node'] as const) Object.assign(globalThis, { [name]: browser[name] });
  const originalFetch = globalThis.fetch;
  const pending: Array<{ resolve: (response: Response) => void; reject: (error: Error) => void }> = [];
  globalThis.fetch = (async () => new Promise<Response>((resolve, reject) => pending.push({ resolve, reject }))) as typeof fetch;
  const { AuthProvider, useAuth } = await import('./AuthContext');
  function Probe() {
    const auth = useAuth();
    return React.createElement('button', { type: 'button', onClick: () => void auth.refresh() }, 'Refresh session');
  }
  const container = document.createElement('div');
  document.body.append(container);
  const root = createRoot(container);
  let shortcutCalls = 0;
  const shortcut = () => { shortcutCalls += 1; };
  window.addEventListener('keydown', shortcut);

  try {
    await act(async () => root.render(React.createElement(AuthProvider, null, React.createElement(Probe))));
    const content = container.querySelector<HTMLElement>('[aria-busy]');
    assert.ok(content);
    assert.equal(content.getAttribute('aria-busy'), 'true');
    assert.equal(content.hasAttribute('inert'), true);
    assert.match(container.querySelector('.auth-check-backdrop')?.textContent ?? '', /Checking school sign-in/);
    assert.equal(document.body.style.overflow, 'hidden');
    window.dispatchEvent(new browser.KeyboardEvent('keydown', { key: 'k' }) as unknown as Event);
    assert.equal(shortcutCalls, 0);

    await act(async () => pending.shift()?.resolve(Response.json({ configured: true, authenticated: false, broker: false, canEdit: false })));
    assert.equal(content.hasAttribute('inert'), false);
    assert.equal(content.getAttribute('aria-busy'), 'false');
    assert.equal(container.querySelector('.auth-check-backdrop'), null);
    assert.equal(document.body.style.overflow, '');
    window.dispatchEvent(new browser.KeyboardEvent('keydown', { key: 'k' }) as unknown as Event);
    assert.equal(shortcutCalls, 1);

    await act(async () => container.querySelector('button')?.click());
    assert.equal(content.hasAttribute('inert'), true);
    await act(async () => pending.shift()?.reject(new Error('Session service unavailable')));
    assert.equal(content.hasAttribute('inert'), false);
    assert.equal(container.querySelector('.auth-check-backdrop'), null);
    assert.match(container.textContent ?? '', /School sign-in could not be checked/);

    let destination = '';
    Object.defineProperty(browser.location, 'assign', { configurable: true, value: (url: string) => { destination = url; } });
    await act(async () => container.querySelector('button')?.click());
    await act(async () => pending.shift()?.resolve(Response.json({ configured: true, authenticated: false, broker: true, canEdit: false })));
    assert.match(destination, /^\/api\/auth\/start\?silent=1&returnTo=/);
    assert.equal(content.hasAttribute('inert'), true);
    assert.match(container.querySelector('.auth-check-backdrop')?.textContent ?? '', /Connecting your school account/);
  } finally {
    await act(async () => root.unmount());
    window.removeEventListener('keydown', shortcut);
    container.remove();
    globalThis.fetch = originalFetch;
    await browser.happyDOM.cancelAsync();
  }
});
