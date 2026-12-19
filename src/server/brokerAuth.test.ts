import assert from 'node:assert/strict';
import { createCipheriv, randomBytes } from 'node:crypto';
import { test } from 'node:test';
import { authHandler, authState, getAuthConfig, registeredCallbackUrl } from '../../server/auth.js';
import { claimAutoSsoAttempt, clearLocalSignOut, localSignOutActive, markLocalSignOut } from '../context/autoSso.js';

const secret = Buffer.alloc(32, 9);
const settings = {
  OIDC_IDENTITY_SOURCE: 'broker', OIDC_ISSUER: 'http://localhost:4000',
  OIDC_CLIENT_ID: 'robotics-local', OIDC_CLIENT_SECRET: 'local-secret',
  OIDC_APP_ORIGIN: 'http://localhost:3010', OIDC_SESSION_SECRET: secret.toString('base64url'),
  OIDC_REQUIRED_EMAIL_DOMAIN: 'pioneercss.org', OIDC_ALLOWED_EMAILS: 'editor@pioneercss.org'
};

function session(email: string, verified: boolean) {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', secret, iv);
  const body = Buffer.concat([cipher.update(JSON.stringify({ sub: email, issuer: settings.OIDC_ISSUER, email, emailVerified: verified, exp: Date.now() + 60_000 })), cipher.final()]);
  return `pcss-oidc-session=${Buffer.concat([iv, cipher.getAuthTag(), body]).toString('base64url')}`;
}

function silentFlow(state = 'silent-state') {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', secret, iv);
  const body = Buffer.concat([cipher.update(JSON.stringify({ verifier: 'verifier', state, nonce: 'nonce', returnTo: '/team/', silent: true, exp: Date.now() + 60_000 })), cipher.final()]);
  return `pcss-oidc-flow=${Buffer.concat([iv, cipher.getAuthTag(), body]).toString('base64url')}`;
}

test('automatic SSO attempts once per short window and allows a new portal arrival', () => {
  const values = new Map<string, string>();
  const storage = { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => { values.set(key, value); } };
  assert.equal(claimAutoSsoAttempt(storage, false, 1_000), true);
  assert.equal(claimAutoSsoAttempt(storage, false, 1_100), false);
  assert.equal(claimAutoSsoAttempt(storage, true, 1_100), true);
  assert.equal(claimAutoSsoAttempt(storage, false, 31_200), true);
});

test('local sign-out suppresses automatic sign-in until an explicit return', () => {
  const values = new Map<string, string>();
  const storage = { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => { values.set(key, value); }, removeItem: (key: string) => { values.delete(key); } };
  markLocalSignOut(storage);
  assert.equal(localSignOutActive(storage), true);
  clearLocalSignOut(storage);
  assert.equal(localSignOutActive(storage), false);
});

test('broker configuration permits only local HTTP and requires a school email policy', () => {
  assert.equal(getAuthConfig(settings as NodeJS.ProcessEnv)?.identitySource, 'broker');
  assert.throws(() => getAuthConfig({ ...settings, OIDC_ISSUER: 'http://auth.pcssclubs.org' } as NodeJS.ProcessEnv));
  assert.throws(() => getAuthConfig({ ...settings, OIDC_REQUIRED_EMAIL_DOMAIN: '' } as NodeJS.ProcessEnv));
  assert.throws(() => getAuthConfig({ ...settings, OIDC_CLIENT_AUTH_METHOD: 'basic' } as NodeJS.ProcessEnv));
});

test('unavailable sign-in identifies an invalid server configuration without exposing values', async () => {
  const previous = Object.fromEntries(Object.keys(settings).map(key => [key, process.env[key]]));
  Object.assign(process.env, { ...settings, OIDC_SESSION_SECRET: 'invalid' });
  try {
    const response = await authHandler(new Request('http://localhost:3010/api/auth/start'), 'start');
    assert.equal(response.status, 302);
    assert.equal(response.headers.get('location'), 'http://localhost:3010/?auth=unavailable&reason=config');
  } finally { for (const [key, value] of Object.entries(previous)) value === undefined ? delete process.env[key] : process.env[key] = value; }
});

test('token exchange uses the registered callback even if hosting adds a trailing slash', () => {
  const registered = 'https://pcssii.robotics.pcssclubs.org/api/auth/callback';
  const incoming = new URL(`${registered}/?code=sample-code&state=sample-state`);
  assert.equal(registeredCallbackUrl(incoming, registered).href, `${registered}?code=sample-code&state=sample-state`);
});

