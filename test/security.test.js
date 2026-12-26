import test from 'node:test';
import assert from 'node:assert/strict';
import { escapeHtml, safeUrl, stripOAuthParams } from '../src/security.js';

test('escapeHtml neutralizes markup and attribute breakouts', () => {
  assert.equal(escapeHtml('<img src=x onerror="a()">'), '&lt;img src=x onerror=&quot;a()&quot;&gt;');
  assert.equal(escapeHtml("Tom & 'Ana'"), 'Tom &amp; &#39;Ana&#39;');
});

test('escapeHtml accepts missing and non-string values', () => {
  assert.equal(escapeHtml(undefined), '');
  assert.equal(escapeHtml(null), '');
  assert.equal(escapeHtml(0), '0');
});

test('safeUrl keeps ordinary and legacy links unchanged', () => {
  for (const url of ['https://example.com/?a=1&b=2', 'http://localhost:3000/', 'mailto:a@example.com', 'example.com/path']) {
    assert.equal(safeUrl(url), url);
  }
});

test('safeUrl keeps links to other apps and local files', () => {
  for (const url of ['obsidian://open?vault=x', 'tg://resolve?domain=x', 'magnet:?xt=urn:btih:1', 'file:///srv/doc.pdf', 'localhost:3000']) {
    assert.equal(safeUrl(url), url);
  }
});

test('safeUrl rejects script-capable schemes, even obfuscated', () => {
  for (const url of ['javascript:alert(1)', ' JaVaScRiPt:alert(1)', 'java\nscript:alert(1)', '\u0001javascript:alert(1)', 'data:text/html,x', 'vbscript:x', 'blob:https://example.com/x', 'java\tscript:alert(1)', 'filesystem:https://example.com/x', 'http://[', '', null]) {
    assert.equal(safeUrl(url), null);
  }
});

test('stripOAuthParams removes only OAuth parameters', () => {
  assert.equal(stripOAuthParams('https://h.example/linkhub/?code=abc&state=s&x=1#top'), 'https://h.example/linkhub/?x=1#top');
  assert.equal(stripOAuthParams('https://h.example/linkhub/?error=access_denied&error_description=no'), 'https://h.example/linkhub/');
});
