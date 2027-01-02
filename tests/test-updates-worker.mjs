#!/usr/bin/env node
// Comprehensive automated test suite for Phase 2 (`minnex.app/updates/`):
// - Zero-IP / zero-cookie / zero-User-Agent / zero-UUID enforcement on `functions/updates/[[path]].js`
// - Strict §5.2 input validation, SQLi/high-cardinality dropping, path traversal rejection
// - Exact D1 SQL upsert accuracy against real Node 24 `node:sqlite` initialized from `migrations/0001_fleet_updates_counters.sql`
// - Graceful no-op when `env.FLEET_DB` is unbound
// - Range-preserving `302 Found` redirect accuracy across all binary & `.blockmap` formats
// - Node 24 native `Ed25519 + ML-DSA-65` RFC 8785 JCS dual-signature feed verification & release-sync enforcement
// - Owner `scripts/fleet-stats.mjs` CLI (`--local`, `--fixture`, `--days`, `--app`, `--json`, and D1 REST API client)

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import crypto, { createPrivateKey, generateKeyPairSync } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { onRequest as onMiddleware } from '../functions/_middleware.js';
import {
  ACTIVE_CHECK_SQL,
  ALLOWED_APPS,
  APP_REPOS,
  CACHE_CONTROL_DOWNLOAD_REDIRECT,
  CACHE_CONTROL_TRUST_METADATA,
  UPDATE_TRANSITION_SQL,
  onRequest as onUpdates,
} from '../functions/updates/[[path]].js';
import {
  createD1RestExecutor,
  createSqliteExecutor,
  createWranglerExecutor,
  formatFleetStatsReport,
  parseFleetStatsArgs,
  queryFleetStats,
} from '../scripts/fleet-stats.mjs';
import { syncUpdateFeedArtifacts } from '../scripts/sync-github-release.mjs';
import {
  CLOCK_SKEW_TOLERANCE_MS,
  COMPILED_COLD_ROOT_KEYS,
  DOMAIN_KEY_REVOCATION,
  DOMAIN_SIGNING_CERT,
  DOMAIN_UPDATE_FEED,
  DOMAIN_UPDATE_TIMESTAMP,
  ED25519_SIGNATURE_BYTES,
  ED25519_SPKI_DER_BYTES,
  KEY_REVOCATION_FORMAT,
  MAX_TIMESTAMP_VALIDITY_MS,
  MLDSA65_SIGNATURE_BYTES,
  MLDSA65_SPKI_DER_BYTES,
  RELEASE_MANIFEST_FORMAT,
  SIGNING_CERT_FORMAT,
  UPDATE_FEED_FORMAT,
  UPDATE_TIMESTAMP_FORMAT,
  buildSigningInput,
  canonicalizeJcs,
  isNativeMlDsa65Supported,
  parseUpdateFeedDocument,
  parseUpdateTimestampDocument,
  verifyDetachedSignatureFile,
  verifyHybridDocument,
  verifyReleaseCertificate,
  verifyRevocationList,
  verifyTimestampBindings,
  verifyUpdateFeed,
  verifyUpdateTimestamp,
  verifyUpdaterYamlAgainstFeed,
} from '../scripts/verify-update-feed.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const MIGRATION_PATH = path.join(ROOT, 'migrations', '0001_fleet_updates_counters.sql');
const FLEET_STATS_SCRIPT = path.join(ROOT, 'scripts', 'fleet-stats.mjs');
const SYNC_SCRIPT = path.join(ROOT, 'scripts', 'sync-github-release.mjs');
const VERIFY_SCRIPT = path.join(ROOT, 'scripts', 'verify-update-feed.mjs');

const FORBIDDEN_HEADERS = new Set([
  'cf-connecting-ip',
  'x-forwarded-for',
  'true-client-ip',
  'x-real-ip',
  'cookie',
  'user-agent',
  'referer',
  'authorization',
  'x-install-id',
  'x-device-id',
  'x-hardware-id',
]);

// ---------------------------------------------------------------------------
// Test Helpers: Real SQLite D1 Mock, Strict Zero-PII Header Spy, Hybrid PQC Signer
// ---------------------------------------------------------------------------

function createSqliteD1Binding() {
  const db = new DatabaseSync(':memory:');
  db.exec(fs.readFileSync(MIGRATION_PATH, 'utf8'));
  const calls = [];

  const binding = {
    prepare(sql) {
      return {
        bind(...params) {
          return {
            async run() {
              calls.push({ sql, params });
              const stmt = db.prepare(sql);
              stmt.run(...params);
              return { success: true };
            },
          };
        },
      };
    },
  };

  return { db, binding, calls };
}

function createMockAssets(files = {}) {
  const fetchedRequests = [];
  return {
    fetchedRequests,
    ASSETS: {
      async fetch(req) {
        const parsed = new URL(req.url);
        fetchedRequests.push({
          url: req.url,
          pathname: parsed.pathname,
          search: parsed.search,
          method: req.method,
          headerNames: [...req.headers.keys()],
        });
        const entry = files[parsed.pathname];
        if (!entry) {
          return new Response('Not Found', { status: 404 });
        }
        const body = typeof entry === 'string' ? entry : entry.body;
        const headers = new Headers(typeof entry === 'string' ? {} : entry.headers || {});
        return new Response(req.method === 'HEAD' ? null : body, { status: 200, headers });
      },
    },
  };
}

function createZeroPiiRequest(url, { method = 'GET', headers = {} } = {}) {
  const baseHeaders = new Headers({
    'CF-Connecting-IP': '203.0.113.42',
    'X-Forwarded-For': '198.51.100.7, 10.0.0.1',
    'True-Client-IP': '2001:db8::42',
    'X-Real-IP': '203.0.113.42',
    Cookie: 'session=secret-uuid-9f1c2e3d; tracker=bad',
    'User-Agent': 'Minnex.Photos/0.9.7 (hw-id=ABC-123-XYZ; uuid=550e8400-e29b-41d4-a716-446655440000)',
    Referer: 'https://private.example/secret-token',
    Authorization: 'Bearer super-secret-token',
    ...headers,
  });

  const accessedHeaders = [];
  const guardedHeaders = new Proxy(baseHeaders, {
    get(target, prop) {
      if (prop === 'get' || prop === 'has') {
        return (name) => {
          const lower = String(name || '').toLowerCase();
          accessedHeaders.push(lower);
          if (FORBIDDEN_HEADERS.has(lower)) {
            throw new Error(`PRIVACY VIOLATION: forbidden header "${lower}" was read!`);
          }
          return target[prop](name);
        };
      }
      if (prop === 'entries' || prop === 'keys' || prop === 'values' || prop === 'forEach' || prop === Symbol.iterator) {
        return () => {
          throw new Error(`PRIVACY VIOLATION: bulk header enumeration via "${String(prop)}" is forbidden!`);
        };
      }
      const value = Reflect.get(target, prop, target);
      return typeof value === 'function' ? value.bind(target) : value;
    },
  });

  const req = {
    method,
    url,
    headers: guardedHeaders,
    get cf() {
      throw new Error('PRIVACY VIOLATION: request.cf must never be read by updates worker!');
    },
  };
  return { req, accessedHeaders };
}

async function invokeUpdates(req, { env = {}, now = () => new Date('2027-01-15T12:00:00Z') } = {}) {
  const pending = [];
  const context = {
    request: req,
    env,
    now,
    waitUntil(promise) {
      pending.push(Promise.resolve(promise));
    },
  };
  const response = await onUpdates(context);
  await Promise.all(pending);
  return { response, waitUntilCount: pending.length };
}

function generateTestHybridPair() {
  const ed = generateKeyPairSync('ed25519');
  const dsa = generateKeyPairSync('ml-dsa-65');
  const edPriv = Buffer.from(ed.privateKey.export({ type: 'pkcs8', format: 'der' }));
  const edPub = Buffer.from(ed.publicKey.export({ type: 'spki', format: 'der' }));
  const dsaPriv = Buffer.from(dsa.privateKey.export({ type: 'pkcs8', format: 'der' }));
  const dsaPub = Buffer.from(dsa.publicKey.export({ type: 'spki', format: 'der' }));
  assert.equal(edPub.length, ED25519_SPKI_DER_BYTES);
  assert.equal(dsaPub.length, MLDSA65_SPKI_DER_BYTES);
  return {
    edPriv,
    dsaPriv,
    publicKeys: {
      ed25519SpkiBase64: edPub.toString('base64'),
      mldsa65SpkiBase64: dsaPub.toString('base64'),
    },
  };
}

function signTestDoc(domainTag, unsignedDoc, pair) {
  const input = buildSigningInput(domainTag, unsignedDoc);
  const edKey = createPrivateKey({ key: pair.edPriv, format: 'der', type: 'pkcs8' });
  const dsaKey = createPrivateKey({ key: pair.dsaPriv, format: 'der', type: 'pkcs8' });
  const edSig = crypto.sign(null, input, edKey);
  const dsaSig = crypto.sign(null, input, dsaKey);
  assert.equal(edSig.length, ED25519_SIGNATURE_BYTES);
  assert.equal(dsaSig.length, MLDSA65_SIGNATURE_BYTES);
  return {
    ...unsignedDoc,
    signatures: {
      ed25519: edSig.toString('base64'),
      mldsa65: dsaSig.toString('base64'),
    },
  };
}

function buildSignedTestBundle({
  app = 'photos',
  version = '0.9.8',
  feedSequence = 2,
  nowMs = Date.now(),
  publishedAt = new Date(nowMs - 60_000).toISOString(),
  feedExpiresAt = undefined,
  revocationsPublishedAt = new Date(nowMs - 120_000).toISOString(),
  revocationsExpiresAt = undefined,
  rootNotBefore = new Date(nowMs - 86_400_000).toISOString(),
  rootNotAfter = new Date(nowMs + 3650 * 86_400_000).toISOString(),
  certNotBefore = new Date(nowMs - 86_400_000).toISOString(),
  certNotAfter = new Date(nowMs + 180 * 86_400_000).toISOString(),
  releaseKeyId = 'release-2027-v1',
  certPurpose = 'update-feed-signing',
  timestampKeyId = 'timestamp-2027-v1',
  timestampCertPurpose = 'update-timestamp-signing',
  timestampCertNotBefore = certNotBefore,
  timestampCertNotAfter = certNotAfter,
  timestampSequence = 1,
  timestampPublishedAt = publishedAt,
  timestampExpiresAt = new Date(Date.parse(timestampPublishedAt) + 7 * 86_400_000).toISOString(),
  rootKeyId = 'root-2027-v1',
  revokedKeys = [],
  revocationSequence = 1,
  rootPair = generateTestHybridPair(),
  releasePair = generateTestHybridPair(),
  timestampPair = generateTestHybridPair(),
} = {}) {
  const trustAnchor = {
    keyId: rootKeyId,
    ed25519SpkiBase64: rootPair.publicKeys.ed25519SpkiBase64,
    mldsa65SpkiBase64: rootPair.publicKeys.mldsa65SpkiBase64,
    notBefore: rootNotBefore,
    notAfter: rootNotAfter,
    provisioned: true,
  };

  const signingCert = signTestDoc(
    DOMAIN_SIGNING_CERT,
    {
      format: SIGNING_CERT_FORMAT,
      keyId: releaseKeyId,
      issuerRootKeyId: rootKeyId,
      purpose: certPurpose,
      notBefore: certNotBefore,
      notAfter: certNotAfter,
      publicKeys: releasePair.publicKeys,
    },
    rootPair,
  );

  const timestampSigningCert = signTestDoc(
    DOMAIN_SIGNING_CERT,
    {
      format: SIGNING_CERT_FORMAT,
      keyId: timestampKeyId,
      issuerRootKeyId: rootKeyId,
      purpose: timestampCertPurpose,
      notBefore: timestampCertNotBefore,
      notAfter: timestampCertNotAfter,
      publicKeys: timestampPair.publicKeys,
    },
    rootPair,
  );

  const revocations = signTestDoc(
    DOMAIN_KEY_REVOCATION,
    {
      format: KEY_REVOCATION_FORMAT,
      issuerRootKeyId: rootKeyId,
      sequence: revocationSequence,
      publishedAt: revocationsPublishedAt,
      ...(revocationsExpiresAt !== undefined ? { expiresAt: revocationsExpiresAt } : {}),
      revokedKeys,
    },
    rootPair,
  );

  const zipName = `Minnex.${app[0].toUpperCase()}${app.slice(1)}-${version}-macos-arm64.zip`;
  const zipSha512 = crypto.createHash('sha512').update(`artifact-${app}-${version}`).digest('base64');
  const zipSha256 = crypto.createHash('sha256').update(`artifact-${app}-${version}`).digest('hex');

  const feed = signTestDoc(
    DOMAIN_UPDATE_FEED,
    {
      format: UPDATE_FEED_FORMAT,
      app,
      feedSequence,
      publishedAt,
      ...(feedExpiresAt !== undefined ? { expiresAt: feedExpiresAt } : {}),
      revocationsUrl: 'https://minnex.app/updates/revocations.json',
      channels: {
        latest: {
          version,
          artifacts: {
            'osx-arm64:mac-zip': {
              filename: zipName,
              url: `https://minnex.app/updates/${app}/download/${version}/${zipName}`,
              sizeBytes: 12345678,
              sha256: zipSha256,
              sha512: zipSha512,
              blockmapUrl: `https://minnex.app/updates/${app}/download/${version}/${zipName}.blockmap`,
              blockmapSha256: crypto.createHash('sha256').update('blockmap').digest('hex'),
              updaterManifestUrl: `https://minnex.app/updates/${app}/latest-mac.yml`,
            },
          },
        },
      },
      releases: [
        {
          format: RELEASE_MANIFEST_FORMAT,
          app,
          version,
          channel: 'latest',
          releasedAt: publishedAt,
          category: 'recommended',
          platforms: ['all'],
          summary: 'Improves incremental indexing speed and adds signed macOS delta updates.',
          security: null,
          migration: null,
          manualInstallBelowVersion: null,
          manualReason: null,
          wireProtocolVersion: 2,
          minCompatibleHostVersion: null,
          maxCompatibleHostVersion: null,
        },
      ],
      signingCert,
    },
    releasePair,
  );

  const feedRawText = `${JSON.stringify(feed, null, 2)}\n`;
  const revocationsRawText = `${JSON.stringify(revocations, null, 2)}\n`;
  const feedRawBytes = Buffer.from(feedRawText, 'utf8');
  const revocationsRawBytes = Buffer.from(revocationsRawText, 'utf8');

  const timestamp = signTestDoc(
    DOMAIN_UPDATE_TIMESTAMP,
    {
      format: UPDATE_TIMESTAMP_FORMAT,
      app,
      timestampSequence,
      publishedAt: timestampPublishedAt,
      expiresAt: timestampExpiresAt,
      feed: {
        sequence: feed.feedSequence,
        sha256: crypto.createHash('sha256').update(feedRawBytes).digest('hex'),
        sizeBytes: feedRawBytes.length,
      },
      revocations: {
        sequence: revocations.sequence,
        sha256: crypto.createHash('sha256').update(revocationsRawBytes).digest('hex'),
        sizeBytes: revocationsRawBytes.length,
      },
      signingCert: timestampSigningCert,
    },
    timestampPair,
  );
  const timestampRawText = `${JSON.stringify(timestamp, null, 2)}\n`;

  const detachedSig = {
    keyId: signingCert.keyId,
    signatures: feed.signatures,
  };

  const latestMacYaml = [
    `version: ${version}`,
    'files:',
    `  - url: ${zipName}`,
    `    sha512: ${zipSha512}`,
    '    size: 12345678',
    `path: ${zipName}`,
    `sha512: ${zipSha512}`,
    `releaseDate: '${publishedAt}'`,
    '',
  ].join('\n');

  return {
    rootPair,
    releasePair,
    timestampPair,
    trustAnchor,
    signingCert,
    timestampSigningCert,
    revocations,
    revocationsRawText,
    revocationsRawBytes,
    feed,
    feedRawText,
    feedRawBytes,
    timestamp,
    timestampRawText,
    detachedSig,
    latestMacYaml,
    zipName,
    zipSha512,
  };
}

