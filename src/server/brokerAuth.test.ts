import assert from 'node:assert/strict';
import { createCipheriv, randomBytes } from 'node:crypto';
import { test } from 'node:test';
import { authHandler, authState, getAuthConfig, registeredCallbackUrl } from '../../server/auth.js';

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
    assert.equal((await signedOut.json()).sessionCookiePresent, false);
    const signedIn = await authHandler(new Request(url, { headers: { cookie: session('editor@pioneercss.org', true) } }), 'session');
    const result = await signedIn.json();
    assert.deepEqual([result.sessionCookiePresent, result.authenticated, result.canEdit], [true, true, true]);
    assert.ok(!JSON.stringify(result).includes('pcss-oidc-session='));
  } finally { for (const [key, value] of Object.entries(previous)) value === undefined ? delete process.env[key] : process.env[key] = value; }
});

test('logout clears local cookies and returns the registered broker logout URL', async () => {
  const previous = Object.fromEntries(Object.keys(settings).map(key => [key, process.env[key]]));
  Object.assign(process.env, settings);
  try {
    const response = await authHandler(new Request('http://localhost:3010/api/auth/logout', { method: 'POST', headers: { origin: 'http://localhost:3010' } }), 'logout');
    assert.equal(response.status, 200);
    const result = await response.json();
    assert.equal(result.logoutUrl, 'http://localhost:4000/logout?client_id=robotics-local&post_logout_redirect_uri=http%3A%2F%2Flocalhost%3A3010%2F');
    assert.equal(response.headers.getSetCookie().length, 2);
  } finally { for (const [key, value] of Object.entries(previous)) value === undefined ? delete process.env[key] : process.env[key] = value; }
});
