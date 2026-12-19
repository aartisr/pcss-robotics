import assert from 'node:assert/strict';
import { test } from 'node:test';
import { claimEditorSsoAttempt, EDITOR_SSO_ATTEMPT_KEY } from './editorSso.js';

test('editor SSO starts once, then permits a retry after a failed flow has aged out', () => {
  const values = new Map<string, string>();
  const storage = { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => { values.set(key, value); } };
  assert.equal(claimEditorSsoAttempt(storage, 1_000), true);
  assert.equal(claimEditorSsoAttempt(storage, 1_001), false);
  assert.equal(claimEditorSsoAttempt(storage, 301_000), true);
  assert.equal(values.get(EDITOR_SSO_ATTEMPT_KEY), '301000');
});