// ---------------------------------------------------------------------------
// 1. Zero-PII / Zero-IP / Zero-Cookie / Zero-UA Guarantees
// ---------------------------------------------------------------------------

test('updates worker NEVER reads IP, Cookie, User-Agent, Referer, Authorization, or request.cf across all routes', async () => {
  const { db, binding, calls } = createSqliteD1Binding();
  try {
    const { ASSETS, fetchedRequests } = createMockAssets({
      '/updates/revocations.json': { body: '{"format":"minnex.key-revocation/1"}', headers: { etag: '"rev1"' } },
      '/updates/photos/timestamp.json': { body: '{"format":"minnex.update-timestamp/1"}', headers: { etag: '"ts1"' } },
      '/updates/photos/minnex-update.json': { body: '{"format":"minnex.update-feed/1"}', headers: { etag: '"feed1"' } },
      '/updates/photos/minnex-update.json.sig': '{"keyId":"release-2027-v1"}',
      '/updates/photos/latest-mac.yml': 'version: 0.9.8\n',
    });
    const env = { ASSETS, FLEET_DB: binding };

    const metadataUrls = [
      'https://minnex.app/updates/revocations.json',
      'https://minnex.app/updates/photos/timestamp.json?unused=1',
      'https://minnex.app/updates/photos/minnex-update.json?v=0.9.7&target=osx-arm64&initial=1',
      'https://minnex.app/updates/photos/minnex-update.json.sig',
      'https://minnex.app/updates/photos/latest-mac.yml',
    ];
    for (const url of metadataUrls) {
      const { req } = createZeroPiiRequest(url);
      const { response } = await invokeUpdates(req, { env });
      assert.equal(response.status, 200, `unexpected status ${response.status} for ${url}`);
      assert.equal(response.headers.get('set-cookie'), null, 'must never emit Set-Cookie');
      assert.equal(response.headers.get('cache-control'), CACHE_CONTROL_TRUST_METADATA);
      assert.equal(response.headers.get('cache-control'), 'public, max-age=60, must-revalidate');
      assert.ok(!response.headers.get('cache-control').includes('immutable'), 'metadata must never use immutable cache');
      assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
      assert.equal(response.headers.get('x-robots-tag'), 'noindex, nofollow');
    }

    const downloadUrl =
      'https://minnex.app/updates/photos/download/0.9.8/Minnex.Photos-0.9.8-macos-arm64.zip?from=0.9.7&target=osx-arm64';
    {
      const { req } = createZeroPiiRequest(downloadUrl);
      const { response } = await invokeUpdates(req, { env });
      assert.equal(response.status, 302);
      assert.equal(response.headers.get('set-cookie'), null, 'must never emit Set-Cookie');
      assert.equal(response.headers.get('cache-control'), CACHE_CONTROL_DOWNLOAD_REDIRECT);
      assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
    }

    // Verify ASSETS.fetch received zero client headers and zero query parameters
    for (const fetched of fetchedRequests) {
      assert.equal(fetched.search, '', `ASSETS.fetch must strip query params: ${fetched.url}`);
      assert.deepEqual(fetched.headerNames, [], `ASSETS.fetch must not forward client headers: ${fetched.url}`);
    }

    // Verify zero PII strings appear anywhere in SQL queries or bound parameters
    const serializedSql = JSON.stringify(calls);
    for (const forbidden of ['203.0.113.42', '198.51.100.7', '2001:db8', 'secret-uuid', 'hw-id', '550e8400', 'super-secret']) {
      assert.ok(!serializedSql.includes(forbidden), `SQL payload leaked sensitive string "${forbidden}"`);
    }
    assert.equal(calls.length, 2, 'only minnex-update.json and download transition should write to D1');
  } finally {
    db.close();
  }
});

test('site analytics middleware explicitly bypasses /updates/* routes without writing analytics events', async () => {
  const written = [];
  const env = { ANALYTICS: { writeDataPoint: (p) => written.push(p) } };
  for (const url of [
    'https://minnex.app/updates/photos/minnex-update.json?v=0.9.7&target=osx-arm64&initial=0',
    'https://minnex.app/updates/photos/timestamp.json',
    'https://minnex.app/updates/revocations.json',
  ]) {
    const req = new Request(url, {
      headers: { 'user-agent': 'Minnex.Photos/0.9.7', referer: 'https://minnex.app/download/' },
    });
    req.cf = { country: 'NO' };
    const res = await onMiddleware({
      request: req,
      env,
      next: async () => new Response('<html>unexpected</html>', { status: 200, headers: { 'content-type': 'text/html' } }),
    });
    assert.equal(res.status, 200);
  }
  assert.equal(written.length, 0, 'middleware must never record analytics events for /updates/*');
});

test('/updates/<app>/timestamp.json serves short-TTL must-revalidate JSON headers with zero PII, zero D1 writes, and strict routing', async () => {
  const { db, binding, calls } = createSqliteD1Binding();
  try {
    const tsBody = '{"format":"minnex.update-timestamp/1","app":"study","timestampSequence":4}';
    const { ASSETS, fetchedRequests } = createMockAssets({
      '/updates/photos/timestamp.json': { body: tsBody, headers: { etag: '"ts-photos"' } },
      '/updates/study/timestamp.json': { body: tsBody, headers: { etag: '"ts-study"' } },
      '/updates/node/timestamp.json': { body: tsBody, headers: { etag: '"ts-node"' } },
    });
    const env = { ASSETS, FLEET_DB: binding };

    for (const app of ['photos', 'study', 'node']) {
      const { req, accessedHeaders } = createZeroPiiRequest(`https://minnex.app/updates/${app}/timestamp.json?v=0.9.7&target=osx-arm64`);
      const { response, waitUntilCount } = await invokeUpdates(req, { env });
      assert.equal(response.status, 200);
      assert.equal(response.headers.get('content-type'), 'application/json; charset=utf-8');
      assert.equal(response.headers.get('cache-control'), 'public, max-age=60, must-revalidate');
      assert.ok(!response.headers.get('cache-control').includes('immutable'));
      assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
      assert.equal(response.headers.get('x-robots-tag'), 'noindex, nofollow');
      assert.equal(response.headers.get('set-cookie'), null);
      assert.equal(response.headers.get('etag'), `"ts-${app}"`);
      assert.equal(await response.text(), tsBody);
      assert.equal(waitUntilCount, 0, 'timestamp.json must not schedule D1 writes');
      assert.deepEqual(accessedHeaders, [], 'timestamp.json must not inspect any client headers');

      const { req: headReq } = createZeroPiiRequest(`https://minnex.app/updates/${app}/timestamp.json`, { method: 'HEAD' });
      const { response: headRes } = await invokeUpdates(headReq, { env });
      assert.equal(headRes.status, 200);
      assert.equal(headRes.headers.get('content-type'), 'application/json; charset=utf-8');
      assert.equal(headRes.headers.get('cache-control'), 'public, max-age=60, must-revalidate');
      assert.equal(headRes.headers.get('x-content-type-options'), 'nosniff');
      assert.equal(await headRes.text(), '');
    }

    // ASSETS.fetch must receive stripped query params and zero client headers
    for (const fetched of fetchedRequests) {
      assert.equal(fetched.search, '');
      assert.deepEqual(fetched.headerNames, []);
    }

    // Missing timestamp.json asset for valid app -> 404 with no-store
    {
      const { req } = createZeroPiiRequest('https://minnex.app/updates/calendar/timestamp.json');
      const { response } = await invokeUpdates(req, { env });
      assert.equal(response.status, 404);
      assert.equal(response.headers.get('cache-control'), 'no-store');
      assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
    }

    // Invalid app or root-level timestamp.json -> 404; non-GET/HEAD -> 405
    for (const url of [
      'https://minnex.app/updates/timestamp.json',
      'https://minnex.app/updates/unknown/timestamp.json',
      'https://minnex.app/updates/Photos/timestamp.json',
      'https://minnex.app/updates/photos/timestamp.json.sig',
    ]) {
      const { req } = createZeroPiiRequest(url);
      const { response } = await invokeUpdates(req, { env });
      assert.equal(response.status, 404, `expected 404 for ${url}`);
    }
    const { req: postReq } = createZeroPiiRequest('https://minnex.app/updates/photos/timestamp.json', { method: 'POST' });
    const { response: postRes } = await invokeUpdates(postReq, { env });
    assert.equal(postRes.status, 405);
    assert.equal(postRes.headers.get('allow'), 'GET, HEAD');

    assert.equal(calls.length, 0, 'timestamp.json requests must never write to D1');
  } finally {
    db.close();
  }
});

// ---------------------------------------------------------------------------
// 2. Strict §5.2 Validation, SQLi / High-Cardinality Dropping & Traversal Rejection
// ---------------------------------------------------------------------------

test('strictly drops SQLi, high-cardinality v/from/target/initial, and :standalone on non-node apps', async () => {
  const { db, binding, calls } = createSqliteD1Binding();
  try {
    const { ASSETS } = createMockAssets({
      '/updates/photos/minnex-update.json': '{"format":"minnex.update-feed/1"}',
      '/updates/study/minnex-update.json': '{"format":"minnex.update-feed/1"}',
      '/updates/node/minnex-update.json': '{"format":"minnex.update-feed/1"}',
    });
    const env = { ASSETS, FLEET_DB: binding };

    const droppedCheckUrls = [
      // Missing params
      'https://minnex.app/updates/photos/minnex-update.json',
      'https://minnex.app/updates/photos/minnex-update.json?v=0.9.7',
      'https://minnex.app/updates/photos/minnex-update.json?target=osx-arm64',
      // SQLi & high-cardinality versions
      "https://minnex.app/updates/photos/minnex-update.json?v=0.9.7';DROP+TABLE+daily_active_checks;--&target=osx-arm64&initial=0",
      'https://minnex.app/updates/photos/minnex-update.json?v=0.9.7+uuid1234&target=osx-arm64&initial=0',
      'https://minnex.app/updates/photos/minnex-update.json?v=0.9.7-toolongprerelease17&target=osx-arm64&initial=0',
      'https://minnex.app/updates/photos/minnex-update.json?v=1000.0.0&target=osx-arm64&initial=0',
      'https://minnex.app/updates/photos/minnex-update.json?v=v0.9.7&target=osx-arm64&initial=0',
      'https://minnex.app/updates/photos/minnex-update.json?v=0.9.7-RC.1&target=osx-arm64&initial=0',
      // Invalid targets & :standalone on non-node apps
      'https://minnex.app/updates/photos/minnex-update.json?v=0.9.7&target=linux-x64:standalone&initial=0',
      'https://minnex.app/updates/study/minnex-update.json?v=0.9.1&target=osx-arm64:standalone&initial=0',
      'https://minnex.app/updates/node/minnex-update.json?v=0.9.1&target=freebsd-x64:standalone&initial=0',
      'https://minnex.app/updates/photos/minnex-update.json?v=0.9.7&target=osx-arm64;DROP&initial=0',
      // Invalid initial values
      'https://minnex.app/updates/photos/minnex-update.json?v=0.9.7&target=osx-arm64&initial=2',
      'https://minnex.app/updates/photos/minnex-update.json?v=0.9.7&target=osx-arm64&initial=-1',
      'https://minnex.app/updates/photos/minnex-update.json?v=0.9.7&target=osx-arm64&initial=true',
      'https://minnex.app/updates/photos/minnex-update.json?v=0.9.7&target=osx-arm64&initial=',
      'https://minnex.app/updates/photos/minnex-update.json?v=0.9.7&target=osx-arm64&initial=01',
    ];

    for (const url of droppedCheckUrls) {
      const { req } = createZeroPiiRequest(url);
      const { response } = await invokeUpdates(req, { env });
      assert.equal(response.status, 200, `feed must still serve 200 for ${url}`);
    }
    assert.equal(calls.length, 0, 'all malformed/adversarial check params must be silently dropped from D1');

    // Invalid from/target on valid download redirect must still 302 but drop D1 write
    const droppedTransitionUrls = [
      'https://minnex.app/updates/photos/download/0.9.8/Minnex.Photos-0.9.8-macos-arm64.zip',
      "https://minnex.app/updates/photos/download/0.9.8/Minnex.Photos-0.9.8-macos-arm64.zip?from=0.9.7';DROP&target=osx-arm64",
      'https://minnex.app/updates/photos/download/0.9.8/Minnex.Photos-0.9.8-macos-arm64.zip?from=0.9.7&target=linux-x64:standalone',
      'https://minnex.app/updates/photos/download/0.9.8/Minnex.Photos-0.9.8-macos-arm64.zip?from=0.9.7',
    ];
    for (const url of droppedTransitionUrls) {
      const { req } = createZeroPiiRequest(url);
      const { response } = await invokeUpdates(req, { env });
      assert.equal(response.status, 302);
    }
    assert.equal(calls.length, 0, 'invalid transition query params must never write to D1');
  } finally {
    db.close();
  }
});

test('rejects unknown apps with 404, path traversal / invalid files / invalid versions with 400, and non-GET/HEAD with 405', async () => {
  const { db, binding, calls } = createSqliteD1Binding();
  try {
    const { ASSETS } = createMockAssets({});
    const env = { ASSETS, FLEET_DB: binding };

    // Unknown apps -> 404
    for (const url of [
      'https://minnex.app/updates/unknown/minnex-update.json',
      'https://minnex.app/updates/Photos/minnex-update.json',
      'https://minnex.app/updates/unknown/download/0.9.8/app.zip',
      'https://minnex.app/updates/photos/evil.yml',
      'https://minnex.app/updates/photos/latest-windows.yml',
      'https://minnex.app/updates/',
    ]) {
      const { req } = createZeroPiiRequest(url);
      const { response } = await invokeUpdates(req, { env });
      assert.equal(response.status, 404, `expected 404 for ${url}`);
    }

    // Path traversal, encoded slashes, bad extensions, bad semver -> 400 (zero Location!)
    for (const url of [
      'https://minnex.app/updates/photos/download/0.9.8/..%2Fsecret.zip',
      'https://minnex.app/updates/photos/download/0.9.8/%2e%2e%2fsecret.zip',
      'https://minnex.app/updates/photos/download/0.9.8/../../minnex-update.json',
      'https://minnex.app/updates/photos/download/0.9.8/sub%5Cevil.exe',
      'https://minnex.app/updates/photos/download/0.9.8/Minnex..Photos.zip',
      'https://minnex.app/updates/photos/download/0.9.8/.hidden.zip',
      'https://minnex.app/updates/photos/download/0.9.8/.zip',
      'https://minnex.app/updates/photos/download/0.9.8/payload.sh',
      'https://minnex.app/updates/photos/download/0.9.8/index.html',
      'https://minnex.app/updates/photos/download/latest/Minnex.Photos-0.9.8.zip',
      'https://minnex.app/updates/photos/download/vv0.9.8/Minnex.Photos-0.9.8.zip',
      'https://minnex.app/updates/photos/download/1000.0.0/Minnex.Photos-1000.0.0.zip',
    ]) {
      const { req } = createZeroPiiRequest(url);
      const { response } = await invokeUpdates(req, { env });
      assert.equal(response.status, 400, `expected 400 for ${url}`);
      assert.equal(response.headers.get('location'), null, `must never redirect for ${url}`);
    }

    // Non-GET/HEAD -> 405
    for (const method of ['POST', 'PUT', 'DELETE', 'PATCH']) {
      const { req } = createZeroPiiRequest('https://minnex.app/updates/photos/minnex-update.json', { method });
      const { response } = await invokeUpdates(req, { env });
      assert.equal(response.status, 405);
      assert.equal(response.headers.get('allow'), 'GET, HEAD');
    }

    assert.equal(calls.length, 0);
  } finally {
    db.close();
  }
});