test('broker member and editor sessions require verified school email without an hd claim', () => {
  const previous = Object.fromEntries([...Object.keys(settings), 'OIDC_ALLOWED_SUBJECTS', 'OIDC_EDIT_POLICY'].map(key => [key, process.env[key]]));
  Object.assign(process.env, { ...settings, OIDC_ALLOWED_SUBJECTS: 'member@pioneercss.org', OIDC_EDIT_POLICY: 'authenticated' });
  try {
    const state = (email: string, verified: boolean) => authState(new Request('http://localhost:3010/api/editor', { headers: { cookie: session(email, verified) } }));
    assert.deepEqual([state('member@pioneercss.org', true).authenticated, state('member@pioneercss.org', true).canEdit], [true, false]);
    assert.deepEqual([state('editor@pioneercss.org', true).authenticated, state('editor@pioneercss.org', true).canEdit], [true, true]);
    assert.equal(state('EDITOR@PIONEERCSS.ORG', true).canEdit, true);
    process.env.OIDC_ALLOWED_EMAILS = ' "EDITOR@PIONEERCSS.ORG" ';
    assert.equal(state('editor@pioneercss.org', true).canEdit, true);
    assert.equal(state('editor@other.org', true).authenticated, false);
    assert.equal(state('editor@pioneercss.org', false).authenticated, false);
    process.env.OIDC_ALLOWED_EMAILS = '';
    assert.equal(state('editor@pioneercss.org', true).canEdit, false);
  } finally { for (const [key, value] of Object.entries(previous)) value === undefined ? delete process.env[key] : process.env[key] = value; }
});

test('session diagnostics report only whether the browser sent a session cookie', async () => {
  const previous = Object.fromEntries(Object.keys(settings).map(key => [key, process.env[key]]));
  Object.assign(process.env, settings);
  try {
    const url = 'http://localhost:3010/api/auth/session?diagnostics=1';
    const signedOut = await authHandler(new Request(url), 'session');
    const signedOutBody = await signedOut.json();
    assert.equal(signedOutBody.sessionCookiePresent, false);
    assert.equal(signedOutBody.broker, true);
    const signedIn = await authHandler(new Request(url, { headers: { cookie: session('editor@pioneercss.org', true) } }), 'session');
    const result = await signedIn.json();
    assert.deepEqual([result.sessionCookiePresent, result.authenticated, result.canEdit], [true, true, true]);
    assert.ok(!JSON.stringify(result).includes('pcss-oidc-session='));
  } finally { for (const [key, value] of Object.entries(previous)) value === undefined ? delete process.env[key] : process.env[key] = value; }
});

test('silent login_required returns to the public page without starting Google sign-in', async () => {
  const previous = Object.fromEntries(Object.keys(settings).map(key => [key, process.env[key]]));
  Object.assign(process.env, settings);
  try {
    const callback = 'http://localhost:3010/api/auth/callback?error=login_required&state=silent-state';
    const roboticsSession = session('editor@pioneercss.org', true);
    const guest = await authHandler(new Request(callback, { headers: { cookie: `${silentFlow()}; ${roboticsSession}` } }), 'callback');
    assert.equal(guest.status, 302);
    assert.equal(guest.headers.get('location'), 'http://localhost:3010/team/');
    assert.equal(guest.headers.getSetCookie().length, 1);
    assert.match(guest.headers.getSetCookie()[0] ?? '', /pcss-oidc-flow=.*Max-Age=0/);
    const stillSignedIn = await authHandler(new Request('http://localhost:3010/api/auth/session', { headers: { cookie: roboticsSession } }), 'session');
    assert.equal((await stillSignedIn.json()).authenticated, true);
    const invalid = await authHandler(new Request(callback, { headers: { cookie: silentFlow('other-state') } }), 'callback');
    assert.equal(invalid.headers.get('location'), 'http://localhost:3010/?auth=unavailable&reason=callback_state');
  } finally { for (const [key, value] of Object.entries(previous)) value === undefined ? delete process.env[key] : process.env[key] = value; }
});

test('logout clears Robotics cookies without signing out of the shared broker', async () => {
  const previous = Object.fromEntries(Object.keys(settings).map(key => [key, process.env[key]]));
  Object.assign(process.env, settings);
  try {
    const response = await authHandler(new Request('http://localhost:3010/api/auth/logout', { method: 'POST', headers: { origin: 'http://localhost:3010' } }), 'logout');
    assert.equal(response.status, 200);
    const result = await response.json();
    assert.deepEqual(result, { ok: true });
    assert.equal(response.headers.getSetCookie().length, 2);
  } finally { for (const [key, value] of Object.entries(previous)) value === undefined ? delete process.env[key] : process.env[key] = value; }
});
