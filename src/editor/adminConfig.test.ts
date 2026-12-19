import test from 'node:test';
import assert from 'node:assert/strict';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { createCipheriv, randomBytes } from 'node:crypto';
import { editorApi } from '../../server/editorApi';

async function sessionStatus() {
  let result = '';
  const request = { method: 'GET', url: '/api/editor?session=1', headers: { host: 'localhost' } } as IncomingMessage;
  const response = {
    statusCode: 200,
    setHeader() {},
    end(value: string) { result = value; },
  } as unknown as ServerResponse;
  await editorApi(request, response);
  return JSON.parse(result) as { configured: boolean; authenticated: boolean; canEdit: boolean; memberAuthenticated?: boolean; user: unknown; missingPublishConfig: string[] };
}

test('editor session checks current server environment without exposing secrets', async () => {
  const original = Object.fromEntries(['OIDC_ISSUER', 'OIDC_CLIENT_ID', 'OIDC_CLIENT_SECRET', 'OIDC_APP_ORIGIN', 'OIDC_SESSION_SECRET'].map(key => [key, process.env[key]]));
  try {
    process.env.OIDC_ISSUER = 'https://identity.example';
    process.env.OIDC_CLIENT_ID = 'test-client';
    process.env.OIDC_CLIENT_SECRET = 'test-client-secret';
    process.env.OIDC_APP_ORIGIN = 'http://localhost:3010';
    process.env.OIDC_SESSION_SECRET = Buffer.alloc(32, 7).toString('base64url');
    const ready = await sessionStatus();
    assert.deepEqual(ready, { configured: true, authenticated: false, canEdit: false, memberAuthenticated: false, user: null, missingPublishConfig: [] });
    delete process.env.OIDC_SESSION_SECRET;
    assert.equal((await sessionStatus()).configured, false);
  } finally {
    for (const [key, value] of Object.entries(original)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});

test('deployed editor reports missing publishing settings without exposing values', async () => {
  const original = Object.fromEntries(['VERCEL', 'GITHUB_CONTENT_TOKEN', 'GITHUB_CONTENT_REPO', 'OIDC_ISSUER', 'OIDC_CLIENT_ID', 'OIDC_CLIENT_SECRET', 'OIDC_APP_ORIGIN', 'OIDC_SESSION_SECRET'].map(key => [key, process.env[key]]));
  try {
    process.env.OIDC_ISSUER = 'https://identity.example';
    process.env.OIDC_CLIENT_ID = 'test-client';
    process.env.OIDC_CLIENT_SECRET = 'test-client-secret';
    process.env.OIDC_APP_ORIGIN = 'http://localhost:3010';
    process.env.OIDC_SESSION_SECRET = Buffer.alloc(32, 7).toString('base64url');
    process.env.VERCEL = '1';
    delete process.env.GITHUB_CONTENT_TOKEN;
    delete process.env.GITHUB_CONTENT_REPO;
    assert.deepEqual((await sessionStatus()).missingPublishConfig, ['GITHUB_CONTENT_TOKEN', 'GITHUB_CONTENT_REPO']);
    process.env.GITHUB_CONTENT_TOKEN = 'test-secret-token';
    process.env.GITHUB_CONTENT_REPO = 'owner/repo';
    const ready = await sessionStatus();
    assert.deepEqual(ready.missingPublishConfig, []);
    assert.ok(!JSON.stringify(ready).includes('test-secret-token'));
  } finally {
    for (const [key, value] of Object.entries(original)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});

test('a signed-in school member outside the email allowlist cannot publish', async () => {
  const keys = ['OIDC_IDENTITY_SOURCE', 'OIDC_ISSUER', 'OIDC_CLIENT_ID', 'OIDC_CLIENT_SECRET', 'OIDC_APP_ORIGIN', 'OIDC_SESSION_SECRET', 'OIDC_REQUIRED_EMAIL_DOMAIN', 'OIDC_ALLOWED_EMAILS', 'OIDC_ALLOWED_SUBJECTS', 'OIDC_EDIT_POLICY'];
  const original = Object.fromEntries(keys.map(key => [key, process.env[key]]));
  const sessionKey = Buffer.alloc(32, 7);
  Object.assign(process.env, {
    OIDC_IDENTITY_SOURCE: 'broker', OIDC_ISSUER: 'http://localhost:4000', OIDC_CLIENT_ID: 'robotics-local',
    OIDC_CLIENT_SECRET: 'test-secret', OIDC_APP_ORIGIN: 'http://localhost:3010',
    OIDC_SESSION_SECRET: sessionKey.toString('base64url'), OIDC_REQUIRED_EMAIL_DOMAIN: 'pioneercss.org',
    OIDC_ALLOWED_EMAILS: 'editor@pioneercss.org', OIDC_ALLOWED_SUBJECTS: 'member-subject', OIDC_EDIT_POLICY: 'authenticated'
  });
  try {
    const iv = randomBytes(12);
    const cipher = createCipheriv('aes-256-gcm', sessionKey, iv);
    const body = Buffer.concat([cipher.update(JSON.stringify({ sub: 'member-subject', issuer: 'http://localhost:4000', email: 'member@pioneercss.org', emailVerified: true, exp: Date.now() + 60_000 })), cipher.final()]);
    const cookie = `pcss-oidc-session=${Buffer.concat([iv, cipher.getAuthTag(), body]).toString('base64url')}`;
    let result = '';
    const request = { method: 'POST', url: '/api/editor?page=home', headers: { host: 'localhost:3010', origin: 'http://localhost:3010', cookie }, body: { action: 'save', data: { root: {}, content: [] } } } as unknown as IncomingMessage;
    const response = { statusCode: 200, setHeader() {}, end(value: string) { result = value; } } as unknown as ServerResponse;
    await editorApi(request, response);
    assert.equal(response.statusCode, 401);
    assert.match(result, /Sign in to publish/);
  } finally {
    for (const [key, value] of Object.entries(original)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});