// ---------------------------------------------------------------------------
// 3. Exact D1 Upsert Accuracy, Unbound FLEET_DB No-Op & 302 Range Redirects
// ---------------------------------------------------------------------------

test('increments daily_active_checks and daily_update_transitions accurately in real SQLite WITHOUT ROWID schema', async () => {
  const { db, binding, calls } = createSqliteD1Binding();
  try {
    const { ASSETS } = createMockAssets({
      '/updates/photos/minnex-update.json': '{"format":"minnex.update-feed/1"}',
      '/updates/node/minnex-update.json': '{"format":"minnex.update-feed/1"}',
    });
    const env = { ASSETS, FLEET_DB: binding };
    const fixedNow = () => new Date('2027-01-15T18:30:00Z');

    // 3 repeat checks + 1 initial check for photos (including 1 via X-Minnex-* fallback headers + 1 omitting initial -> 0)
    await invokeUpdates(
      createZeroPiiRequest('https://minnex.app/updates/photos/minnex-update.json?v=0.9.7&target=osx-arm64&initial=0').req,
      { env, now: fixedNow },
    );
    await invokeUpdates(
      createZeroPiiRequest('https://minnex.app/updates/photos/minnex-update.json?v=0.9.7&target=osx-arm64').req,
      { env, now: fixedNow },
    );
    await invokeUpdates(
      createZeroPiiRequest('https://minnex.app/updates/photos/minnex-update.json', {
        headers: { 'X-Minnex-Version': '0.9.7', 'X-Minnex-Target': 'osx-arm64', 'X-Minnex-Initial': '0' },
      }).req,
      { env, now: fixedNow },
    );
    await invokeUpdates(
      createZeroPiiRequest('https://minnex.app/updates/photos/minnex-update.json?v=0.9.7&target=osx-arm64&initial=1').req,
      { env, now: fixedNow },
    );

    // 2 desktop-carried + 4 standalone checks for node
    for (let i = 0; i < 2; i += 1) {
      await invokeUpdates(
        createZeroPiiRequest('https://minnex.app/updates/node/minnex-update.json?v=0.9.1&target=linux-x64&initial=0').req,
        { env, now: fixedNow },
      );
    }
    for (let i = 0; i < 4; i += 1) {
      await invokeUpdates(
        createZeroPiiRequest('https://minnex.app/updates/node/minnex-update.json?v=0.9.1&target=linux-x64:standalone&initial=0').req,
        { env, now: fixedNow },
      );
    }

    // HEAD request must NOT increment counter
    await invokeUpdates(
      createZeroPiiRequest('https://minnex.app/updates/photos/minnex-update.json?v=0.9.7&target=osx-arm64&initial=0', {
        method: 'HEAD',
      }).req,
      { env, now: fixedNow },
    );

    // 5 upgrade transitions (mix of v0.9.8 and 0.9.8)
    for (let i = 0; i < 3; i += 1) {
      await invokeUpdates(
        createZeroPiiRequest(
          'https://minnex.app/updates/photos/download/0.9.8/Minnex.Photos-0.9.8-macos-arm64.zip?from=0.9.7&target=osx-arm64',
        ).req,
        { env, now: fixedNow },
      );
    }
    for (let i = 0; i < 2; i += 1) {
      await invokeUpdates(
        createZeroPiiRequest(
          'https://minnex.app/updates/photos/download/v0.9.8/Minnex.Photos-0.9.8-macos-arm64.zip?from=0.9.7&target=osx-arm64',
        ).req,
        { env, now: fixedNow },
      );
    }

    // Assert exact SQL strings used
    assert.ok(calls.some((c) => c.sql === ACTIVE_CHECK_SQL));
    assert.ok(calls.some((c) => c.sql === UPDATE_TRANSITION_SQL));

    const checkRows = db
      .prepare('SELECT day, app, version, target, initial_install, count FROM daily_active_checks ORDER BY app, target, initial_install')
      .all();
    assert.deepEqual(
      checkRows.map((r) => ({ ...r })),
      [
        { day: '2027-01-15', app: 'node', version: '0.9.1', target: 'linux-x64', initial_install: 0, count: 2 },
        { day: '2027-01-15', app: 'node', version: '0.9.1', target: 'linux-x64:standalone', initial_install: 0, count: 4 },
        { day: '2027-01-15', app: 'photos', version: '0.9.7', target: 'osx-arm64', initial_install: 0, count: 3 },
        { day: '2027-01-15', app: 'photos', version: '0.9.7', target: 'osx-arm64', initial_install: 1, count: 1 },
      ],
    );

    const transitionRows = db
      .prepare('SELECT day, app, from_version, to_version, target, count FROM daily_update_transitions')
      .all();
    assert.deepEqual(
      transitionRows.map((r) => ({ ...r })),
      [{ day: '2027-01-15', app: 'photos', from_version: '0.9.7', to_version: '0.9.8', target: 'osx-arm64', count: 5 }],
    );
  } finally {
    db.close();
  }
});

test('gracefully no-ops D1 counters when env.FLEET_DB is unbound and survives D1 runtime errors', async () => {
  const { ASSETS } = createMockAssets({
    '/updates/photos/minnex-update.json': '{"format":"minnex.update-feed/1"}',
  });

  // Unbound FLEET_DB
  const { response: feedRes, waitUntilCount } = await invokeUpdates(
    createZeroPiiRequest('https://minnex-app.pages.dev/updates/photos/minnex-update.json?v=0.9.7&target=osx-arm64&initial=1').req,
    { env: { ASSETS } },
  );
  assert.equal(feedRes.status, 200);
  assert.equal(waitUntilCount, 0);

  const { response: redirRes } = await invokeUpdates(
    createZeroPiiRequest(
      'https://minnex-app.pages.dev/updates/photos/download/0.9.8/Minnex.Photos-0.9.8-macos-arm64.zip?from=0.9.7&target=osx-arm64',
    ).req,
    { env: { ASSETS } },
  );
  assert.equal(redirRes.status, 302);

  // Failing FLEET_DB must never break feed delivery
  const brokenDb = {
    prepare() {
      return {
        bind() {
          return {
            async run() {
              throw new Error('simulated D1 outage');
            },
          };
        },
      };
    },
  };
  const { response: resilientRes } = await invokeUpdates(
    createZeroPiiRequest('https://minnex.app/updates/photos/minnex-update.json?v=0.9.7&target=osx-arm64&initial=0').req,
    { env: { ASSETS, FLEET_DB: brokenDb } },
  );
  assert.equal(resilientRes.status, 200);
});

test('returns exact 302 Found GitHub Releases CDN redirect URLs preserving Range across all supported artifact formats', async () => {
  const cases = [
    ['photos', '0.9.8', 'Minnex.Photos-0.9.8-macos-arm64.zip.blockmap', 'https://github.com/ZarK/minnex.photos/releases/download/v0.9.8/Minnex.Photos-0.9.8-macos-arm64.zip.blockmap'],
    ['photos', 'v0.9.8', 'Minnex.Photos-0.9.8-macos-arm64.zip', 'https://github.com/ZarK/minnex.photos/releases/download/v0.9.8/Minnex.Photos-0.9.8-macos-arm64.zip'],
    ['photos', '0.9.8', 'Minnex.Photos-0.9.8-windows-x64.exe', 'https://github.com/ZarK/minnex.photos/releases/download/v0.9.8/Minnex.Photos-0.9.8-windows-x64.exe'],
    ['photos', '0.9.8', 'Minnex.Photos-0.9.8-macos-arm64.dmg', 'https://github.com/ZarK/minnex.photos/releases/download/v0.9.8/Minnex.Photos-0.9.8-macos-arm64.dmg'],
    ['study', '0.9.2-rc.1', 'Minnex.Study-0.9.2-rc.1-linux-x64.AppImage', 'https://github.com/ZarK/minnex.study/releases/download/v0.9.2-rc.1/Minnex.Study-0.9.2-rc.1-linux-x64.AppImage'],
    ['study', '0.9.2', 'Minnex.Study-0.9.2-linux-x64.deb', 'https://github.com/ZarK/minnex.study/releases/download/v0.9.2/Minnex.Study-0.9.2-linux-x64.deb'],
    ['study', '0.9.2', 'Minnex.Study-0.9.2-linux-x64.rpm', 'https://github.com/ZarK/minnex.study/releases/download/v0.9.2/Minnex.Study-0.9.2-linux-x64.rpm'],
    ['study', '0.9.2', 'Minnex.Study-0.9.2-linux-x64.pkg.tar.zst', 'https://github.com/ZarK/minnex.study/releases/download/v0.9.2/Minnex.Study-0.9.2-linux-x64.pkg.tar.zst'],
    ['node', '0.9.2', 'minnex-node-0.9.2-linux-x64-standalone.tar.gz', 'https://github.com/ZarK/minnex.node/releases/download/v0.9.2/minnex-node-0.9.2-linux-x64-standalone.tar.gz'],
    ['node', 'v0.9.2', 'SHA256SUMS.txt', 'https://github.com/ZarK/minnex.node/releases/download/v0.9.2/SHA256SUMS.txt'],
  ];

  for (const [app, ver, file, expectedLocation] of cases) {
    assert.ok(ALLOWED_APPS.has(app));
    assert.ok(APP_REPOS[app]);
    const { req } = createZeroPiiRequest(`https://minnex.app/updates/${app}/download/${ver}/${file}`, {
      headers: { Range: 'bytes=0-65535' },
    });
    const { response } = await invokeUpdates(req, { env: {} });
    assert.equal(response.status, 302, `expected 302 for ${app}/${ver}/${file}`);
    assert.equal(response.headers.get('location'), expectedLocation);
    assert.equal(response.headers.get('cache-control'), 'public, max-age=300');
    assert.equal(response.headers.get('set-cookie'), null);
  }
});

// ---------------------------------------------------------------------------
// 4. Dual Ed25519 + ML-DSA-65 RFC 8785 JCS Feed Verifier
// ---------------------------------------------------------------------------

