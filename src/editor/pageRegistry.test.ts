import assert from 'node:assert/strict';
import test from 'node:test';
import { editorHref, editorPageFromSearch, PAGE_IDS } from './pageRegistry';

test('live page editor links open the matching page and reject unknown page IDs', () => {
  for (const page of PAGE_IDS) {
    const href = editorHref(page);
    assert.equal(editorPageFromSearch(new URL(href, 'http://localhost').search), page);
  }
  assert.equal(editorPageFromSearch('?page=unknown'), 'home');
  assert.equal(editorPageFromSearch('?page=../../team'), 'home');
});
