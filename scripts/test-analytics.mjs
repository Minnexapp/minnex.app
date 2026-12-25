#!/usr/bin/env node
// Unit tests for zero-cookie edge analytics and server-side download redirect handler.
import assert from 'node:assert/strict';
import test from 'node:test';
import { classifyDevice, isProductionHost, normalizePath, parseReferrer, recordEvent } from '../functions/_analytics.js';
import { onRequest as onMiddleware } from '../functions/_middleware.js';
import { onRequest as onDownload } from '../functions/dl/[app]/[filename].js';
import { DOWNLOAD_TARGETS } from '../functions/_downloads.js';

test('classifyDevice distinguishes bots, mobile, tablet, and desktop without retaining raw UA', () => {
  assert.equal(classifyDevice('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131.0'), 'desktop');
  assert.equal(classifyDevice('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Mobile/15E148 Safari/604.1'), 'mobile');
  assert.equal(classifyDevice('Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X) AppleWebKit/605.1.15'), 'tablet');
  assert.equal(classifyDevice('Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)'), 'bot');
  assert.equal(classifyDevice('GPTBot/1.0'), 'bot');
  assert.equal(classifyDevice('curl/8.7.1'), 'bot');
  assert.equal(classifyDevice(''), 'bot');
});

test('parseReferrer separates 1-hop internal navigation from external referrer hosts (stripping query/path)', () => {
  assert.deepEqual(parseReferrer('https://minnex.app/photos/?utm_source=test'), { fromPath: '/photos/', referrerHost: '' });
  assert.deepEqual(parseReferrer('https://www.minnex.app/guides/'), { fromPath: '/guides/', referrerHost: '' });
  assert.deepEqual(parseReferrer('https://www.google.com/search?q=minnex+photos'), { fromPath: '', referrerHost: 'google.com' });
  assert.deepEqual(parseReferrer('https://news.ycombinator.com/item?id=12345'), { fromPath: '', referrerHost: 'news.ycombinator.com' });
  assert.deepEqual(parseReferrer(''), { fromPath: '', referrerHost: '' });
  assert.deepEqual(parseReferrer('not-a-url'), { fromPath: '', referrerHost: '' });
});

test('isProductionHost ignores pages.dev previews and localhost', () => {
  assert.equal(isProductionHost('minnex.app'), true);
  assert.equal(isProductionHost('www.minnex.app'), true);
  assert.equal(isProductionHost('minnex-app.pages.dev'), false);
  assert.equal(isProductionHost('d04e130a.minnex-app.pages.dev'), false);
  assert.equal(isProductionHost('localhost'), false);
});

test('middleware logs anonymous HTML and Markdown page views on minnex.app only and skips previews/dl', async () => {
  const written = [];
  const env = { ANALYTICS: { writeDataPoint: (p) => written.push(p) } };

  // Production HTML hit with internal navigation
  const req = new Request('https://minnex.app/download/', {
    headers: {
      referer: 'https://minnex.app/photos/',
      'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 15_0) AppleWebKit/605.1.15 Safari/605.1.15',
    },
  });
  req.cf = { country: 'NO' };
  const res = await onMiddleware({
    request: req,
    env,
    next: async () => new Response('<html>ok</html>', { status: 200, headers: { 'content-type': 'text/html; charset=utf-8' } }),
  });
  assert.equal(res.status, 200);
  assert.equal(written.length, 1);
  assert.deepEqual(written[0], {
    indexes: ['page'],
    blobs: ['page', '/download/', '/photos/', '', 'desktop', '', 'NO'],
    doubles: [1],
  });

  // Preview domain should NOT log
  const previewReq = new Request('https://minnex-app.pages.dev/download/');
  await onMiddleware({
    request: previewReq,
    env,
    next: async () => new Response('<html>ok</html>', { status: 200, headers: { 'content-type': 'text/html' } }),
  });
  assert.equal(written.length, 1);

  // Markdown mirror logs as 'md'
  const mdReq = new Request('https://minnex.app/photos/faq.md', { headers: { 'user-agent': 'ClaudeBot/1.0' } });
  await onMiddleware({
    request: mdReq,
    env,
    next: async () => new Response('# FAQ', { status: 200, headers: { 'content-type': 'text/markdown; charset=utf-8' } }),
  });
  assert.equal(written.length, 2);
  assert.equal(written[1].blobs[0], 'md');
  assert.equal(written[1].blobs[1], '/photos/faq.md');
  assert.equal(written[1].blobs[4], 'bot');
});

test('download handler redirects allowlisted artifacts with 302, counts anonymously, and rejects unknown paths with 404', () => {
  const keys = Object.keys(DOWNLOAD_TARGETS);
  assert.ok(keys.length > 0, 'DOWNLOAD_TARGETS allowlist must be populated by build.mjs');
  const firstKey = keys[0];
  const [app, filename] = firstKey.split('/');
  const written = [];
  const env = { ANALYTICS: { writeDataPoint: (p) => written.push(p) } };

  const req = new Request(`https://minnex.app/dl/${app}/${filename}`, {
    headers: {
      referer: 'https://minnex.app/download/',
      'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 15_0) AppleWebKit/605.1.15',
    },
  });
  req.cf = { country: 'NO' };
  const res = onDownload({ request: req, params: { app, filename }, env });
  assert.equal(res.status, 302);
  assert.equal(res.headers.get('location'), DOWNLOAD_TARGETS[firstKey]);
  assert.equal(res.headers.get('cache-control'), 'no-store');
  assert.equal(res.headers.get('set-cookie'), null);
  assert.equal(written.length, 1);
  assert.deepEqual(written[0], {
    indexes: ['download'],
    blobs: ['download', filename, '/download/', '', 'desktop', app, 'NO'],
    doubles: [1],
  });

  // Unknown / open-redirect attempt must return 404
  const badRes = onDownload({
    request: new Request('https://minnex.app/dl/photos/https://evil.example/a.exe'),
    params: { app: 'photos', filename: 'https://evil.example/a.exe' },
    env,
  });
  assert.equal(badRes.status, 404);
  assert.equal(written.length, 1);
});

test('recordEvent fails safely when ANALYTICS binding is missing', () => {
  assert.equal(recordEvent({}, { event: 'page', path: '/' }), false);
  assert.equal(normalizePath('//photos//guides/phone-sync'), '/photos/guides/phone-sync/');
});