test('RFC 8785 JCS canonicalization and dual Ed25519 + ML-DSA-65 verification pass and fail closed on tampering/strip/revocation', () => {
  assert.equal(isNativeMlDsa65Supported(), true, 'Node 24 native ML-DSA-65 must be available');

  // RFC 8785 JCS checks (UTF-16 code unit ordering, -0 -> 0, undefined stripped, lone surrogate rejected)
  assert.equal(canonicalizeJcs({ b: 1, a: -0, Z: true, c: undefined }), '{"Z":true,"a":0,"b":1}');
  assert.throws(() => canonicalizeJcs({ bad: Number.NaN }), /non-finite/);
  assert.throws(() => canonicalizeJcs({ bad: '\ud800' }), /lone UTF-16 surrogates/);

  const bundle = buildSignedTestBundle();
  const anchors = [bundle.trustAnchor];

  // 1. Valid end-to-end verification (with signed revocations & detached .sig)
  const okRes = verifyUpdateFeed(bundle.feed, {
    expectedApp: 'photos',
    trustAnchors: anchors,
    revocations: bundle.revocations,
    minFeedSequence: 2,
  });
  assert.equal(okRes.ok, true);
  assert.equal(okRes.value.feed.feedSequence, 2);
  assert.equal(verifyDetachedSignatureFile(bundle.detachedSig, okRes.value.feed).ok, true);
  assert.equal(verifyUpdaterYamlAgainstFeed(bundle.latestMacYaml, okRes.value.feed, 'latest-mac.yml').ok, true);

  // 2. Unprovisioned trust anchor fails closed, and untrusted test keys fail against compiled Cold Root
  const unprovisionedAnchors = [
    {
      keyId: 'root-2027-v1',
      ed25519SpkiBase64: '',
      mldsa65SpkiBase64: '',
      notBefore: '2027-01-01T00:00:00.000Z',
      notAfter: '2036-12-29T00:00:00.000Z',
      provisioned: false,
    },
  ];
  const unprovisionedRes = verifyUpdateFeed(bundle.feed, { trustAnchors: unprovisionedAnchors });
  assert.equal(unprovisionedRes.ok, false);
  assert.equal(unprovisionedRes.code, 'unprovisioned_root_key');

  const wrongCompiledRootRes = verifyUpdateFeed(bundle.feed, { trustAnchors: COMPILED_COLD_ROOT_KEYS });
  assert.equal(wrongCompiledRootRes.ok, false);
  assert.equal(wrongCompiledRootRes.code, 'cert_ed25519_verification_failed');

  // 3. Payload tamper rejected
  const tamperedFeed = structuredClone(bundle.feed);
  tamperedFeed.releases[0].summary = 'Tampered release summary string.';
  const tamperedRes = verifyUpdateFeed(tamperedFeed, { trustAnchors: anchors });
  assert.equal(tamperedRes.ok, false);
  assert.equal(tamperedRes.code, 'feed_ed25519_verification_failed');

  // 4. Single-signature strip: missing ML-DSA-65 rejected
  const strippedPq = structuredClone(bundle.feed);
  delete strippedPq.signatures.mldsa65;
  assert.equal(verifyUpdateFeed(strippedPq, { trustAnchors: anchors }).ok, false);
  assert.equal(verifyHybridDocument(DOMAIN_UPDATE_FEED, strippedPq, bundle.releasePair.publicKeys).code, 'missing_signature_algorithm');

  // 5. Single-signature strip: missing Ed25519 rejected
  const strippedEd = structuredClone(bundle.feed);
  delete strippedEd.signatures.ed25519;
  assert.equal(verifyUpdateFeed(strippedEd, { trustAnchors: anchors }).ok, false);

  // 6. Corrupted ML-DSA-65 bit with VALID Ed25519 MUST fail closed (strict logical AND)
  const badPqFeed = structuredClone(bundle.feed);
  const pqBuf = Buffer.from(badPqFeed.signatures.mldsa65, 'base64');
  pqBuf[0] ^= 0x01;
  badPqFeed.signatures.mldsa65 = pqBuf.toString('base64');
  const badPqRes = verifyUpdateFeed(badPqFeed, { trustAnchors: anchors });
  assert.equal(badPqRes.ok, false);
  assert.equal(badPqRes.code, 'feed_mldsa65_verification_failed');

  // 7. Corrupted Ed25519 bit with VALID ML-DSA-65 MUST fail closed
  const badEdFeed = structuredClone(bundle.feed);
  const edBuf = Buffer.from(badEdFeed.signatures.ed25519, 'base64');
  edBuf[0] ^= 0x01;
  badEdFeed.signatures.ed25519 = edBuf.toString('base64');
  const badEdRes = verifyUpdateFeed(badEdFeed, { trustAnchors: anchors });
  assert.equal(badEdRes.ok, false);
  assert.equal(badEdRes.code, 'feed_ed25519_verification_failed');

  // 8. Revoked release key rejected
  const revokedBundle = buildSignedTestBundle({
    rootPair: bundle.rootPair,
    releasePair: bundle.releasePair,
    revocationSequence: 2,
    revokedKeys: [{ keyId: 'release-2027-v1', revokedAt: '2027-01-20T00:00:00Z', reason: 'key_compromise' }],
  });
  const revokedRes = verifyUpdateFeed(bundle.feed, {
    trustAnchors: anchors,
    revocations: revokedBundle.revocations,
  });
  assert.equal(revokedRes.ok, false);
  assert.equal(revokedRes.code, 'release_key_revoked');

  // 9. Expired signing certificate rejected (both at publishedAt and at wall-clock now)
  const expiredAtPublishBundle = buildSignedTestBundle({
    publishedAt: '2028-02-01T00:00:00Z',
    certNotBefore: '2027-01-01T00:00:00Z',
    certNotAfter: '2027-12-31T23:59:59Z',
    rootNotBefore: '2027-01-01T00:00:00Z',
    rootNotAfter: '2037-01-01T00:00:00Z',
  });
  const expiredAtPublishRes = verifyUpdateFeed(expiredAtPublishBundle.feed, {
    trustAnchors: [expiredAtPublishBundle.trustAnchor],
    now: '2028-02-01T12:00:00Z',
  });
  assert.equal(expiredAtPublishRes.ok, false);
  assert.equal(expiredAtPublishRes.code, 'cert_outside_validity_window');

  // 10. Sequence rollback & app mismatch rejected
  assert.equal(verifyUpdateFeed(bundle.feed, { trustAnchors: anchors, minFeedSequence: 3 }).code, 'feed_sequence_rollback');
  assert.equal(verifyUpdateFeed(bundle.feed, { trustAnchors: anchors, expectedApp: 'study' }).code, 'feed_app_mismatch');
  assert.equal(verifyRevocationList(bundle.revocations, { trustAnchors: anchors, minSequence: 5 }).code, 'revocation_sequence_rollback');

  // 11. Tampered YAML manifest rejected against verified feed
  const badYaml = bundle.latestMacYaml.replace(bundle.zipSha512, 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=');
  assert.equal(verifyUpdaterYamlAgainstFeed(badYaml, okRes.value.feed, 'latest-mac.yml').code, 'yaml_sha512_mismatch');

  // 12. Standalone CLI verify-update-feed.mjs round-trip (revocations required by default, optional --timestamp)
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'minnex-verify-cli-'));
  try {
    const feedPath = path.join(tmpDir, 'minnex-update.json');
    const sigPath = path.join(tmpDir, 'minnex-update.json.sig');
    const anchorPath = path.join(tmpDir, 'anchor.json');
    const revPath = path.join(tmpDir, 'revocations.json');
    const tsPath = path.join(tmpDir, 'timestamp.json');
    fs.writeFileSync(feedPath, bundle.feedRawText);
    fs.writeFileSync(sigPath, JSON.stringify(bundle.detachedSig, null, 2));
    fs.writeFileSync(anchorPath, JSON.stringify(bundle.trustAnchor, null, 2));
    fs.writeFileSync(revPath, bundle.revocationsRawText);
    fs.writeFileSync(tsPath, bundle.timestampRawText);

    // 12a. Missing --revocations MUST fail closed by default
    assert.throws(
      () =>
        execFileSync(
          process.execPath,
          [VERIFY_SCRIPT, '--feed', feedPath, '--app', 'photos', '--trust-anchor', anchorPath],
          { encoding: 'utf8', stdio: 'pipe' },
        ),
      /--revocations <path> is required/,
    );

    // 12b. Explicit --allow-without-revocations-for-test allows offline feed-only test
    const noRevOut = execFileSync(
      process.execPath,
      [
        VERIFY_SCRIPT,
        '--feed',
        feedPath,
        '--app',
        'photos',
        '--trust-anchor',
        anchorPath,
        '--allow-without-revocations-for-test',
      ],
      { encoding: 'utf8' },
    );
    assert.match(noRevOut, /OK: verified photos feedSequence=2/);

    // 12c. --timestamp without --revocations MUST fail even with --allow-without-revocations-for-test
    assert.throws(
      () =>
        execFileSync(
          process.execPath,
          [
            VERIFY_SCRIPT,
            '--feed',
            feedPath,
            '--app',
            'photos',
            '--trust-anchor',
            anchorPath,
            '--timestamp',
            tsPath,
            '--allow-without-revocations-for-test',
          ],
          { encoding: 'utf8', stdio: 'pipe' },
        ),
      /--revocations <path> is required when verifying --timestamp/,
    );

    // 12d. Full --feed + --revocations + --timestamp + --sig succeeds
    const out = execFileSync(
      process.execPath,
      [
        VERIFY_SCRIPT,
        '--feed',
        feedPath,
        '--app',
        'photos',
        '--trust-anchor',
        anchorPath,
        '--revocations',
        revPath,
        '--timestamp',
        tsPath,
        '--sig',
        sigPath,
      ],
      { encoding: 'utf8' },
    );
    assert.match(out, /OK: verified photos feedSequence=2 timestampSequence=1/);

    // 12e. Raw byte mismatch on feed (1 trailing space) fails closed under --timestamp
    const alteredFeedPath = path.join(tmpDir, 'minnex-update-whitespace.json');
    fs.writeFileSync(alteredFeedPath, `${bundle.feedRawText} `);
    assert.throws(
      () =>
        execFileSync(
          process.execPath,
          [
            VERIFY_SCRIPT,
            '--feed',
            alteredFeedPath,
            '--app',
            'photos',
            '--trust-anchor',
            anchorPath,
            '--revocations',
            revPath,
            '--timestamp',
            tsPath,
          ],
          { encoding: 'utf8', stdio: 'pipe' },
        ),
      /timestamp_feed_size_mismatch/,
    );

    // 12f. Raw byte mismatch on revocations fails closed under --timestamp
    const alteredRevPath = path.join(tmpDir, 'revocations-whitespace.json');
    fs.writeFileSync(alteredRevPath, `${bundle.revocationsRawText}\n`);
    assert.throws(
      () =>
        execFileSync(
          process.execPath,
          [
            VERIFY_SCRIPT,
            '--feed',
            feedPath,
            '--app',
            'photos',
            '--trust-anchor',
            anchorPath,
            '--revocations',
            alteredRevPath,
            '--timestamp',
            tsPath,
          ],
          { encoding: 'utf8', stdio: 'pipe' },
        ),
      /timestamp_revocations_size_mismatch/,
    );

    // 12g. Expired timestamp.json fails CLI at real wall-clock now
    const expiredTsBundle = buildSignedTestBundle({
      app: 'photos',
      rootPair: bundle.rootPair,
      releasePair: bundle.releasePair,
      timestampPair: bundle.timestampPair,
      timestampPublishedAt: new Date(Date.now() - 8 * 86_400_000).toISOString(),
      timestampExpiresAt: new Date(Date.now() - 60_000).toISOString(),
    });
    const expFeedPath = path.join(tmpDir, 'exp-feed.json');
    const expRevPath = path.join(tmpDir, 'exp-rev.json');
    const expTsPath = path.join(tmpDir, 'exp-ts.json');
    fs.writeFileSync(expFeedPath, expiredTsBundle.feedRawText);
    fs.writeFileSync(expRevPath, expiredTsBundle.revocationsRawText);
    fs.writeFileSync(expTsPath, expiredTsBundle.timestampRawText);
    assert.throws(
      () =>
        execFileSync(
          process.execPath,
          [
            VERIFY_SCRIPT,
            '--feed',
            expFeedPath,
            '--app',
            'photos',
            '--trust-anchor',
            anchorPath,
            '--revocations',
            expRevPath,
            '--timestamp',
            expTsPath,
          ],
          { encoding: 'utf8', stdio: 'pipe' },
        ),
      /timestamp_expired/,
    );

    // 12h. Timestamp cert signing feed fails CLI with cert_wrong_purpose
    const wrongPurposeCliBundle = buildSignedTestBundle({
      app: 'photos',
      rootPair: bundle.rootPair,
      releaseKeyId: 'timestamp-2027-v1',
      certPurpose: 'update-timestamp-signing',
    });
    const wpFeedPath = path.join(tmpDir, 'wp-feed.json');
    const wpRevPath = path.join(tmpDir, 'wp-rev.json');
    fs.writeFileSync(wpFeedPath, wrongPurposeCliBundle.feedRawText);
    fs.writeFileSync(wpRevPath, wrongPurposeCliBundle.revocationsRawText);
    assert.throws(
      () =>
        execFileSync(
          process.execPath,
          [
            VERIFY_SCRIPT,
            '--feed',
            wpFeedPath,
            '--app',
            'photos',
            '--trust-anchor',
            anchorPath,
            '--revocations',
            wpRevPath,
          ],
          { encoding: 'utf8', stdio: 'pipe' },
        ),
      /cert_wrong_purpose/,
    );

    // 12i. Revoked timestamp signing key fails CLI with release_key_revoked
    const revokedTsKeyBundle = buildSignedTestBundle({
      app: 'photos',
      rootPair: bundle.rootPair,
      releasePair: bundle.releasePair,
      timestampPair: bundle.timestampPair,
      revokedKeys: [
        { keyId: 'timestamp-2027-v1', revokedAt: new Date(Date.now() - 30_000).toISOString(), reason: 'key_compromise' },
      ],
    });
    const rtkFeedPath = path.join(tmpDir, 'rtk-feed.json');
    const rtkRevPath = path.join(tmpDir, 'rtk-rev.json');
    const rtkTsPath = path.join(tmpDir, 'rtk-ts.json');
    fs.writeFileSync(rtkFeedPath, revokedTsKeyBundle.feedRawText);
    fs.writeFileSync(rtkRevPath, revokedTsKeyBundle.revocationsRawText);
    fs.writeFileSync(rtkTsPath, revokedTsKeyBundle.timestampRawText);
    assert.throws(
      () =>
        execFileSync(
          process.execPath,
          [
            VERIFY_SCRIPT,
            '--feed',
            rtkFeedPath,
            '--app',
            'photos',
            '--trust-anchor',
            anchorPath,
            '--revocations',
            rtkRevPath,
            '--timestamp',
            rtkTsPath,
          ],
          { encoding: 'utf8', stdio: 'pipe' },
        ),
      /release_key_revoked/,
    );
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('minnex.update-timestamp/1 verification, cert purpose separation, wall-clock now expiry, and digest/sequence bindings', () => {
  const fixedNowMs = Date.parse('2027-03-10T12:00:00.000Z');
  const bundle = buildSignedTestBundle({
    app: 'photos',
    feedSequence: 5,
    revocationSequence: 2,
    timestampSequence: 9,
    nowMs: fixedNowMs,
    publishedAt: '2027-03-10T11:55:00.000Z',
    feedExpiresAt: '2027-04-09T11:55:00.000Z',
    revocationsPublishedAt: '2027-03-10T11:50:00.000Z',
    revocationsExpiresAt: '2027-04-09T11:50:00.000Z',
    rootNotBefore: '2027-01-01T00:00:00.000Z',
    rootNotAfter: '2036-12-29T00:00:00.000Z',
    certNotBefore: '2027-01-01T00:00:00.000Z',
    certNotAfter: '2027-06-01T00:00:00.000Z',
    timestampKeyId: 'timestamp-2027-v1',
    timestampCertPurpose: 'update-timestamp-signing',
    timestampPublishedAt: '2027-03-10T11:55:00.000Z',
    timestampExpiresAt: '2027-03-17T11:55:00.000Z',
  });
  const anchors = [bundle.trustAnchor];

  // 1. Valid timestamp signed by dedicated update-timestamp-signing cert passes
  const parsedTs = parseUpdateTimestampDocument(bundle.timestamp);
  assert.equal(parsedTs.format, UPDATE_TIMESTAMP_FORMAT);
  assert.equal(parsedTs.signingCert.purpose, 'update-timestamp-signing');
  assert.equal(parsedTs.signingCert.keyId, 'timestamp-2027-v1');

  const tsOk = verifyUpdateTimestamp(bundle.timestamp, {
    expectedApp: 'photos',
    trustAnchors: anchors,
    minTimestampSequence: 9,
    now: fixedNowMs,
  });
  assert.equal(tsOk.ok, true, tsOk.reason);
  assert.equal(tsOk.value.timestampSequence, 9);

  // 2. Valid timestamp signed by update-feed-signing cert ALSO passes
  const feedKeyTimestampBundle = buildSignedTestBundle({
    app: 'study',
    nowMs: fixedNowMs,
    timestampKeyId: 'release-2027-v1',
    timestampCertPurpose: 'update-feed-signing',
    timestampSequence: 3,
  });
  const feedKeyTsOk = verifyUpdateTimestamp(feedKeyTimestampBundle.timestamp, {
    expectedApp: 'study',
    trustAnchors: [feedKeyTimestampBundle.trustAnchor],
    minTimestampSequence: 3,
    now: fixedNowMs,
  });
  assert.equal(feedKeyTsOk.ok, true, feedKeyTsOk.reason);
  assert.equal(feedKeyTsOk.value.signingCert.purpose, 'update-feed-signing');

  // 3. Purpose separation: update-timestamp-signing cert MUST NOT sign minnex-update.json (cert_wrong_purpose),
  //    and direct verifyReleaseCertificate defaults to update-feed-signing (matching @tjalve/minnex-desktop)
  const wrongPurposeFeedBundle = buildSignedTestBundle({
    app: 'photos',
    nowMs: fixedNowMs,
    releaseKeyId: 'timestamp-2027-v1',
    certPurpose: 'update-timestamp-signing',
  });
  const wrongPurposeRes = verifyUpdateFeed(wrongPurposeFeedBundle.feed, {
    expectedApp: 'photos',
    trustAnchors: [wrongPurposeFeedBundle.trustAnchor],
    now: fixedNowMs,
  });
  assert.equal(wrongPurposeRes.ok, false);
  assert.equal(wrongPurposeRes.code, 'cert_wrong_purpose');

  const directTimestampCertDefault = verifyReleaseCertificate(bundle.timestampSigningCert, {
    trustAnchors: anchors,
    now: fixedNowMs,
  });
  assert.equal(directTimestampCertDefault.ok, false);
  assert.equal(directTimestampCertDefault.code, 'cert_wrong_purpose');

  const directTimestampCertExplicit = verifyReleaseCertificate(bundle.timestampSigningCert, {
    trustAnchors: anchors,
    now: fixedNowMs,
    allowedPurposes: ['update-timestamp-signing'],
  });
  assert.equal(directTimestampCertExplicit.ok, true, directTimestampCertExplicit.reason);

  const directFeedCertDefault = verifyReleaseCertificate(bundle.signingCert, {
    trustAnchors: anchors,
    now: fixedNowMs,
  });
  assert.equal(directFeedCertDefault.ok, true, directFeedCertDefault.reason);

  // 4. Timestamp validity span bounds: exact 14d passes, >14d and <=0 rejected
  const maxSpanBundle = buildSignedTestBundle({
    nowMs: fixedNowMs,
    timestampPublishedAt: '2027-03-10T11:55:00.000Z',
    timestampExpiresAt: new Date(Date.parse('2027-03-10T11:55:00.000Z') + MAX_TIMESTAMP_VALIDITY_MS).toISOString(),
  });
  assert.equal(
    verifyUpdateTimestamp(maxSpanBundle.timestamp, { trustAnchors: [maxSpanBundle.trustAnchor], now: fixedNowMs }).ok,
    true,
  );

  const overSpanBundle = buildSignedTestBundle({
    nowMs: fixedNowMs,
    timestampPublishedAt: '2027-03-10T11:55:00.000Z',
    timestampExpiresAt: new Date(Date.parse('2027-03-10T11:55:00.000Z') + MAX_TIMESTAMP_VALIDITY_MS + 1000).toISOString(),
  });
  assert.equal(
    verifyUpdateTimestamp(overSpanBundle.timestamp, { trustAnchors: [overSpanBundle.trustAnchor], now: fixedNowMs }).code,
    'invalid_timestamp_schema',
  );

  const zeroSpanBundle = buildSignedTestBundle({
    nowMs: fixedNowMs,
    timestampPublishedAt: '2027-03-10T11:55:00.000Z',
    timestampExpiresAt: '2027-03-10T11:55:00.000Z',
  });
  assert.equal(
    verifyUpdateTimestamp(zeroSpanBundle.timestamp, { trustAnchors: [zeroSpanBundle.trustAnchor], now: fixedNowMs }).code,
    'invalid_timestamp_schema',
  );

  // 5. Clock skew tolerance (5m on publishedAt / notBefore) and strict expiry at wall-clock now
  const skewOkBundle = buildSignedTestBundle({
    nowMs: fixedNowMs,
    certNotBefore: new Date(fixedNowMs + CLOCK_SKEW_TOLERANCE_MS - 10_000).toISOString(),
    certNotAfter: new Date(fixedNowMs + 60 * 86_400_000).toISOString(),
    publishedAt: new Date(fixedNowMs + CLOCK_SKEW_TOLERANCE_MS - 10_000).toISOString(),
    timestampPublishedAt: new Date(fixedNowMs + CLOCK_SKEW_TOLERANCE_MS - 10_000).toISOString(),
    timestampExpiresAt: new Date(fixedNowMs + 7 * 86_400_000).toISOString(),
  });
  assert.equal(
    verifyUpdateFeed(skewOkBundle.feed, { trustAnchors: [skewOkBundle.trustAnchor], now: fixedNowMs }).ok,
    true,
  );
  assert.equal(
    verifyUpdateTimestamp(skewOkBundle.timestamp, { trustAnchors: [skewOkBundle.trustAnchor], now: fixedNowMs }).ok,
    true,
  );

  const futureTsBundle = buildSignedTestBundle({
    nowMs: fixedNowMs,
    timestampPublishedAt: new Date(fixedNowMs + CLOCK_SKEW_TOLERANCE_MS + 60_000).toISOString(),
    timestampExpiresAt: new Date(fixedNowMs + 7 * 86_400_000).toISOString(),
  });
  assert.equal(
    verifyUpdateTimestamp(futureTsBundle.timestamp, { trustAnchors: [futureTsBundle.trustAnchor], now: fixedNowMs }).code,
    'timestamp_published_in_future',
  );

  const futureCertBundle = buildSignedTestBundle({
    nowMs: fixedNowMs,
    certNotBefore: new Date(fixedNowMs + CLOCK_SKEW_TOLERANCE_MS + 60_000).toISOString(),
    certNotAfter: new Date(fixedNowMs + 60 * 86_400_000).toISOString(),
    publishedAt: new Date(fixedNowMs + CLOCK_SKEW_TOLERANCE_MS + 60_000).toISOString(),
  });
  assert.equal(
    verifyReleaseCertificate(futureCertBundle.signingCert, {
      trustAnchors: [futureCertBundle.trustAnchor],
      now: fixedNowMs,
    }).code,
    'cert_outside_validity_window',
  );
  assert.equal(
    verifyUpdateFeed(futureCertBundle.feed, { trustAnchors: [futureCertBundle.trustAnchor], now: fixedNowMs }).code,
    'feed_published_in_future',
  );

  // 6. Expired timestamp.json, expired minnex-update.json, expired revocations.json at wall-clock now
  assert.equal(
    verifyUpdateTimestamp(bundle.timestamp, { trustAnchors: anchors, now: '2027-03-17T11:55:00.001Z' }).code,
    'timestamp_expired',
  );
  assert.equal(
    verifyUpdateFeed(bundle.feed, { trustAnchors: anchors, now: '2027-04-09T11:55:00.001Z' }).code,
    'feed_expired',
  );
  assert.equal(
    verifyRevocationList(bundle.revocations, { trustAnchors: anchors, now: '2027-04-09T11:50:00.001Z' }).code,
    'revocation_expired',
  );
  assert.equal(
    verifyUpdateFeed(bundle.feed, {
      trustAnchors: anchors,
      revocations: bundle.revocations,
      now: '2027-04-09T11:50:00.001Z',
    }).code,
    'revocation_expired',
  );

  // 7. Signing cert expired at wall-clock now even though feed.publishedAt WAS inside [notBefore, notAfter]
  const replayExpiredCertBundle = buildSignedTestBundle({
    nowMs: fixedNowMs,
    publishedAt: '2027-03-10T11:55:00.000Z',
    certNotBefore: '2027-01-01T00:00:00.000Z',
    certNotAfter: '2027-04-01T00:00:00.000Z',
    rootNotBefore: '2027-01-01T00:00:00.000Z',
    rootNotAfter: '2036-12-29T00:00:00.000Z',
  });
  assert.equal(
    verifyUpdateFeed(replayExpiredCertBundle.feed, {
      trustAnchors: [replayExpiredCertBundle.trustAnchor],
      now: '2027-04-01T00:00:01.000Z',
    }).code,
    'cert_outside_validity_window',
  );

  // 8. Cold Root expired at wall-clock now even though publishedAt WAS inside root validity window
  const expiredRootBundle = buildSignedTestBundle({
    nowMs: fixedNowMs,
    publishedAt: '2027-03-10T11:55:00.000Z',
    rootNotBefore: '2027-01-01T00:00:00.000Z',
    rootNotAfter: '2027-05-01T00:00:00.000Z',
    certNotBefore: '2027-01-01T00:00:00.000Z',
    certNotAfter: '2027-12-01T00:00:00.000Z',
  });
  assert.equal(
    verifyUpdateFeed(expiredRootBundle.feed, {
      trustAnchors: [expiredRootBundle.trustAnchor],
      now: '2027-05-01T00:00:01.000Z',
    }).code,
    'root_key_expired',
  );

  // 9. Timestamp rollback, app mismatch, revoked timestamp key, and signature corruption
  assert.equal(
    verifyUpdateTimestamp(bundle.timestamp, { trustAnchors: anchors, minTimestampSequence: 10, now: fixedNowMs }).code,
    'timestamp_sequence_rollback',
  );
  assert.equal(
    verifyUpdateTimestamp(bundle.timestamp, { trustAnchors: anchors, expectedApp: 'node', now: fixedNowMs }).code,
    'timestamp_app_mismatch',
  );
  assert.equal(
    verifyUpdateTimestamp(bundle.timestamp, {
      trustAnchors: anchors,
      revokedKeyIds: new Set(['timestamp-2027-v1']),
      now: fixedNowMs,
    }).code,
    'release_key_revoked',
  );
  const badTsPq = structuredClone(bundle.timestamp);
  const tsPqBuf = Buffer.from(badTsPq.signatures.mldsa65, 'base64');
  tsPqBuf[0] ^= 0x01;
  badTsPq.signatures.mldsa65 = tsPqBuf.toString('base64');
  assert.equal(
    verifyUpdateTimestamp(badTsPq, { trustAnchors: anchors, now: fixedNowMs }).code,
    'timestamp_mldsa65_verification_failed',
  );

  // 10. Timestamp digest / size / sequence bindings against feed & revocations
  assert.equal(
    verifyTimestampBindings(tsOk.value, {
      feedBytes: bundle.feedRawBytes,
      feed: bundle.feed,
      revocationsBytes: bundle.revocationsRawBytes,
      revocations: bundle.revocations,
    }).ok,
    true,
  );

  // Same length, 1 byte modified -> sha256 mismatch
  const sameLenBadFeedBytes = Buffer.from(bundle.feedRawBytes);
  sameLenBadFeedBytes[sameLenBadFeedBytes.length - 1] = 0x20;
  assert.equal(
    verifyTimestampBindings(tsOk.value, {
      feedBytes: sameLenBadFeedBytes,
      feed: bundle.feed,
      revocationsBytes: bundle.revocationsRawBytes,
      revocations: bundle.revocations,
    }).code,
    'timestamp_feed_sha256_mismatch',
  );

  // Different length -> size mismatch
  assert.equal(
    verifyTimestampBindings(tsOk.value, {
      feedBytes: Buffer.concat([bundle.feedRawBytes, Buffer.from(' ')]),
      feed: bundle.feed,
      revocationsBytes: bundle.revocationsRawBytes,
      revocations: bundle.revocations,
    }).code,
    'timestamp_feed_size_mismatch',
  );

  // Feed sequence mismatch
  assert.equal(
    verifyTimestampBindings(tsOk.value, {
      feedBytes: bundle.feedRawBytes,
      feed: { ...bundle.feed, feedSequence: 4 },
      revocationsBytes: bundle.revocationsRawBytes,
      revocations: bundle.revocations,
    }).code,
    'timestamp_feed_sequence_mismatch',
  );

  // Revocations sha256 / size / sequence mismatches
  const sameLenBadRevBytes = Buffer.from(bundle.revocationsRawBytes);
  sameLenBadRevBytes[sameLenBadRevBytes.length - 1] = 0x20;
  assert.equal(
    verifyTimestampBindings(tsOk.value, {
      feedBytes: bundle.feedRawBytes,
      feed: bundle.feed,
      revocationsBytes: sameLenBadRevBytes,
      revocations: bundle.revocations,
    }).code,
    'timestamp_revocations_sha256_mismatch',
  );
  assert.equal(
    verifyTimestampBindings(tsOk.value, {
      feedBytes: bundle.feedRawBytes,
      feed: bundle.feed,
      revocationsBytes: Buffer.concat([bundle.revocationsRawBytes, Buffer.from(' ')]),
      revocations: bundle.revocations,
    }).code,
    'timestamp_revocations_size_mismatch',
  );
  assert.equal(
    verifyTimestampBindings(tsOk.value, {
      feedBytes: bundle.feedRawBytes,
      feed: bundle.feed,
      revocationsBytes: bundle.revocationsRawBytes,
      revocations: { ...bundle.revocations, sequence: 1 },
    }).code,
    'timestamp_revocations_sequence_mismatch',
  );
});

test('compiled Phase 0 Cold Root trust anchor verifies on-disk public/updates/revocations.json (Ed25519 + ML-DSA-65)', () => {
  assert.equal(COMPILED_COLD_ROOT_KEYS.length, 1);
  const compiledRoot = COMPILED_COLD_ROOT_KEYS[0];
  assert.equal(compiledRoot.keyId, 'root-2027-v1');
  assert.equal(compiledRoot.notBefore, '2027-01-01T00:00:00.000Z');
  assert.equal(compiledRoot.notAfter, '2036-12-29T00:00:00.000Z');
  assert.equal(compiledRoot.provisioned, true);

  const revocationsPath = path.join(ROOT, 'public', 'updates', 'revocations.json');
  const revocationsDoc = JSON.parse(fs.readFileSync(revocationsPath, 'utf8'));

  const verifiedExplicit = verifyRevocationList(revocationsDoc, {
    trustAnchors: COMPILED_COLD_ROOT_KEYS,
    minSequence: 1,
  });
  assert.equal(verifiedExplicit.ok, true, verifiedExplicit.reason);
  assert.equal(verifiedExplicit.value.issuerRootKeyId, 'root-2027-v1');
  assert.equal(verifiedExplicit.value.sequence, 1);
  assert.deepEqual(verifiedExplicit.value.revokedKeys, []);

  // Default trustAnchors must also use COMPILED_COLD_ROOT_KEYS
  const verifiedDefault = verifyRevocationList(revocationsDoc, { minSequence: 1 });
  assert.equal(verifiedDefault.ok, true, verifiedDefault.reason);

  // Tampering payload or flipping either signature bit must fail closed against compiled root
  const tamperedPayload = structuredClone(revocationsDoc);
  tamperedPayload.sequence = 2;
  assert.equal(
    verifyRevocationList(tamperedPayload, { trustAnchors: COMPILED_COLD_ROOT_KEYS, minSequence: 1 }).code,
    'revocation_ed25519_verification_failed',
  );

  const flippedPq = structuredClone(revocationsDoc);
  const pqBytes = Buffer.from(flippedPq.signatures.mldsa65, 'base64');
  pqBytes[0] ^= 0x01;
  flippedPq.signatures.mldsa65 = pqBytes.toString('base64');
  assert.equal(
    verifyRevocationList(flippedPq, { trustAnchors: COMPILED_COLD_ROOT_KEYS, minSequence: 1 }).code,
    'revocation_mldsa65_verification_failed',
  );

  assert.equal(
    verifyRevocationList(revocationsDoc, { trustAnchors: COMPILED_COLD_ROOT_KEYS, minSequence: 2 }).code,
    'revocation_sequence_rollback',
  );

  // Wall-clock root validity checks against live sequence-1 revocations.json
  assert.equal(
    verifyRevocationList(revocationsDoc, {
      trustAnchors: COMPILED_COLD_ROOT_KEYS,
      minSequence: 1,
      now: '2036-12-30T00:00:00.000Z',
    }).code,
    'root_key_expired',
  );
  assert.equal(
    verifyRevocationList(revocationsDoc, {
      trustAnchors: COMPILED_COLD_ROOT_KEYS,
      minSequence: 1,
      now: '2026-12-31T23:00:00.000Z',
    }).code,
    'revocation_published_in_future',
  );
});

// ---------------------------------------------------------------------------
// 5. Release Sync Signed Feed Enforcement (`scripts/sync-github-release.mjs`)
// ---------------------------------------------------------------------------

test('sync-github-release verifies dual-signed minnex-update.json and latest*.yml before publishing to public/updates/<app>/', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'minnex-sync-feed-'));
  try {
    const assetsDir = path.join(tmpDir, 'assets');
    const updatesDir = path.join(tmpDir, 'public-updates');
    fs.mkdirSync(assetsDir, { recursive: true });
    fs.mkdirSync(updatesDir, { recursive: true });

    const bundle = buildSignedTestBundle({ app: 'photos', version: '0.9.8', feedSequence: 2, timestampSequence: 2 });
    const revPath = path.join(updatesDir, 'revocations.json');
    const anchorPath = path.join(tmpDir, 'anchor.json');
    fs.writeFileSync(revPath, bundle.revocationsRawText);
    fs.writeFileSync(anchorPath, JSON.stringify(bundle.trustAnchor, null, 2));

    fs.writeFileSync(path.join(assetsDir, 'minnex-update.json'), bundle.feedRawText);
    fs.writeFileSync(path.join(assetsDir, 'minnex-update.json.sig'), `${JSON.stringify(bundle.detachedSig, null, 2)}\n`);
    fs.writeFileSync(path.join(assetsDir, 'timestamp.json'), bundle.timestampRawText);
    fs.writeFileSync(path.join(assetsDir, 'latest-mac.yml'), bundle.latestMacYaml);

    const releasePayload = {
      tag_name: 'v0.9.8',
      prerelease: false,
      published_at: bundle.feed.publishedAt,
      html_url: 'https://github.com/ZarK/minnex.photos/releases/tag/v0.9.8',
      assets: [
        {
          name: 'Minnex.Photos-0.9.8-macos-arm64.dmg',
          size: 330_000_000,
          browser_download_url: 'https://github.com/ZarK/minnex.photos/releases/download/v0.9.8/Minnex.Photos-0.9.8-macos-arm64.dmg',
        },
        {
          name: 'minnex-update.json',
          size: bundle.feedRawBytes.length,
          browser_download_url: 'https://github.com/ZarK/minnex.photos/releases/download/v0.9.8/minnex-update.json',
        },
        {
          name: 'minnex-update.json.sig',
          size: 4600,
          browser_download_url: 'https://github.com/ZarK/minnex.photos/releases/download/v0.9.8/minnex-update.json.sig',
        },
        {
          name: 'timestamp.json',
          size: Buffer.byteLength(bundle.timestampRawText, 'utf8'),
          browser_download_url: 'https://github.com/ZarK/minnex.photos/releases/download/v0.9.8/timestamp.json',
        },
        {
          name: 'latest-mac.yml',
          size: 300,
          browser_download_url: 'https://github.com/ZarK/minnex.photos/releases/download/v0.9.8/latest-mac.yml',
        },
      ],
    };

    // Valid sync writes all 4 verified edge files preserving exact raw bytes for timestamp binding
    const res = await syncUpdateFeedArtifacts(releasePayload, {
      app: 'photos',
      updatesDir,
      trustAnchors: [bundle.trustAnchor],
      explicitTrustAnchors: true,
      assetsDir,
    });
    assert.equal(res.synced, true);
    assert.equal(res.feedSequence, 2);
    assert.equal(res.timestampSequence, 2);
    assert.equal(res.filesWritten.length, 4);
    assert.equal(fs.readFileSync(path.join(updatesDir, 'photos', 'minnex-update.json'), 'utf8'), bundle.feedRawText);
    assert.equal(fs.readFileSync(path.join(updatesDir, 'photos', 'timestamp.json'), 'utf8'), bundle.timestampRawText);
    assert.ok(fs.existsSync(path.join(updatesDir, 'photos', 'minnex-update.json.sig')));
    assert.ok(fs.existsSync(path.join(updatesDir, 'photos', 'latest-mac.yml')));

    // Timestamp sequence rollback rejected (timestampSequence 1 < existing 2)
    const rolledBackTimestamp = signTestDoc(
      DOMAIN_UPDATE_TIMESTAMP,
      {
        ...bundle.timestamp,
        timestampSequence: 1,
      },
      bundle.timestampPair,
    );
    const tsRollbackDir = path.join(tmpDir, 'assets-ts-rollback');
    fs.mkdirSync(tsRollbackDir, { recursive: true });
    fs.writeFileSync(path.join(tsRollbackDir, 'minnex-update.json'), bundle.feedRawText);
    fs.writeFileSync(path.join(tsRollbackDir, 'minnex-update.json.sig'), JSON.stringify(bundle.detachedSig));
    fs.writeFileSync(path.join(tsRollbackDir, 'timestamp.json'), `${JSON.stringify(rolledBackTimestamp, null, 2)}\n`);
    fs.writeFileSync(path.join(tsRollbackDir, 'latest-mac.yml'), bundle.latestMacYaml);
    await assert.rejects(
      syncUpdateFeedArtifacts(releasePayload, {
        app: 'photos',
        updatesDir,
        trustAnchors: [bundle.trustAnchor],
        explicitTrustAnchors: true,
        assetsDir: tsRollbackDir,
      }),
      /timestamp_sequence_rollback/,
    );

    // Mismatched timestamp.json (bound to different feed bytes) fails sync and writes NOTHING to fresh dir
    const mismatchUpdatesDir = path.join(tmpDir, 'mismatch-updates');
    const mismatchAssetsDir = path.join(tmpDir, 'mismatch-assets');
    fs.mkdirSync(mismatchUpdatesDir, { recursive: true });
    fs.mkdirSync(mismatchAssetsDir, { recursive: true });
    fs.writeFileSync(path.join(mismatchUpdatesDir, 'revocations.json'), bundle.revocationsRawText);
    fs.writeFileSync(path.join(mismatchAssetsDir, 'minnex-update.json'), `${bundle.feedRawText} `);
    fs.writeFileSync(path.join(mismatchAssetsDir, 'minnex-update.json.sig'), JSON.stringify(bundle.detachedSig));
    fs.writeFileSync(path.join(mismatchAssetsDir, 'timestamp.json'), bundle.timestampRawText);
    fs.writeFileSync(path.join(mismatchAssetsDir, 'latest-mac.yml'), bundle.latestMacYaml);
    await assert.rejects(
      syncUpdateFeedArtifacts(releasePayload, {
        app: 'photos',
        updatesDir: mismatchUpdatesDir,
        trustAnchors: [bundle.trustAnchor],
        explicitTrustAnchors: true,
        assetsDir: mismatchAssetsDir,
      }),
      /timestamp_feed_size_mismatch/,
    );
    assert.equal(fs.existsSync(path.join(mismatchUpdatesDir, 'photos', 'minnex-update.json')), false);
    assert.equal(fs.existsSync(path.join(mismatchUpdatesDir, 'photos', 'timestamp.json')), false);

    // requireSignedFeed: true MUST fail closed when revocations.json OR timestamp.json is absent
    const strictNoRevUpdatesDir = path.join(tmpDir, 'strict-no-rev-updates');
    fs.mkdirSync(strictNoRevUpdatesDir, { recursive: true });
    await assert.rejects(
      syncUpdateFeedArtifacts(releasePayload, {
        app: 'photos',
        updatesDir: strictNoRevUpdatesDir,
        trustAnchors: [bundle.trustAnchor],
        explicitTrustAnchors: true,
        assetsDir,
        requireSignedFeed: true,
      }),
      /Verified revocations\.json is required/,
    );
    assert.equal(fs.existsSync(path.join(strictNoRevUpdatesDir, 'photos', 'minnex-update.json')), false);

    const strictNoTsUpdatesDir = path.join(tmpDir, 'strict-no-ts-updates');
    fs.mkdirSync(strictNoTsUpdatesDir, { recursive: true });
    fs.writeFileSync(path.join(strictNoTsUpdatesDir, 'revocations.json'), bundle.revocationsRawText);
    const releaseWithoutTimestamp = {
      ...releasePayload,
      assets: releasePayload.assets.filter((a) => a.name !== 'timestamp.json'),
    };
    await assert.rejects(
      syncUpdateFeedArtifacts(releaseWithoutTimestamp, {
        app: 'photos',
        updatesDir: strictNoTsUpdatesDir,
        trustAnchors: [bundle.trustAnchor],
        explicitTrustAnchors: true,
        assetsDir,
        requireSignedFeed: true,
      }),
      /does not include signed timestamp\.json asset/,
    );
    assert.equal(fs.existsSync(path.join(strictNoTsUpdatesDir, 'photos', 'minnex-update.json')), false);

    // Idempotent re-sync of identical bytes at same sequence succeeds (with requireSignedFeed: true)
    const idempotentRes = await syncUpdateFeedArtifacts(releasePayload, {
      app: 'photos',
      updatesDir,
      trustAnchors: [bundle.trustAnchor],
      explicitTrustAnchors: true,
      assetsDir,
      requireSignedFeed: true,
    });
    assert.equal(idempotentRes.synced, true);
    assert.equal(idempotentRes.feedSequence, 2);
    assert.equal(idempotentRes.timestampSequence, 2);

    // Anti-equivocation: conflicting valid feed at SAME feedSequence (2) MUST reject with feed_equivocation
    const equivocatingFeedBundle = buildSignedTestBundle({
      app: 'photos',
      version: '0.9.8',
      feedSequence: 2,
      timestampSequence: 3,
      publishedAt: new Date(Date.parse(bundle.feed.publishedAt) + 1000).toISOString(),
      rootPair: bundle.rootPair,
      releasePair: bundle.releasePair,
      timestampPair: bundle.timestampPair,
    });
    const equivFeedDir = path.join(tmpDir, 'assets-equiv-feed');
    fs.mkdirSync(equivFeedDir, { recursive: true });
    fs.writeFileSync(path.join(equivFeedDir, 'minnex-update.json'), equivocatingFeedBundle.feedRawText);
    fs.writeFileSync(path.join(equivFeedDir, 'minnex-update.json.sig'), JSON.stringify(equivocatingFeedBundle.detachedSig));
    fs.writeFileSync(path.join(equivFeedDir, 'timestamp.json'), equivocatingFeedBundle.timestampRawText);
    fs.writeFileSync(path.join(equivFeedDir, 'latest-mac.yml'), equivocatingFeedBundle.latestMacYaml);
    await assert.rejects(
      syncUpdateFeedArtifacts(releasePayload, {
        app: 'photos',
        updatesDir,
        trustAnchors: [bundle.trustAnchor],
        explicitTrustAnchors: true,
        assetsDir: equivFeedDir,
        requireSignedFeed: true,
      }),
      /feed_equivocation/,
    );
    assert.equal(fs.readFileSync(path.join(updatesDir, 'photos', 'minnex-update.json'), 'utf8'), bundle.feedRawText);

    // Anti-equivocation: conflicting valid timestamp at SAME timestampSequence (2) MUST reject with timestamp_equivocation
    const conflictingTimestamp = signTestDoc(
      DOMAIN_UPDATE_TIMESTAMP,
      {
        ...bundle.timestamp,
        expiresAt: new Date(Date.parse(bundle.timestamp.expiresAt) - 60_000).toISOString(),
      },
      bundle.timestampPair,
    );
    const equivTsDir = path.join(tmpDir, 'assets-equiv-ts');
    fs.mkdirSync(equivTsDir, { recursive: true });
    fs.writeFileSync(path.join(equivTsDir, 'minnex-update.json'), bundle.feedRawText);
    fs.writeFileSync(path.join(equivTsDir, 'minnex-update.json.sig'), JSON.stringify(bundle.detachedSig));
    fs.writeFileSync(path.join(equivTsDir, 'timestamp.json'), `${JSON.stringify(conflictingTimestamp, null, 2)}\n`);
    fs.writeFileSync(path.join(equivTsDir, 'latest-mac.yml'), bundle.latestMacYaml);
    await assert.rejects(
      syncUpdateFeedArtifacts(releasePayload, {
        app: 'photos',
        updatesDir,
        trustAnchors: [bundle.trustAnchor],
        explicitTrustAnchors: true,
        assetsDir: equivTsDir,
        requireSignedFeed: true,
      }),
      /timestamp_equivocation/,
    );
    assert.equal(fs.readFileSync(path.join(updatesDir, 'photos', 'timestamp.json'), 'utf8'), bundle.timestampRawText);

    // Sequence rollback rejected (feedSequence 1 < existing 2)
    const olderBundle = buildSignedTestBundle({
      app: 'photos',
      version: '0.9.7',
      feedSequence: 1,
      rootPair: bundle.rootPair,
      releasePair: bundle.releasePair,
    });
    const rollbackAssetsDir = path.join(tmpDir, 'assets-rollback');
    fs.mkdirSync(rollbackAssetsDir, { recursive: true });
    fs.writeFileSync(path.join(rollbackAssetsDir, 'minnex-update.json'), JSON.stringify(olderBundle.feed));
    fs.writeFileSync(path.join(rollbackAssetsDir, 'minnex-update.json.sig'), JSON.stringify(olderBundle.detachedSig));
    fs.writeFileSync(path.join(rollbackAssetsDir, 'latest-mac.yml'), olderBundle.latestMacYaml);
    await assert.rejects(
      syncUpdateFeedArtifacts(releasePayload, {
        app: 'photos',
        updatesDir,
        trustAnchors: [bundle.trustAnchor],
        explicitTrustAnchors: true,
        assetsDir: rollbackAssetsDir,
      }),
      /feed_sequence_rollback/,
    );

    // Tampered feed rejected via CLI and writes NOTHING to releases.json or public/updates
    const badUpdatesDir = path.join(tmpDir, 'bad-updates');
    const badAssetsDir = path.join(tmpDir, 'bad-assets');
    fs.mkdirSync(badAssetsDir, { recursive: true });
    const badFeed = structuredClone(bundle.feed);
    badFeed.channels.latest.version = '9.9.9';
    fs.writeFileSync(path.join(badAssetsDir, 'minnex-update.json'), JSON.stringify(badFeed));
    fs.writeFileSync(path.join(badAssetsDir, 'minnex-update.json.sig'), JSON.stringify(bundle.detachedSig));
    fs.writeFileSync(path.join(badAssetsDir, 'latest-mac.yml'), bundle.latestMacYaml);
    const releaseFile = path.join(tmpDir, 'release.json');
    const outReleaseJson = path.join(tmpDir, 'out-releases.json');
    fs.writeFileSync(releaseFile, JSON.stringify(releasePayload));

    assert.throws(() => {
      execFileSync(
        process.execPath,
        [
          SYNC_SCRIPT,
          '--app',
          'photos',
          '--input',
          releaseFile,
          '--out',
          outReleaseJson,
          '--updates-dir',
          badUpdatesDir,
          '--trust-anchor',
          anchorPath,
          '--revocations',
          revPath,
          '--assets-dir',
          badAssetsDir,
        ],
        { stdio: 'pipe' },
      );
    });
    assert.equal(fs.existsSync(outReleaseJson), false, 'failed feed verification must abort before writing releases.json');
    assert.equal(fs.existsSync(path.join(badUpdatesDir, 'photos', 'minnex-update.json')), false);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

// ---------------------------------------------------------------------------
// 6. Owner Aggregate Fleet Stats CLI (`scripts/fleet-stats.mjs`)
// ---------------------------------------------------------------------------

test('fleet:stats queries SQLite fixtures, filters by --days and --app, splits carried vs standalone Node, and supports D1 REST API', async () => {
  assert.deepEqual(parseFleetStatsArgs(['--days', '30', '--app', 'node', '--json']), {
    days: 30,
    app: 'node',
    json: true,
    local: null,
    fixture: null,
    wrangler: null,
    today: null,
    help: false,
  });
  assert.throws(() => parseFleetStatsArgs(['--app', 'invalid']), /--app must be one of/);
  assert.throws(() => parseFleetStatsArgs(['--days', '999']), /--days must be between/);

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'minnex-fleet-stats-'));
  try {
    const sqlitePath = path.join(tmpDir, 'fleet.sqlite');
    const db = new DatabaseSync(sqlitePath);
    db.exec(fs.readFileSync(MIGRATION_PATH, 'utf8'));

    const insCheck = db.prepare(
      'INSERT INTO daily_active_checks (day, app, version, target, initial_install, count) VALUES (?, ?, ?, ?, ?, ?)',
    );
    // Inside 7-day window (today = 2027-01-15 -> sinceDay = 2027-01-09)
    insCheck.run('2027-01-15', 'photos', '0.9.8', 'osx-arm64', 0, 40);
    insCheck.run('2027-01-15', 'photos', '0.9.8', 'osx-arm64', 1, 5);
    insCheck.run('2027-01-14', 'photos', '0.9.8', 'osx-arm64', 0, 35);
    insCheck.run('2027-01-15', 'node', '0.9.1', 'linux-x64', 0, 12);
    insCheck.run('2027-01-15', 'node', '0.9.1', 'linux-x64:standalone', 0, 7);
    insCheck.run('2027-01-15', 'node', '0.9.1', 'linux-x64:standalone', 1, 2);
    // Outside 7-day window (included in 30-day window)
    insCheck.run('2027-01-01', 'photos', '0.9.7', 'win-x64', 0, 99);

    const insTrans = db.prepare(
      'INSERT INTO daily_update_transitions (day, app, from_version, to_version, target, count) VALUES (?, ?, ?, ?, ?, ?)',
    );
    insTrans.run('2027-01-15', 'photos', '0.9.7', '0.9.8', 'osx-arm64', 18);
    insTrans.run('2027-01-15', 'node', '0.9.0', '0.9.1', 'linux-x64:standalone', 4);

    const report7d = await queryFleetStats(createSqliteExecutor(db), { days: 7, today: '2027-01-15' });
    assert.equal(report7d.sinceDay, '2027-01-09');
    assert.equal(report7d.nodeSummary.desktopCarriedChecks, 12);
    assert.equal(report7d.nodeSummary.standaloneChecks, 9);
    assert.equal(report7d.nodeSummary.standaloneInitial, 2);
    assert.equal(report7d.upgradeTransitions.length, 2);
    assert.ok(!report7d.dailyActiveByAppVersionTarget.some((r) => r.version === '0.9.7'), 'out-of-window row must be excluded');

    const formatted = formatFleetStatsReport(report7d);
    assert.match(formatted, /Daily Active Checks by App \/ Version \/ Target/);
    assert.match(formatted, /New Initial Installs/);
    assert.match(formatted, /Upgrade Transitions \(from -> to\)/);
    assert.match(formatted, /Minnex\.Node Deployment Split \(desktop-carried: 12, standalone: 9\)/);
    db.close();

    // CLI --local --json test
    const cliJsonRaw = execFileSync(
      process.execPath,
      [FLEET_STATS_SCRIPT, '--local', sqlitePath, '--days', '30', '--today', '2027-01-15', '--app', 'photos', '--json'],
      { encoding: 'utf8' },
    );
    const cliReport = JSON.parse(cliJsonRaw);
    assert.equal(cliReport.appFilter, 'photos');
    assert.ok(cliReport.dailyActiveByAppVersionTarget.some((r) => r.version === '0.9.7' && r.total_checks === 99));
    assert.equal(cliReport.nodeDeploymentSplit.length, 0);

    // Mocked Cloudflare D1 REST API test
    const seenRequests = [];
    const restExec = createD1RestExecutor({
      accountId: 'acc-123',
      databaseId: 'd1-456',
      token: 'tok-789',
      fetchImpl: async (url, init) => {
        seenRequests.push({ url, method: init.method, auth: init.headers.Authorization, body: JSON.parse(init.body) });
        return new Response(JSON.stringify({ success: true, result: [{ results: [{ app: 'photos', total_checks: 10 }] }] }), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        });
      },
    });
    const rows = await restExec('SELECT app, SUM(count) AS total_checks FROM daily_active_checks WHERE day >= ?', ['2027-01-09']);
    assert.deepEqual(rows, [{ app: 'photos', total_checks: 10 }]);
    assert.equal(seenRequests[0].url, 'https://api.cloudflare.com/client/v4/accounts/acc-123/d1/database/d1-456/query');
    assert.equal(seenRequests[0].auth, 'Bearer tok-789');
    assert.deepEqual(seenRequests[0].body.params, ['2027-01-09']);

    // CLI --fixture JSON test
    const fixturePath = path.join(tmpDir, 'fixture.json');
    fs.writeFileSync(
      fixturePath,
      JSON.stringify({
        daily_active_checks: [
          { day: '2027-01-15', app: 'node', version: '0.9.1', target: 'osx-arm64', initial_install: 0, count: 6 },
          { day: '2027-01-15', app: 'node', version: '0.9.1', target: 'linux-arm64:standalone', initial_install: 1, count: 3 },
        ],
        daily_update_transitions: [
          { day: '2027-01-15', app: 'node', from_version: '0.9.0', to_version: '0.9.1', target: 'linux-arm64:standalone', count: 2 },
        ],
      }),
    );
    const fixtureJson = JSON.parse(
      execFileSync(
        process.execPath,
        [FLEET_STATS_SCRIPT, '--', '--fixture', fixturePath, '--days', '7', '--today', '2027-01-15', '--json'],
        { encoding: 'utf8' },
      ),
    );
    assert.equal(fixtureJson.nodeSummary.desktopCarriedChecks, 6);
    assert.equal(fixtureJson.nodeSummary.standaloneChecks, 3);
    assert.equal(fixtureJson.nodeSummary.standaloneInitial, 3);
    assert.equal(fixtureJson.upgradeTransitions[0].transitions, 2);

    // Mocked wrangler d1 execute executor test
    let capturedWranglerArgs = null;
    const wranglerExec = createWranglerExecutor('minnex_fleet_updates', (bin, args) => {
      capturedWranglerArgs = { bin, args };
      return JSON.stringify([{ results: [{ app: 'photos', count: 7 }] }]);
    });
    const wranglerRows = await wranglerExec('SELECT app, count FROM daily_active_checks WHERE day >= ? AND app = ?', [
      '2027-01-09',
      'photos',
    ]);
    assert.deepEqual(wranglerRows, [{ app: 'photos', count: 7 }]);
    assert.equal(capturedWranglerArgs.bin, 'wrangler');
    assert.equal(capturedWranglerArgs.args[2], 'minnex_fleet_updates');
    assert.match(capturedWranglerArgs.args[6], /WHERE day >= '2027-01-09' AND app = 'photos'/);

    // Unconfigured live env exits 0 cleanly with JSON status
    const unconfiguredRaw = execFileSync(process.execPath, [FLEET_STATS_SCRIPT, '--json'], {
      encoding: 'utf8',
      env: { PATH: process.env.PATH },
    });
    assert.equal(JSON.parse(unconfiguredRaw).configured, false);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

// ---------------------------------------------------------------------------
// 7. Stage 1 2-Segment electron-updater Binary / .blockmap Redirects & additionalArtifacts
// ---------------------------------------------------------------------------

test('2-segment electron-updater GET/HEAD binary and .blockmap routes redirect only declared feed artifacts, count D1 transitions, and read zero PII headers', async () => {
  const { db, binding, calls } = createSqliteD1Binding();
  try {
    const sha256Hex = (seed) => crypto.createHash('sha256').update(seed).digest('hex');
    const sha512B64 = (seed) => crypto.createHash('sha512').update(seed).digest('base64');

    const studyFeed = {
      format: UPDATE_FEED_FORMAT,
      app: 'study',
      feedSequence: 4,
      publishedAt: '2027-01-15T10:00:00.000Z',
      revocationsUrl: 'https://minnex.app/updates/revocations.json',
      channels: {
        latest: {
          version: '0.9.2',
          artifacts: {
            'osx-arm64': {
              filename: 'Minnex.Study-0.9.2-macos-arm64.zip',
              url: 'https://minnex.app/updates/study/download/0.9.2/Minnex.Study-0.9.2-macos-arm64.zip',
              sizeBytes: 115_000_000,
              sha256: sha256Hex('study-0.9.2-arm64-zip'),
              sha512: sha512B64('study-0.9.2-arm64-zip'),
              blockmapSha256: sha256Hex('study-0.9.2-arm64-zip-blockmap'),
              blockmapUrl: 'https://minnex.app/updates/study/download/0.9.2/Minnex.Study-0.9.2-macos-arm64.zip.blockmap',
            },
            'linux-x64': {
              filename: 'Minnex.Study-0.9.2-linux-x64.AppImage',
              url: 'https://minnex.app/updates/study/download/0.9.2/Minnex.Study-0.9.2-linux-x64.AppImage',
              sizeBytes: 132_000_000,
              sha256: sha256Hex('study-0.9.2-linux-appimage'),
              sha512: sha512B64('study-0.9.2-linux-appimage'),
              blockmapSha256: null,
              blockmapUrl: null,
            },
          },
          additionalArtifacts: [
            {
              filename: 'Minnex.Study-0.9.2-macos-arm64.dmg',
              url: 'https://minnex.app/updates/study/download/0.9.2/Minnex.Study-0.9.2-macos-arm64.dmg',
              sizeBytes: 120_000_000,
              sha256: sha256Hex('study-0.9.2-arm64-dmg'),
              sha512: sha512B64('study-0.9.2-arm64-dmg'),
              blockmapUrl: 'https://minnex.app/updates/study/download/0.9.2/Minnex.Study-0.9.2-macos-arm64.dmg.blockmap',
            },
            {
              filename: 'Minnex.Study-0.9.2-linux-x64.deb',
              url: 'https://minnex.app/updates/study/download/0.9.2/Minnex.Study-0.9.2-linux-x64.deb',
              sizeBytes: 108_000_000,
              sha256: sha256Hex('study-0.9.2-linux-deb'),
              sha512: sha512B64('study-0.9.2-linux-deb'),
            },
          ],
        },
        beta: {
          version: '0.9.3-beta.1',
          artifacts: {
            'osx-arm64': {
              filename: 'Minnex.Study-0.9.3-beta.1-macos-arm64.zip',
              url: 'https://minnex.app/updates/study/download/0.9.3-beta.1/Minnex.Study-0.9.3-beta.1-macos-arm64.zip',
              sizeBytes: 116_000_000,
              sha256: sha256Hex('study-0.9.3-beta.1-arm64-zip'),
              sha512: sha512B64('study-0.9.3-beta.1-arm64-zip'),
              blockmapSha256: sha256Hex('study-0.9.3-beta.1-arm64-zip-blockmap'),
            },
          },
          additionalArtifacts: [
            {
              filename: 'Minnex.Study-0.9.3-beta.1-macos-arm64.dmg',
              url: 'https://minnex.app/updates/study/download/0.9.3-beta.1/Minnex.Study-0.9.3-beta.1-macos-arm64.dmg',
              sizeBytes: 121_000_000,
              sha256: sha256Hex('study-0.9.3-beta.1-arm64-dmg'),
              sha512: sha512B64('study-0.9.3-beta.1-arm64-dmg'),
            },
          ],
        },
      },
    };

    const { ASSETS, fetchedRequests } = createMockAssets({
      '/updates/study/minnex-update.json': JSON.stringify(studyFeed),
      '/updates/finance/minnex-update.json': '{not-valid-json',
      '/updates/health/minnex-update.json': JSON.stringify({
        app: 'study',
        channels: studyFeed.channels,
      }),
      '/updates/studio/minnex-update.json': JSON.stringify({
        app: 'studio',
        channels: {
          latest: {
            version: 'invalid-semver!!',
            artifacts: {
              'osx-arm64': { filename: 'Minnex.Studio-0.9.2-macos-arm64.zip' },
            },
          },
        },
      }),
    });
    const env = { ASSETS, FLEET_DB: binding };
    const fixedNow = () => new Date('2027-01-15T12:00:00Z');

    // 1. 2-segment GET & HEAD primary artifact -> 302 Found + D1 transition counter on GET only + zero PII header access
    {
      const { req } = createZeroPiiRequest(
        'https://minnex.app/updates/study/Minnex.Study-0.9.2-macos-arm64.zip?from=0.9.1&target=osx-arm64',
        { headers: { Range: 'bytes=0-65535' } },
      );
      const { response, waitUntilCount } = await invokeUpdates(req, { env, now: fixedNow });
      assert.equal(response.status, 302);
      assert.equal(
        response.headers.get('location'),
        'https://github.com/ZarK/minnex.study/releases/download/v0.9.2/Minnex.Study-0.9.2-macos-arm64.zip',
      );
      assert.equal(response.headers.get('cache-control'), CACHE_CONTROL_DOWNLOAD_REDIRECT);
      assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
      assert.equal(response.headers.get('x-robots-tag'), 'noindex, nofollow');
      assert.equal(response.headers.get('set-cookie'), null);
      assert.equal(waitUntilCount, 1);

      const { req: headReq } = createZeroPiiRequest(
        'https://minnex.app/updates/study/Minnex.Study-0.9.2-macos-arm64.zip?from=0.9.1&target=osx-arm64',
        { method: 'HEAD' },
      );
      const { response: headRes, waitUntilCount: headWait } = await invokeUpdates(headReq, { env, now: fixedNow });
      assert.equal(headRes.status, 302);
      assert.equal(
        headRes.headers.get('location'),
        'https://github.com/ZarK/minnex.study/releases/download/v0.9.2/Minnex.Study-0.9.2-macos-arm64.zip',
      );
      assert.equal(headRes.headers.get('cache-control'), CACHE_CONTROL_DOWNLOAD_REDIRECT);
      assert.equal(headWait, 0, 'HEAD on 2-segment download must not increment D1 counter');
    }

    // 2. 2-segment .blockmap redirects when blockmapSha256 or blockmapUrl is declared, and 404s when absent/null
    {
      const { req: bmOkReq } = createZeroPiiRequest(
        'https://minnex.app/updates/study/Minnex.Study-0.9.2-macos-arm64.zip.blockmap',
      );
      const { response: bmOkRes } = await invokeUpdates(bmOkReq, { env, now: fixedNow });
      assert.equal(bmOkRes.status, 302);
      assert.equal(
        bmOkRes.headers.get('location'),
        'https://github.com/ZarK/minnex.study/releases/download/v0.9.2/Minnex.Study-0.9.2-macos-arm64.zip.blockmap',
      );

      // additionalArtifacts .dmg has blockmapUrl declared -> .dmg.blockmap redirects
      const { req: dmgBmReq } = createZeroPiiRequest(
        'https://minnex.app/updates/study/Minnex.Study-0.9.2-macos-arm64.dmg.blockmap',
      );
      const { response: dmgBmRes } = await invokeUpdates(dmgBmReq, { env, now: fixedNow });
      assert.equal(dmgBmRes.status, 302);
      assert.equal(
        dmgBmRes.headers.get('location'),
        'https://github.com/ZarK/minnex.study/releases/download/v0.9.2/Minnex.Study-0.9.2-macos-arm64.dmg.blockmap',
      );

      // linux AppImage explicitly sets blockmapSha256: null, blockmapUrl: null -> 404
      const { req: appImageBmReq } = createZeroPiiRequest(
        'https://minnex.app/updates/study/Minnex.Study-0.9.2-linux-x64.AppImage.blockmap',
      );
      const { response: appImageBmRes } = await invokeUpdates(appImageBmReq, { env, now: fixedNow });
      assert.equal(appImageBmRes.status, 404);
      assert.equal(appImageBmRes.headers.get('location'), null);

      // additionalArtifacts .deb omits blockmapSha256 and blockmapUrl -> 404
      const { req: debBmReq } = createZeroPiiRequest(
        'https://minnex.app/updates/study/Minnex.Study-0.9.2-linux-x64.deb.blockmap',
      );
      const { response: debBmRes } = await invokeUpdates(debBmReq, { env, now: fixedNow });
      assert.equal(debBmRes.status, 404);
      assert.equal(debBmRes.headers.get('location'), null);

      // Double .blockmap.blockmap -> 404
      const { req: doubleBmReq } = createZeroPiiRequest(
        'https://minnex.app/updates/study/Minnex.Study-0.9.2-macos-arm64.zip.blockmap.blockmap',
      );
      const { response: doubleBmRes } = await invokeUpdates(doubleBmReq, { env, now: fixedNow });
      assert.equal(doubleBmRes.status, 404);
      assert.equal(doubleBmRes.headers.get('location'), null);
    }

    // 3. Undeclared filenames (including valid extensions & SHA256SUMS.txt) and malformed/missing feeds fail closed with 404
    for (const badUrl of [
      'https://minnex.app/updates/study/Evil-0.9.2-macos-arm64.zip?from=0.9.1&target=osx-arm64',
      'https://minnex.app/updates/study/Evil-0.9.2-macos-arm64.zip.blockmap',
      'https://minnex.app/updates/study/Minnex.Study-0.9.1-macos-arm64.zip',
      'https://minnex.app/updates/study/SHA256SUMS.txt',
      'https://minnex.app/updates/photos/Minnex.Photos-0.9.8-macos-arm64.zip',
      'https://minnex.app/updates/finance/Minnex.Finance-0.9.2-macos-arm64.zip',
      'https://minnex.app/updates/health/Minnex.Study-0.9.2-macos-arm64.zip',
      'https://minnex.app/updates/studio/Minnex.Studio-0.9.2-macos-arm64.zip',
    ]) {
      const { req } = createZeroPiiRequest(badUrl);
      const { response } = await invokeUpdates(req, { env, now: fixedNow });
      assert.equal(response.status, 404, `expected 404 for ${badUrl}`);
      assert.equal(response.headers.get('location'), null, `must never redirect for ${badUrl}`);
      assert.equal(response.headers.get('cache-control'), 'no-store');
    }

    // Missing env.ASSETS fails closed with 404
    {
      const { req } = createZeroPiiRequest('https://minnex.app/updates/study/Minnex.Study-0.9.2-macos-arm64.zip');
      const { response } = await invokeUpdates(req, { env: { FLEET_DB: binding }, now: fixedNow });
      assert.equal(response.status, 404);
      assert.equal(response.headers.get('location'), null);
    }

    // 4. Resolution from channels.latest.additionalArtifacts (.dmg) and channels.beta / channels.beta.additionalArtifacts
    {
      const { req: dmgReq } = createZeroPiiRequest(
        'https://minnex.app/updates/study/Minnex.Study-0.9.2-macos-arm64.dmg',
        { headers: { 'X-Minnex-From-Version': '0.9.1', 'X-Minnex-Target': 'osx-arm64' } },
      );
      const { response: dmgRes } = await invokeUpdates(dmgReq, { env, now: fixedNow });
      assert.equal(dmgRes.status, 302);
      assert.equal(
        dmgRes.headers.get('location'),
        'https://github.com/ZarK/minnex.study/releases/download/v0.9.2/Minnex.Study-0.9.2-macos-arm64.dmg',
      );

      const { req: betaZipReq } = createZeroPiiRequest(
        'https://minnex.app/updates/study/Minnex.Study-0.9.3-beta.1-macos-arm64.zip?from=0.9.2&target=osx-arm64',
      );
      const { response: betaZipRes } = await invokeUpdates(betaZipReq, { env, now: fixedNow });
      assert.equal(betaZipRes.status, 302);
      assert.equal(
        betaZipRes.headers.get('location'),
        'https://github.com/ZarK/minnex.study/releases/download/v0.9.3-beta.1/Minnex.Study-0.9.3-beta.1-macos-arm64.zip',
      );

      const { req: betaBmReq } = createZeroPiiRequest(
        'https://minnex.app/updates/study/Minnex.Study-0.9.3-beta.1-macos-arm64.zip.blockmap',
      );
      const { response: betaBmRes } = await invokeUpdates(betaBmReq, { env, now: fixedNow });
      assert.equal(betaBmRes.status, 302);
      assert.equal(
        betaBmRes.headers.get('location'),
        'https://github.com/ZarK/minnex.study/releases/download/v0.9.3-beta.1/Minnex.Study-0.9.3-beta.1-macos-arm64.zip.blockmap',
      );

      const { req: betaDmgReq } = createZeroPiiRequest(
        'https://minnex.app/updates/study/Minnex.Study-0.9.3-beta.1-macos-arm64.dmg',
      );
      const { response: betaDmgRes } = await invokeUpdates(betaDmgReq, { env, now: fixedNow });
      assert.equal(betaDmgRes.status, 302);
      assert.equal(
        betaDmgRes.headers.get('location'),
        'https://github.com/ZarK/minnex.study/releases/download/v0.9.3-beta.1/Minnex.Study-0.9.3-beta.1-macos-arm64.dmg',
      );
    }

    // Internal ASSETS.fetch calls must use GET, strip query params, and forward zero client headers
    for (const fetched of fetchedRequests) {
      assert.equal(fetched.method, 'GET');
      assert.equal(fetched.search, '');
      assert.deepEqual(fetched.headerNames, []);
    }

    // Verify exact D1 transition rows & zero PII in SQL calls
    const serializedSql = JSON.stringify(calls);
    for (const forbidden of ['203.0.113.42', '198.51.100.7', '2001:db8', 'secret-uuid', 'hw-id', '550e8400', 'super-secret']) {
      assert.ok(!serializedSql.includes(forbidden), `SQL payload leaked sensitive string "${forbidden}"`);
    }
    const transitionRows = db
      .prepare('SELECT day, app, from_version, to_version, target, count FROM daily_update_transitions ORDER BY to_version')
      .all();
    assert.deepEqual(
      transitionRows.map((r) => ({ ...r })),
      [
        { day: '2027-01-15', app: 'study', from_version: '0.9.1', to_version: '0.9.2', target: 'osx-arm64', count: 2 },
        { day: '2027-01-15', app: 'study', from_version: '0.9.2', to_version: '0.9.3-beta.1', target: 'osx-arm64', count: 1 },
      ],
    );
  } finally {
    db.close();
  }
});

test('dual-signed Ed25519 + ML-DSA-65 feed verification binds additionalArtifacts and cross-verifies merged multi-arch latest-mac.yml (.zip + .dmg)', async () => {
  const fixedNowMs = Date.parse('2027-02-01T12:00:00.000Z');
  const baseBundle = buildSignedTestBundle({
    app: 'study',
    version: '0.9.2',
    feedSequence: 3,
    timestampSequence: 3,
    nowMs: fixedNowMs,
  });

  const mkHashes = (label) => ({
    sha256: crypto.createHash('sha256').update(label).digest('hex'),
    sha512: crypto.createHash('sha512').update(label).digest('base64'),
  });

  const arm64Zip = { name: 'Minnex.Study-0.9.2-macos-arm64.zip', size: 114_500_000, ...mkHashes('arm64-zip') };
  const x64Zip = { name: 'Minnex.Study-0.9.2-macos-x64.zip', size: 118_900_000, ...mkHashes('x64-zip') };
  const arm64Dmg = { name: 'Minnex.Study-0.9.2-macos-arm64.dmg', size: 119_800_000, ...mkHashes('arm64-dmg') };
  const x64Dmg = { name: 'Minnex.Study-0.9.2-macos-x64.dmg', size: 124_200_000, ...mkHashes('x64-dmg') };

  const unsignedFeedWithAdditional = {
    ...baseBundle.feed,
    channels: {
      latest: {
        version: '0.9.2',
        artifacts: {
          'osx-arm64': {
            filename: arm64Zip.name,
            url: `https://minnex.app/updates/study/download/0.9.2/${arm64Zip.name}`,
            sizeBytes: arm64Zip.size,
            sha256: arm64Zip.sha256,
            sha512: arm64Zip.sha512,
            blockmapUrl: `https://minnex.app/updates/study/download/0.9.2/${arm64Zip.name}.blockmap`,
            blockmapSha256: mkHashes('arm64-zip-bm').sha256,
            updaterManifestUrl: 'https://minnex.app/updates/study/latest-mac.yml',
          },
          'osx-x64': {
            filename: x64Zip.name,
            url: `https://minnex.app/updates/study/download/0.9.2/${x64Zip.name}`,
            sizeBytes: x64Zip.size,
            sha256: x64Zip.sha256,
            sha512: x64Zip.sha512,
            blockmapUrl: `https://minnex.app/updates/study/download/0.9.2/${x64Zip.name}.blockmap`,
            blockmapSha256: mkHashes('x64-zip-bm').sha256,
            updaterManifestUrl: 'https://minnex.app/updates/study/latest-mac.yml',
          },
        },
        additionalArtifacts: [
          {
            filename: arm64Dmg.name,
            url: `https://minnex.app/updates/study/download/0.9.2/${arm64Dmg.name}`,
            sizeBytes: arm64Dmg.size,
            sha256: arm64Dmg.sha256,
            sha512: arm64Dmg.sha512,
            blockmapUrl: `https://minnex.app/updates/study/download/0.9.2/${arm64Dmg.name}.blockmap`,
            blockmapSha256: mkHashes('arm64-dmg-bm').sha256,
          },
          {
            filename: x64Dmg.name,
            url: `https://minnex.app/updates/study/download/0.9.2/${x64Dmg.name}`,
            sizeBytes: x64Dmg.size,
            sha256: x64Dmg.sha256,
            sha512: x64Dmg.sha512,
            blockmapUrl: `https://minnex.app/updates/study/download/0.9.2/${x64Dmg.name}.blockmap`,
            blockmapSha256: mkHashes('x64-dmg-bm').sha256,
          },
        ],
      },
    },
  };
  delete unsignedFeedWithAdditional.signatures;
  const signedFeed = signTestDoc(DOMAIN_UPDATE_FEED, unsignedFeedWithAdditional, baseBundle.releasePair);

  // 1. Dual Ed25519 + ML-DSA-65 verification passes and preserves additionalArtifacts bit-for-bit
  const verified = verifyUpdateFeed(signedFeed, {
    expectedApp: 'study',
    trustAnchors: [baseBundle.trustAnchor],
    revocations: baseBundle.revocations,
    now: fixedNowMs,
  });
  assert.equal(verified.ok, true, verified.reason);
  assert.equal(verified.value.feed.channels.latest.additionalArtifacts.length, 2);
  assert.equal(
    Object.hasOwn(parseUpdateFeedDocument(baseBundle.feed).channels.latest, 'additionalArtifacts'),
    false,
    'omitted additionalArtifacts must remain absent on parsed feed for JCS backward compatibility',
  );

  // 2. Tampering any field inside additionalArtifacts fails JCS signature verification
  const tamperedAdditional = structuredClone(signedFeed);
  tamperedAdditional.channels.latest.additionalArtifacts[0].sizeBytes += 1;
  const tamperedRes = verifyUpdateFeed(tamperedAdditional, {
    expectedApp: 'study',
    trustAnchors: [baseBundle.trustAnchor],
    now: fixedNowMs,
  });
  assert.equal(tamperedRes.ok, false);
  assert.equal(tamperedRes.code, 'feed_ed25519_verification_failed');

  // 3. Schema validation rejects non-array additionalArtifacts and duplicate filenames across artifacts & additionalArtifacts
  const nonArrayFeed = structuredClone(signedFeed);
  nonArrayFeed.channels.latest.additionalArtifacts = { bad: true };
  assert.equal(
    verifyUpdateFeed(nonArrayFeed, { trustAnchors: [baseBundle.trustAnchor], now: fixedNowMs }).code,
    'invalid_feed_schema',
  );

  const dupAcrossFeed = structuredClone(signedFeed);
  dupAcrossFeed.channels.latest.additionalArtifacts[0].filename = arm64Zip.name;
  assert.equal(
    verifyUpdateFeed(dupAcrossFeed, { trustAnchors: [baseBundle.trustAnchor], now: fixedNowMs }).code,
    'invalid_feed_schema',
  );

  const dupWithinAdditionalFeed = structuredClone(signedFeed);
  dupWithinAdditionalFeed.channels.latest.additionalArtifacts[1].filename = arm64Dmg.name;
  assert.equal(
    verifyUpdateFeed(dupWithinAdditionalFeed, { trustAnchors: [baseBundle.trustAnchor], now: fixedNowMs }).code,
    'invalid_feed_schema',
  );

  // 4. Merged multi-arch latest-mac.yml containing arm64 + x64 .dmg and .zip passes verifyUpdaterYamlAgainstFeed
  const mergedLatestMacYaml = [
    'version: 0.9.2',
    'files:',
    `  - url: ${arm64Dmg.name}`,
    `    sha512: ${arm64Dmg.sha512}`,
    `    size: ${arm64Dmg.size}`,
    `  - url: ${arm64Zip.name}`,
    `    sha512: ${arm64Zip.sha512}`,
    `    size: ${arm64Zip.size}`,
    `  - url: ${x64Dmg.name}`,
    `    sha512: ${x64Dmg.sha512}`,
    `    size: ${x64Dmg.size}`,
    `  - url: ${x64Zip.name}`,
    `    sha512: ${x64Zip.sha512}`,
    `    size: ${x64Zip.size}`,
    `path: ${x64Zip.name}`,
    `sha512: ${x64Zip.sha512}`,
    `releaseDate: '${signedFeed.publishedAt}'`,
    '',
  ].join('\n');

  const yamlOk = verifyUpdaterYamlAgainstFeed(mergedLatestMacYaml, verified.value.feed, 'latest-mac.yml');
  assert.equal(yamlOk.ok, true, yamlOk.reason);
  assert.equal(yamlOk.value.files.length, 4);

  // 5. Unlisted file, tampered .dmg size/sha512, or tampered top-level path in merged YAML fails closed
  const yamlWithRogueDmg = mergedLatestMacYaml.replace(arm64Dmg.name, 'Minnex.Study-0.9.2-macos-universal.dmg');
  assert.equal(
    verifyUpdaterYamlAgainstFeed(yamlWithRogueDmg, verified.value.feed, 'latest-mac.yml').code,
    'yaml_unlisted_artifact',
  );

  const yamlBadDmgSize = mergedLatestMacYaml.replace(`size: ${x64Dmg.size}`, `size: ${x64Dmg.size + 42}`);
  assert.equal(
    verifyUpdaterYamlAgainstFeed(yamlBadDmgSize, verified.value.feed, 'latest-mac.yml').code,
    'yaml_size_mismatch',
  );

  const yamlBadTopPath = mergedLatestMacYaml.replace(`path: ${x64Zip.name}`, 'path: Rogue-0.9.2-macos-x64.zip');
  assert.equal(
    verifyUpdaterYamlAgainstFeed(yamlBadTopPath, verified.value.feed, 'latest-mac.yml').code,
    'yaml_unlisted_artifact',
  );

  // 6. End-to-end syncUpdateFeedArtifacts publishes feed with additionalArtifacts + merged latest-mac.yml
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'minnex-sync-additional-'));
  try {
    const assetsDir = path.join(tmpDir, 'assets');
    const updatesDir = path.join(tmpDir, 'updates');
    fs.mkdirSync(assetsDir, { recursive: true });
    fs.mkdirSync(updatesDir, { recursive: true });

    const feedRawText = `${JSON.stringify(signedFeed, null, 2)}\n`;
    const feedRawBytes = Buffer.from(feedRawText, 'utf8');
    const detachedSig = { keyId: signedFeed.signingCert.keyId, signatures: signedFeed.signatures };
    const signedTimestamp = signTestDoc(
      DOMAIN_UPDATE_TIMESTAMP,
      {
        format: UPDATE_TIMESTAMP_FORMAT,
        app: 'study',
        timestampSequence: 3,
        publishedAt: signedFeed.publishedAt,
        expiresAt: new Date(Date.parse(signedFeed.publishedAt) + 7 * 86_400_000).toISOString(),
        feed: {
          sequence: signedFeed.feedSequence,
          sha256: crypto.createHash('sha256').update(feedRawBytes).digest('hex'),
          sizeBytes: feedRawBytes.length,
        },
        revocations: {
          sequence: baseBundle.revocations.sequence,
          sha256: crypto.createHash('sha256').update(baseBundle.revocationsRawBytes).digest('hex'),
          sizeBytes: baseBundle.revocationsRawBytes.length,
        },
        signingCert: baseBundle.timestampSigningCert,
      },
      baseBundle.timestampPair,
    );

    fs.writeFileSync(path.join(updatesDir, 'revocations.json'), baseBundle.revocationsRawText);
    fs.writeFileSync(path.join(assetsDir, 'minnex-update.json'), feedRawText);
    fs.writeFileSync(path.join(assetsDir, 'minnex-update.json.sig'), `${JSON.stringify(detachedSig, null, 2)}\n`);
    fs.writeFileSync(path.join(assetsDir, 'timestamp.json'), `${JSON.stringify(signedTimestamp, null, 2)}\n`);
    fs.writeFileSync(path.join(assetsDir, 'latest-mac.yml'), mergedLatestMacYaml);

    const syncRes = await syncUpdateFeedArtifacts(
      {
        tag_name: 'v0.9.2',
        assets: [
          { name: 'minnex-update.json', browser_download_url: 'https://github.com/ZarK/minnex.study/releases/download/v0.9.2/minnex-update.json' },
          { name: 'minnex-update.json.sig', browser_download_url: 'https://github.com/ZarK/minnex.study/releases/download/v0.9.2/minnex-update.json.sig' },
          { name: 'timestamp.json', browser_download_url: 'https://github.com/ZarK/minnex.study/releases/download/v0.9.2/timestamp.json' },
          { name: 'latest-mac.yml', browser_download_url: 'https://github.com/ZarK/minnex.study/releases/download/v0.9.2/latest-mac.yml' },
        ],
      },
      {
        app: 'study',
        updatesDir,
        trustAnchors: [baseBundle.trustAnchor],
        explicitTrustAnchors: true,
        assetsDir,
        requireSignedFeed: true,
        now: new Date(fixedNowMs),
      },
    );
    assert.equal(syncRes.synced, true);
    assert.equal(syncRes.filesWritten.length, 4);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
