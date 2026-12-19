import assert from 'node:assert/strict';
import test from 'node:test';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { Window } from 'happy-dom';

test('compact navigation opens a focused scrollable menu and closes by keyboard or route choice', async () => {
  const browser = new Window({ url: 'http://localhost:3010/' });
  Object.assign(globalThis, { window: browser, document: browser.document, IS_REACT_ACT_ENVIRONMENT: true });
  Object.defineProperty(globalThis, 'navigator', { value: browser.navigator, configurable: true });
  for (const name of ['HTMLElement', 'Element', 'Node'] as const) Object.assign(globalThis, { [name]: browser[name] });
  const { Navigation } = await import('./Navigation');
  const container = document.createElement('div');
  document.body.append(container);
  const root = createRoot(container);
  const destinations: string[] = [];

  try {
    await act(async () => root.render(React.createElement(Navigation, {
      activeSection: 'home', onNavigate: section => destinations.push(section),
      onOpenStudentModal: () => {}, onOpenCommandPalette: () => {},
      isAuthenticated: false, user: null, canEdit: false,
      onSignIn: () => {}, onSwitchAccount: () => {}, onSignOut: async () => true
    })));
    const menuButton = container.querySelector<HTMLButtonElement>('button[aria-label="Open navigation menu"]');
    assert.ok(menuButton);
    await act(async () => menuButton.click());
    const drawer = container.querySelector<HTMLElement>('[role="dialog"]');
    assert.ok(drawer);
    assert.equal(menuButton.getAttribute('aria-expanded'), 'true');
    assert.equal(document.activeElement, drawer.querySelector('a'));
    assert.equal(document.body.style.overflow, 'hidden');

    await act(async () => document.dispatchEvent(new browser.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }) as unknown as Event));
    assert.equal(container.querySelector('[role="dialog"]'), null);
    assert.equal(document.activeElement, menuButton);
    assert.equal(document.body.style.overflow, '');
    assert.equal(container.querySelector('[aria-label="Editor tools"]'), null);

    await act(async () => menuButton.click());
    const home = [...container.querySelectorAll<HTMLButtonElement>('[role="dialog"] button')].find(button => button.textContent?.trim() === 'Home');
    assert.ok(home);
    await act(async () => home.click());
    assert.deepEqual(destinations, ['home']);
    assert.equal(container.querySelector('[role="dialog"]'), null);

    await act(async () => root.render(React.createElement(Navigation, {
      activeSection: 'home', onNavigate: section => destinations.push(section),
      onOpenStudentModal: () => {}, onOpenCommandPalette: () => {},
      isAuthenticated: true, user: { name: 'Aarti Ravikumar', email: 'aarti@pioneercss.org' }, canEdit: true,
      onSignIn: () => {}, onSwitchAccount: () => {}, onSignOut: async () => true
    })));
    const accountButtons = container.querySelectorAll<HTMLButtonElement>('button[aria-label^="Account:"]');
    assert.equal(accountButtons.length, 2);
    assert.match(accountButtons[1].textContent ?? '', /Aarti Ravikumar/);
    assert.match(accountButtons[1].textContent ?? '', /aarti@pioneercss\.org/);
    assert.equal(container.querySelector<HTMLAnchorElement>('[aria-label="Editor tools"] a')?.getAttribute('href'), '/admin/?page=home');
    assert.match(container.querySelector('[aria-label="Editor tools"]')?.textContent ?? '', /Editor access.*Edit this page/);

    await act(async () => root.render(React.createElement(Navigation, {
      activeSection: 'outreach', onNavigate: section => destinations.push(section),
      onOpenStudentModal: () => {}, onOpenCommandPalette: () => {},
      isAuthenticated: true, user: { email: 'aarti@pioneercss.org' }, canEdit: true,
      onSignIn: () => {}, onSwitchAccount: () => {}, onSignOut: async () => true
    })));
    assert.equal(container.querySelector<HTMLAnchorElement>('[aria-label="Editor tools"] a')?.getAttribute('href'), '/admin/?page=outreach');

    await act(async () => root.render(React.createElement(Navigation, {
      activeSection: 'outreach', onNavigate: section => destinations.push(section),
      onOpenStudentModal: () => {}, onOpenCommandPalette: () => {},
      isAuthenticated: true, user: { email: 'member@pioneercss.org' }, canEdit: false,
      onSignIn: () => {}, onSwitchAccount: () => {}, onSignOut: async () => true
    })));
    assert.equal(container.querySelector('[aria-label="Editor tools"]'), null);
  } finally {
    await act(async () => root.unmount());
    container.remove();
    await browser.happyDOM.cancelAsync();
  }
});
