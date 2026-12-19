import assert from 'node:assert/strict';
import test from 'node:test';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { Window } from 'happy-dom';

test('header account menu identifies the user and provides clear account actions', async () => {
  const browser = new Window({ url: 'http://localhost:3010/' });
  Object.assign(globalThis, { window: browser, document: browser.document, IS_REACT_ACT_ENVIRONMENT: true });
  Object.defineProperty(globalThis, 'navigator', { value: browser.navigator, configurable: true });
  for (const name of ['HTMLElement', 'Element', 'Node'] as const) Object.assign(globalThis, { [name]: browser[name] });
  const { AccountMenu } = await import('./AccountMenu');
  const container = document.createElement('div');
  document.body.append(container);
  const root = createRoot(container);
  let switched = 0;
  let signedOut = 0;

  try {
    await act(async () => root.render(React.createElement(AccountMenu, {
      user: { name: 'Aarti Ravikumar', email: 'aarti@pioneercss.org' },
      canEdit: true,
      onSwitchAccount: () => { switched += 1; },
      onSignOut: async () => { signedOut += 1; return true; }
    })));
    const trigger = container.querySelector<HTMLButtonElement>('button[aria-label^="Account:"]');
    assert.ok(trigger);
    assert.match(trigger.textContent ?? '', /Aarti Ravikumar/);
    await act(async () => trigger.click());
    assert.equal(trigger.getAttribute('aria-expanded'), 'true');
    assert.match(container.textContent ?? '', /aarti@pioneercss\.org/);
    assert.match(container.textContent ?? '', /Site editor access/);
    assert.equal(container.querySelector<HTMLAnchorElement>('a[href="/admin/"]')?.textContent, 'Edit site');

    await act(async () => document.dispatchEvent(new browser.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }) as unknown as Event));
    assert.equal(trigger.getAttribute('aria-expanded'), 'false');
    assert.equal(document.activeElement, trigger);

    await act(async () => trigger.click());
    const switchButton = [...container.querySelectorAll<HTMLButtonElement>('button')].find(button => button.textContent === 'Use another account');
    assert.ok(switchButton);
    await act(async () => switchButton.click());
    assert.equal(switched, 1);

    await act(async () => trigger.click());
    const signOutButton = [...container.querySelectorAll<HTMLButtonElement>('button')].find(button => button.textContent === 'Sign out of Robotics');
    assert.ok(signOutButton);
    await act(async () => signOutButton.click());
    assert.equal(signedOut, 1);

    await act(async () => root.render(React.createElement(AccountMenu, {
      user: { name: 'Aarti Ravikumar', email: 'aarti@pioneercss.org' },
      canEdit: false,
      onSwitchAccount: () => { switched += 1; },
      onSignOut: async () => true
    })));
    if (!container.querySelector('[role="group"]')) await act(async () => trigger.click());
    assert.match(container.querySelector<HTMLAnchorElement>('a[href="/admin/"]')?.textContent ?? '', /Editor access required/);
  } finally {
    await act(async () => root.unmount());
    container.remove();
    await browser.happyDOM.cancelAsync();
  }
});
