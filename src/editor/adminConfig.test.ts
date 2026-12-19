import test from 'node:test';
import assert from 'node:assert/strict';
import type { IncomingMessage, ServerResponse } from 'node:http';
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
