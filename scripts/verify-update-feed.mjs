#!/usr/bin/env node
// Hybrid Post-Quantum update feed verifier for minnex.app edge distribution.
// Uses Node 24 native `node:crypto` (Ed25519 + FIPS 204 ML-DSA-65) and RFC 8785 JCS
// canonicalization matching `@tjalve/minnex-desktop` (Part 1 §1.4 & Part 2 §2.1-§2.2).
// Zero external dependencies.
//
// CLI usage:
//   node scripts/verify-update-feed.mjs --feed <minnex-update.json>
//     --revocations <revocations.json> [--timestamp <timestamp.json>] [--app <id>]
//     [--trust-anchor <root-anchor.public.json>] [--sig <minnex-update.json.sig>]
//     [--min-sequence <n>] [--min-revocation-sequence <n>] [--min-timestamp-sequence <n>]
//     [--allow-without-revocations-for-test]

import crypto, { createPublicKey, generateKeyPairSync } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const SIGNING_CERT_FORMAT = 'minnex.signing-cert/1';
export const KEY_REVOCATION_FORMAT = 'minnex.key-revocation/1';
export const RELEASE_MANIFEST_FORMAT = 'minnex.release-manifest/1';
export const UPDATE_FEED_FORMAT = 'minnex.update-feed/1';
export const UPDATE_TIMESTAMP_FORMAT = 'minnex.update-timestamp/1';

export const DOMAIN_SIGNING_CERT = SIGNING_CERT_FORMAT;
export const DOMAIN_KEY_REVOCATION = KEY_REVOCATION_FORMAT;
export const DOMAIN_UPDATE_FEED = UPDATE_FEED_FORMAT;
export const DOMAIN_UPDATE_TIMESTAMP = UPDATE_TIMESTAMP_FORMAT;

export const ED25519_SIGNATURE_BYTES = 64;
export const MLDSA65_SIGNATURE_BYTES = 3309;
export const ED25519_SPKI_DER_BYTES = 44;
export const MLDSA65_SPKI_DER_BYTES = 1974;

export const CLOCK_SKEW_TOLERANCE_MS = 5 * 60 * 1000;
export const MAX_TIMESTAMP_VALIDITY_DAYS = 14;
export const MAX_TIMESTAMP_VALIDITY_MS = MAX_TIMESTAMP_VALIDITY_DAYS * 24 * 60 * 60 * 1000;
export const DEFAULT_TIMESTAMP_VALIDITY_DAYS = 7;
export const DEFAULT_FEED_VALIDITY_DAYS = 30;
export const MAX_FEED_VALIDITY_DAYS = 90;
export const MAX_FEED_VALIDITY_MS = MAX_FEED_VALIDITY_DAYS * 24 * 60 * 60 * 1000;

export const SIGNING_CERT_PURPOSES = Object.freeze(['update-feed-signing', 'update-timestamp-signing']);
const SIGNING_CERT_PURPOSE_SET = new Set(SIGNING_CERT_PURPOSES);
const FEED_SIGNING_PURPOSES = Object.freeze(['update-feed-signing']);
const TIMESTAMP_SIGNING_PURPOSES = Object.freeze(['update-timestamp-signing', 'update-feed-signing']);

const UPDATE_CATEGORIES = new Set(['silent', 'recommended', 'security', 'migration', 'manual']);
const UPDATE_PLATFORMS = new Set([
  'all',
  'win-x64',
  'win-arm64',
  'osx-arm64',
  'osx-x64',
  'linux-x64',
  'linux-arm64',
]);
const SECURITY_SCOPES = new Set(['always', 'network', 'node']);
const REVOCATION_REASONS = new Set(['scheduled_rotation', 'key_compromise', 'superseded']);

const APP_ID_RE = /^[a-z][a-z0-9]*$/;
const SEMVER_RE = /^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?$/;
export const RELEASE_KEY_ID_RE = /^(?:release|timestamp)-[0-9]{4}-v[0-9]+$/;
const ROOT_KEY_ID_RE = /^root-[0-9]{4}-v[0-9]+$/;
const ADVISORY_ID_RE =
  /^(GHSA-[a-z0-9]{4}-[a-z0-9]{4}-[a-z0-9]{4}|CVE-[0-9]{4}-[0-9]{4,}|MINNEX-SA-[0-9]{4}-[0-9]{3})$/;
const SHA256_RE = /^[0-9a-f]{64}$/;
const BASE64_RE = /^[A-Za-z0-9+/]+={0,2}$/;
const ISO_DATETIME_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,9})?(?:Z|[+-]\d{2}:\d{2})$/;
const MAX_CERT_VALIDITY_MS = 370 * 24 * 60 * 60 * 1000;

/**
 * Compiled Tier-1 Cold Root trust anchors matching `@tjalve/minnex-desktop` (`update-keys.ts`).
 *
 * `root-2027-v1` is provisioned with the Phase 0 offline Cold Root public SPKI keys
 * (Ed25519 + FIPS 204 ML-DSA-65). Verification fails closed against any unprovisioned or
 * unknown trust anchor slot; tests and staging runs may pass explicit trust anchors via options.
 */
export const COMPILED_COLD_ROOT_KEYS = Object.freeze([
  Object.freeze({
    keyId: 'root-2027-v1',
    ed25519SpkiBase64: 'MCowBQYDK2VwAyEA2Gj4zHt/QxVDdQ2gmNComAn6ftJrlRJF8G/XsRIJrok=',
    mldsa65SpkiBase64:
      'MIIHsjALBglghkgBZQMEAxIDggehAH6KR3LPpy4TmVljuMIve/Oq9eoYzct7OvLt2Cjc7HScXRVU+2GWhNv4Rja9oq9g9Z/TvDWz3SftpfOx68FFdpNLdS+XGNFA0pqGBE6gMIZyMC5yRlLT9in0IflRGmRfgikPhJi47GwcalAyvPKerOiZDdj7O25nR31DS0ibAcON5evlCjvMK92onXIuwPQekS0P/CfJCMLWTtXCJKVGWcu2ZcU6CWf05xemJpr/vlMBEkjXtn4TeYwvBktwzbahSl02+61w2F6udXEOw4q6KRHyEQLSWUFF47XSa3D7/3WrFzy1oJFZm7yScdBRAD9BWGB3XreFHt+srT4haYPw5GAutn4ZzDZoTPF1CB+HKm4j3ddaQoveizfu3+bbbplgEJ0ITjrk5Qbkt9Yn51oOv4JkpFn4xtWW05HgHASKxyvUPAdl6upcDv0dYdEsXHfCoM0RcYvhbkL62RZmb80fjA1x5cZSKlariQhCiJyhOa847wT6iSwtwdb4quBa1IU2BHeLGYpo9i5Hsp1kFoeRqFE09ebKIrbR5fvJKvLX9lGHVoFCC6sZLpSrymSDb9ItsSIVi4ZBhiHRFXmn17EU6i0ICvD9/kJgpjK1Jtk2iGgKpDROX8XkalQSG3aKzpLqZqudfcBfZEysL73aw7HvCEvV4bzzC5Zt6TYm6O9Ym6/RC5wZzIeFwxRieSq9Y/G6NO3ugA8rcTW6FrCxw3Pmdh/yWTQT/PhPsLcPSiwHM7jn5Yld5foe78Z2Uq+BOuxaYWI+2kVlcyTr8qzYZemopiZ0m6KljYE7g3hWQV7k4ikz2t2YRTKiRLYUYxZSFpMKe9GsW7FFAM1/N5XxpeqU3bqCnhg5M70YZZkPNvPGXflbHyCQbbKmh6FXy1z7dZdPlMtGbi8Gcyr++2iAn+damoGLHJsVdXxeHrjF+b5VUzS1Ot4yDgd0D0augeE+hmFzAGZEa5SYN8bwizX6nCPsCwfEGCjo+JjeVeb+13w8HmbSCj9kkpHcv4n5se00DahNxulpTZ6CWLcAcyJ5afRK+fSQJTOsxdi49pgtb8fuKQMpaAqAnfWS4ZQ6u81TVvgzBW1gHWACFo1gW6ttVhYGtxDBu8TOHDeMAGjl2g2t4YHYU+lRrMrCsDooTwEPz3QZkOOKU2/bFP979ae1iHCA6D07zFBzZ467ErMHwqLTA24XIe7MohYI5QJY8rvvVF5MEkM6VfT1CmeQEOsIoUygW7U7oOsdzOa0XvDQnUpk5eREXwdvEqGnLiagoF4t219RAVqf90xIo3EviYTY5/pDSKgCXDdHVAOzjDaodvW58wcgQN+AAnPvApQVIk0G1d0Tr4e6wmyjAPluP95gb2vAwc/Umn4rMw8g2sjDjF9SRLgeCUY5BwL3OP0+5+Bm7mMvSJ/xKAOzv7RrnFBfmDvaAZzLk6wLIF3gvsjpX04tItp2+y77pwyZ+qhVuBEI2Tuf3aebXrPMXp8+q8uz42OFu1LPP9lue9GQKob/9CCt3l/HcOrzSDZD9mYYeUqbA1rWRMhxWwMS1N2HLQdn6gylpDyrjBqZPPya/inoEMXIIILiSactor9Kav33Xi3j5mP2t6rSYIgoX5lLcwfKWWEsq3nLPzwCJHPAqbDAcjTWS4wIEFNPet0au+euw74GDKPEKFAHhzta/kNS+oHgDklxggbtvJOXRH5WRAgkTypdzKB9Y124/WRbkfzMsfrQGssWyzpWzhu6e24lvOpWqWLDgQ4NdrNwaLkQAV2aNR8QdxF1JTfe7eUbRqngLTmfkGKS9p1UmZHL5GKSQs6n4EwMH9DBkPwldv46TdFjmfSoraV7DYZuUb96BdikhaCLVBXnwWMN/FetKEGAtGNluJli/WjD4cSRfi4wZl0ZjQNLcszPL00MhOrhVDJelQejulf0qs7rnq0EsxTtAWGW2COu2mgIwnJryYziPrScVeu4XrK+zyH7lKP2jl9SXNa8wOcd+tu7NnpG3mzjf09oA9v6sbD30rwThRfDGV7eGCwaoCbIUw/8RByHDoEKV2dPBfB7SxC30F5H06w7DxVNpbSOknaSQDO+o3dsgMIf36E+VUJ7a7LkPEskYgkm88TDqwoxmdMk9E2H4lATIdYYEIPXhySq4M/cUGBVtc2XracXGhERcgJ+1eH4vW2Yqhh9icNcGMLJVhUTA6hGA38K8jKIn7dd/AtNE+SnI2iellqqkwULsKmObpwOpwa7JVGAhBgBWgG/yOzWtWRm3DNtfdpJ4vBshGfxHe9NCxfeBW9N0Dl6lpgHnhZFZYhq617WFgAGCY6I8Q+TVGRtAXa9OitOr2efqkyEX5TfLn1Hlaq+UYlyokG2U3yUZYRT71G2xf5ycc3TGOJTQ/+2LpEzJv9VQQnczUxAnb19cbG9OVinFWaz3ibeWVVDI2pwenoNPEp5V0kcB0PuOOmhtdPL41p90pWcezP3T/7pVwduDImKf2YQN+ktm1WOEJNpYOsPIwuMV0oikxlHCalkPvJLIgIop4OUR9TePhti+P1Xvplrx8mOsFne4qpS9/czor37FAgGE9V9oE1ctDIuzhUZEgZ9BnEYPQ20kka1s/ocgHPfeKQH',
    notBefore: '2027-01-01T00:00:00.000Z',
    notAfter: '2036-12-29T00:00:00.000Z',
    provisioned: true,
  }),
]);

export function findColdRootAnchor(keyId, trustAnchors = COMPILED_COLD_ROOT_KEYS) {
  const anchor = trustAnchors.find((entry) => entry.keyId === keyId);
  if (!anchor) {
    return {
      ok: false,
      code: 'unknown_root_key',
      reason: `Unknown Cold Root trust anchor "${keyId}".`,
    };
  }
  if (!anchor.provisioned || anchor.ed25519SpkiBase64 === '' || anchor.mldsa65SpkiBase64 === '') {
    return {
      ok: false,
      code: 'unprovisioned_root_key',
      reason: `Cold Root trust anchor "${keyId}" is not provisioned yet (Phase 0 key ceremony required).`,
    };
  }
  return { ok: true, anchor };
}

let nativeMlDsa65Cache = null;

export function isNativeMlDsa65Supported() {
  if (nativeMlDsa65Cache !== null) return nativeMlDsa65Cache;
  try {
    generateKeyPairSync('ml-dsa-65');
    nativeMlDsa65Cache = true;
  } catch {
    nativeMlDsa65Cache = false;
  }
  return nativeMlDsa65Cache;
}

// ---------------------------------------------------------------------------
// RFC 8785 JSON Canonicalization Scheme (JCS)
// ---------------------------------------------------------------------------

function hasLoneSurrogate(text) {
  for (let i = 0; i < text.length; i += 1) {
    const code = text.charCodeAt(i);
    if (code >= 0xd800 && code <= 0xdbff) {
      if (i + 1 >= text.length) return true;
      const next = text.charCodeAt(i + 1);
      if (next < 0xdc00 || next > 0xdfff) return true;
      i += 1;
    } else if (code >= 0xdc00 && code <= 0xdfff) {
      return true;
    }
  }
  return false;
}

/**
 * Deterministic RFC 8785 JCS serializer matching `@tjalve/minnex-desktop` bit-for-bit:
 * - Object keys sorted by UTF-16 code unit order (standard `<` / `>`, never localeCompare).
 * - Finite IEEE-754 numbers serialized per ES6 Number-to-String (`-0` -> `"0"`).
 * - Rejects NaN, Infinity, and lone UTF-16 surrogates.
 */
export function canonicalizeJcs(value) {
  if (value === null) return 'null';
  switch (typeof value) {
    case 'boolean':
      return value ? 'true' : 'false';
    case 'number':
      if (!Number.isFinite(value)) {
        throw new Error(`RFC 8785 JCS cannot serialize non-finite number: ${String(value)}.`);
      }
      return Object.is(value, -0) ? '0' : JSON.stringify(value);
    case 'string':
      if (hasLoneSurrogate(value)) {
        throw new Error('RFC 8785 JCS refuses strings containing lone UTF-16 surrogates.');
      }
      return JSON.stringify(value);
    case 'object': {
      if (Array.isArray(value)) {
        const items = value.map((item) => (item === undefined ? 'null' : canonicalizeJcs(item)));
        return `[${items.join(',')}]`;
      }
      const keys = Object.keys(value)
        .filter((k) => value[k] !== undefined)
        .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
      const parts = [];
      for (const key of keys) {
        if (hasLoneSurrogate(key)) {
          throw new Error('RFC 8785 JCS refuses object keys containing lone UTF-16 surrogates.');
        }
        parts.push(`${JSON.stringify(key)}:${canonicalizeJcs(value[key])}`);
      }
      return `{${parts.join(',')}}`;
    }
    default:
      throw new Error(`RFC 8785 JCS cannot serialize value of type "${typeof value}".`);
  }
}

/**
 * Builds the exact domain-separated signing input:
 *   ASCII(domainTag) || 0x00 || UTF8(JCS(document_without_signatures))
 */
export function buildSigningInput(domainTag, document) {
  if (typeof domainTag !== 'string' || domainTag.length === 0 || /[^\x20-\x7e]/.test(domainTag)) {
    throw new Error(`Invalid domain separator "${domainTag}": must be non-empty printable ASCII.`);
  }
  const withoutSignatures = {};
  for (const [k, v] of Object.entries(document)) {
    if (k === 'signatures') continue;
    withoutSignatures[k] = v;
  }
  const jcs = canonicalizeJcs(withoutSignatures);
  return Buffer.concat([Buffer.from(domainTag, 'ascii'), Buffer.from([0x00]), Buffer.from(jcs, 'utf8')]);
}

// ---------------------------------------------------------------------------
// Strict Wire Schema Validators (Part 1 §1.4 & Part 2 §2.1-§2.2)
// ---------------------------------------------------------------------------

function asPlainObject(value, label) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error(`${label} must be a JSON object.`);
  }
  return value;
}

function assertAllowedKeys(obj, allowed, label) {
  const set = new Set(allowed);
  for (const key of Object.keys(obj)) {
    if (!set.has(key)) {
      throw new Error(`${label} contains unexpected property "${key}".`);
    }
  }
}

function isValidSemver(version) {
  if (typeof version !== 'string') return false;
  const match = SEMVER_RE.exec(version);
  if (!match) return false;
  if (match[4]) {
    for (const ident of match[4].split('.')) {
      if (ident === '' || !/^[0-9A-Za-z-]+$/.test(ident)) return false;
    }
  }
  return true;
}

function assertIsoDateTime(value, label) {
  if (typeof value !== 'string' || !ISO_DATETIME_RE.test(value)) {
    throw new Error(`${label} must be an ISO 8601 date-time string.`);
  }
  if (!Number.isFinite(Date.parse(value))) {
    throw new Error(`${label} is not a valid date-time.`);
  }
  return value;
}

function assertHttpUri(value, label) {
  if (typeof value !== 'string') {
    throw new Error(`${label} must be a URI string.`);
  }
  let parsed;
  try {
    parsed = new URL(value);
  } catch {
    throw new Error(`${label} is not a valid URI.`);
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error(`${label} must use https or http.`);
  }
  return value;
}

function assertBase64(value, label, minLength = 1, maxLength = Infinity) {
  if (
    typeof value !== 'string' ||
    value.length < minLength ||
    value.length > maxLength ||
    value.length % 4 !== 0 ||
    !BASE64_RE.test(value)
  ) {
    throw new Error(`${label} must be a valid base64 string.`);
  }
  return value;
}

export function parseHybridPublicKeys(value, label = 'publicKeys') {
  const obj = asPlainObject(value, label);
  assertAllowedKeys(obj, ['ed25519SpkiBase64', 'mldsa65SpkiBase64'], label);
  return {
    ed25519SpkiBase64: assertBase64(obj.ed25519SpkiBase64, `${label}.ed25519SpkiBase64`, 56, 64),
    mldsa65SpkiBase64: assertBase64(obj.mldsa65SpkiBase64, `${label}.mldsa65SpkiBase64`, 2600, 2700),
  };
}

export function parseHybridSignatures(value, label = 'signatures') {
  const obj = asPlainObject(value, label);
  assertAllowedKeys(obj, ['ed25519', 'mldsa65'], label);
  return {
    ed25519: assertBase64(obj.ed25519, `${label}.ed25519`, 80, 96),
    mldsa65: assertBase64(obj.mldsa65, `${label}.mldsa65`, 4400, 4424),
  };
}

export function parseSigningCert(value, label = 'signingCert') {
  const obj = asPlainObject(value, label);
  assertAllowedKeys(
    obj,
    ['format', 'keyId', 'issuerRootKeyId', 'purpose', 'notBefore', 'notAfter', 'publicKeys', 'signatures'],
    label,
  );
  if (obj.format !== SIGNING_CERT_FORMAT) {
    throw new Error(`${label}.format must be "${SIGNING_CERT_FORMAT}".`);
  }
  if (typeof obj.keyId !== 'string' || !RELEASE_KEY_ID_RE.test(obj.keyId)) {
    throw new Error(`${label}.keyId must match release-YYYY-vN or timestamp-YYYY-vN.`);
  }
  if (typeof obj.issuerRootKeyId !== 'string' || !ROOT_KEY_ID_RE.test(obj.issuerRootKeyId)) {
    throw new Error(`${label}.issuerRootKeyId must match root-YYYY-vN.`);
  }
  if (typeof obj.purpose !== 'string' || !SIGNING_CERT_PURPOSE_SET.has(obj.purpose)) {
    throw new Error(`${label}.purpose must be "update-feed-signing" or "update-timestamp-signing".`);
  }
  const notBefore = assertIsoDateTime(obj.notBefore, `${label}.notBefore`);
  const notAfter = assertIsoDateTime(obj.notAfter, `${label}.notAfter`);
  const spanMs = Date.parse(notAfter) - Date.parse(notBefore);
  if (spanMs <= 0) {
    throw new Error(`${label}.notAfter must be later than notBefore.`);
  }
  if (spanMs > MAX_CERT_VALIDITY_MS) {
    throw new Error(`${label} validity window exceeds 370 days.`);
  }
  return {
    format: SIGNING_CERT_FORMAT,
    keyId: obj.keyId,
    issuerRootKeyId: obj.issuerRootKeyId,
    purpose: obj.purpose,
    notBefore,
    notAfter,
    publicKeys: parseHybridPublicKeys(obj.publicKeys, `${label}.publicKeys`),
    signatures: parseHybridSignatures(obj.signatures, `${label}.signatures`),
  };
}

export function parseKeyRevocationList(value, label = 'revocations') {
  const obj = asPlainObject(value, label);
  assertAllowedKeys(
    obj,
    ['format', 'issuerRootKeyId', 'sequence', 'publishedAt', 'expiresAt', 'revokedKeys', 'signatures'],
    label,
  );
  if (obj.format !== KEY_REVOCATION_FORMAT) {
    throw new Error(`${label}.format must be "${KEY_REVOCATION_FORMAT}".`);
  }
  if (typeof obj.issuerRootKeyId !== 'string' || !ROOT_KEY_ID_RE.test(obj.issuerRootKeyId)) {
    throw new Error(`${label}.issuerRootKeyId must match root-YYYY-vN.`);
  }
  if (typeof obj.sequence !== 'number' || !Number.isInteger(obj.sequence) || obj.sequence < 1) {
    throw new Error(`${label}.sequence must be an integer >= 1.`);
  }
  const publishedAt = assertIsoDateTime(obj.publishedAt, `${label}.publishedAt`);
  let expiresAt;
  if (obj.expiresAt !== undefined) {
    expiresAt = assertIsoDateTime(obj.expiresAt, `${label}.expiresAt`);
    if (Date.parse(expiresAt) <= Date.parse(publishedAt)) {
      throw new Error(`${label}.expiresAt must be later than publishedAt.`);
    }
  }
  if (!Array.isArray(obj.revokedKeys)) {
    throw new Error(`${label}.revokedKeys must be an array.`);
  }
  const revokedKeys = obj.revokedKeys.map((item, idx) => {
    const entry = asPlainObject(item, `${label}.revokedKeys[${idx}]`);
    assertAllowedKeys(entry, ['keyId', 'revokedAt', 'reason'], `${label}.revokedKeys[${idx}]`);
    if (typeof entry.keyId !== 'string' || entry.keyId.trim() === '') {
      throw new Error(`${label}.revokedKeys[${idx}].keyId must be a non-empty string.`);
    }
    const revokedAt = assertIsoDateTime(entry.revokedAt, `${label}.revokedKeys[${idx}].revokedAt`);
    if (typeof entry.reason !== 'string' || !REVOCATION_REASONS.has(entry.reason)) {
      throw new Error(`${label}.revokedKeys[${idx}].reason is invalid.`);
    }
    return { keyId: entry.keyId, revokedAt, reason: entry.reason };
  });
  return {
    format: KEY_REVOCATION_FORMAT,
    issuerRootKeyId: obj.issuerRootKeyId,
    sequence: obj.sequence,
    publishedAt,
    ...(expiresAt !== undefined ? { expiresAt } : {}),
    revokedKeys,
    signatures: parseHybridSignatures(obj.signatures, `${label}.signatures`),
  };
}

function parseSchemaVersionMap(value, min, label) {
  const obj = asPlainObject(value, label);
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    if (typeof v !== 'number' || !Number.isInteger(v) || v < min) {
      throw new Error(`${label}.${k} must be an integer >= ${min}.`);
    }
    out[k] = v;
  }
  return out;
}

export function parseReleaseManifest(value, label = 'releaseManifest') {
  const obj = asPlainObject(value, label);
  assertAllowedKeys(
    obj,
    [
      'format',
      'app',
      'version',
      'channel',
      'releasedAt',
      'category',
      'platforms',
      'summary',
      'security',
      'migration',
      'manualInstallBelowVersion',
      'manualReason',
      'wireProtocolVersion',
      'minCompatibleHostVersion',
      'maxCompatibleHostVersion',
    ],
    label,
  );
  if (obj.format !== RELEASE_MANIFEST_FORMAT) {
    throw new Error(`${label}.format must be "${RELEASE_MANIFEST_FORMAT}".`);
  }
  if (typeof obj.app !== 'string' || !APP_ID_RE.test(obj.app)) {
    throw new Error(`${label}.app must be lowercase letters and digits.`);
  }
  if (!isValidSemver(obj.version)) {
    throw new Error(`${label}.version must be a valid semantic version.`);
  }
  if (obj.channel !== 'latest' && obj.channel !== 'beta') {
    throw new Error(`${label}.channel must be "latest" or "beta".`);
  }
  const releasedAt = assertIsoDateTime(obj.releasedAt, `${label}.releasedAt`);
  if (typeof obj.category !== 'string' || !UPDATE_CATEGORIES.has(obj.category)) {
    throw new Error(`${label}.category is invalid.`);
  }
  if (!Array.isArray(obj.platforms) || obj.platforms.length === 0) {
    throw new Error(`${label}.platforms must be a non-empty array.`);
  }
  const platforms = obj.platforms.map((p, idx) => {
    if (typeof p !== 'string' || !UPDATE_PLATFORMS.has(p)) {
      throw new Error(`${label}.platforms[${idx}] is invalid.`);
    }
    return p;
  });
  if (typeof obj.summary !== 'string' || obj.summary.length < 8 || obj.summary.length > 200) {
    throw new Error(`${label}.summary must be between 8 and 200 characters.`);
  }
  if (typeof obj.wireProtocolVersion !== 'number' || !Number.isInteger(obj.wireProtocolVersion) || obj.wireProtocolVersion < 1) {
    throw new Error(`${label}.wireProtocolVersion must be an integer >= 1.`);
  }

  let security;
  if (obj.security !== undefined) {
    if (obj.security === null) {
      security = null;
    } else {
      const sec = asPlainObject(obj.security, `${label}.security`);
      assertAllowedKeys(sec, ['scope', 'advisoryId', 'pauseSurfaceUntilUpdated'], `${label}.security`);
      if (typeof sec.scope !== 'string' || !SECURITY_SCOPES.has(sec.scope)) {
        throw new Error(`${label}.security.scope is invalid.`);
      }
      if (typeof sec.pauseSurfaceUntilUpdated !== 'boolean') {
        throw new Error(`${label}.security.pauseSurfaceUntilUpdated must be a boolean.`);
      }
      if (sec.advisoryId !== undefined) {
        if (typeof sec.advisoryId !== 'string' || !ADVISORY_ID_RE.test(sec.advisoryId)) {
          throw new Error(`${label}.security.advisoryId is invalid.`);
        }
      }
      security = {
        scope: sec.scope,
        ...(sec.advisoryId !== undefined ? { advisoryId: sec.advisoryId } : {}),
        pauseSurfaceUntilUpdated: sec.pauseSurfaceUntilUpdated,
      };
    }
  }

  let migration;
  if (obj.migration !== undefined) {
    if (obj.migration === null) {
      migration = null;
    } else {
      const mig = asPlainObject(obj.migration, `${label}.migration`);
      assertAllowedKeys(
        mig,
        ['fromSchemaVersions', 'toSchemaVersions', 'estimatedDurationSeconds', 'description', 'downgradeSupported'],
        `${label}.migration`,
      );
      const fromSchemaVersions = parseSchemaVersionMap(mig.fromSchemaVersions, 0, `${label}.migration.fromSchemaVersions`);
      const toSchemaVersions = parseSchemaVersionMap(mig.toSchemaVersions, 1, `${label}.migration.toSchemaVersions`);
      if (
        typeof mig.estimatedDurationSeconds !== 'number' ||
        !Number.isInteger(mig.estimatedDurationSeconds) ||
        mig.estimatedDurationSeconds < 1 ||
        mig.estimatedDurationSeconds > 3600
      ) {
        throw new Error(`${label}.migration.estimatedDurationSeconds must be an integer between 1 and 3600.`);
      }
      if (typeof mig.description !== 'string' || mig.description.length < 10 || mig.description.length > 240) {
        throw new Error(`${label}.migration.description must be between 10 and 240 characters.`);
      }
      if (mig.downgradeSupported !== false) {
        throw new Error(`${label}.migration.downgradeSupported must be false.`);
      }
      migration = {
        fromSchemaVersions,
        toSchemaVersions,
        estimatedDurationSeconds: mig.estimatedDurationSeconds,
        description: mig.description,
        downgradeSupported: false,
      };
    }
  }

  let manualInstallBelowVersion;
  if (obj.manualInstallBelowVersion !== undefined) {
    if (obj.manualInstallBelowVersion === null) manualInstallBelowVersion = null;
    else if (isValidSemver(obj.manualInstallBelowVersion)) manualInstallBelowVersion = obj.manualInstallBelowVersion;
    else throw new Error(`${label}.manualInstallBelowVersion must be a valid semantic version or null.`);
  }

  let manualReason;
  if (obj.manualReason !== undefined) {
    if (obj.manualReason === null) manualReason = null;
    else if (typeof obj.manualReason === 'string' && obj.manualReason.length <= 200) manualReason = obj.manualReason;
    else throw new Error(`${label}.manualReason must be a string <= 200 characters or null.`);
  }

  let minCompatibleHostVersion;
  if (obj.minCompatibleHostVersion !== undefined) {
    if (obj.minCompatibleHostVersion === null) minCompatibleHostVersion = null;
    else if (isValidSemver(obj.minCompatibleHostVersion)) minCompatibleHostVersion = obj.minCompatibleHostVersion;
    else throw new Error(`${label}.minCompatibleHostVersion must be a valid semantic version or null.`);
  }

  let maxCompatibleHostVersion;
  if (obj.maxCompatibleHostVersion !== undefined) {
    if (obj.maxCompatibleHostVersion === null) maxCompatibleHostVersion = null;
    else if (isValidSemver(obj.maxCompatibleHostVersion)) maxCompatibleHostVersion = obj.maxCompatibleHostVersion;
    else throw new Error(`${label}.maxCompatibleHostVersion must be a valid semantic version or null.`);
  }

  if (obj.category === 'security' && !security) {
    throw new Error(`${label}: category "security" requires a non-null security object.`);
  }
  if (obj.category === 'migration' && !migration) {
    throw new Error(`${label}: category "migration" requires a non-null migration object.`);
  }
  if (obj.category === 'manual') {
    if (!manualInstallBelowVersion) {
      throw new Error(`${label}: category "manual" requires manualInstallBelowVersion.`);
    }
    if (!manualReason || manualReason.length < 8) {
      throw new Error(`${label}: category "manual" requires manualReason (at least 8 characters).`);
    }
  }

  return {
    format: RELEASE_MANIFEST_FORMAT,
    app: obj.app,
    version: obj.version,
    channel: obj.channel,
    releasedAt,
    category: obj.category,
    platforms,
    summary: obj.summary,
    ...(security !== undefined ? { security } : {}),
    ...(migration !== undefined ? { migration } : {}),
    ...(manualInstallBelowVersion !== undefined ? { manualInstallBelowVersion } : {}),
    ...(manualReason !== undefined ? { manualReason } : {}),
    wireProtocolVersion: obj.wireProtocolVersion,
    ...(minCompatibleHostVersion !== undefined ? { minCompatibleHostVersion } : {}),
    ...(maxCompatibleHostVersion !== undefined ? { maxCompatibleHostVersion } : {}),
  };
}

function parseArtifactEntry(value, label) {
  const obj = asPlainObject(value, label);
  assertAllowedKeys(
    obj,
    ['filename', 'url', 'sizeBytes', 'sha256', 'sha512', 'blockmapUrl', 'blockmapSha256', 'updaterManifestUrl'],
    label,
  );
  if (
    typeof obj.filename !== 'string' ||
    obj.filename.trim() === '' ||
    obj.filename.includes('/') ||
    obj.filename.includes('\\') ||
    obj.filename.includes('..')
  ) {
    throw new Error(`${label}.filename must be a safe basename.`);
  }
  const url = assertHttpUri(obj.url, `${label}.url`);
  if (typeof obj.sizeBytes !== 'number' || !Number.isInteger(obj.sizeBytes) || obj.sizeBytes < 1) {
    throw new Error(`${label}.sizeBytes must be an integer >= 1.`);
  }
  if (typeof obj.sha256 !== 'string' || !SHA256_RE.test(obj.sha256)) {
    throw new Error(`${label}.sha256 must be 64 lowercase hex characters.`);
  }
  const out = {
    filename: obj.filename,
    url,
    sizeBytes: obj.sizeBytes,
    sha256: obj.sha256,
  };
  if (obj.sha512 !== undefined) {
    if (typeof obj.sha512 !== 'string' || obj.sha512.length === 0) {
      throw new Error(`${label}.sha512 must be a non-empty string.`);
    }
    out.sha512 = obj.sha512;
  }
  if (obj.blockmapUrl !== undefined) {
    out.blockmapUrl = obj.blockmapUrl === null ? null : assertHttpUri(obj.blockmapUrl, `${label}.blockmapUrl`);
  }
  if (obj.blockmapSha256 !== undefined) {
    if (obj.blockmapSha256 === null) out.blockmapSha256 = null;
    else if (typeof obj.blockmapSha256 === 'string' && SHA256_RE.test(obj.blockmapSha256)) {
      out.blockmapSha256 = obj.blockmapSha256;
    } else {
      throw new Error(`${label}.blockmapSha256 must be 64 lowercase hex characters or null.`);
    }
  }
  if (obj.updaterManifestUrl !== undefined) {
    out.updaterManifestUrl =
      obj.updaterManifestUrl === null ? null : assertHttpUri(obj.updaterManifestUrl, `${label}.updaterManifestUrl`);
  }
  return out;
}

function parseChannelHead(value, label) {
  const obj = asPlainObject(value, label);
  assertAllowedKeys(obj, ['version', 'artifacts', 'additionalArtifacts'], label);
  if (!isValidSemver(obj.version)) {
    throw new Error(`${label}.version must be a valid semantic version.`);
  }
  const rawArtifacts = asPlainObject(obj.artifacts, `${label}.artifacts`);
  const artifacts = {};
  const seenFilenames = new Set();
  for (const [key, entry] of Object.entries(rawArtifacts)) {
    const parsed = parseArtifactEntry(entry, `${label}.artifacts[${key}]`);
    if (seenFilenames.has(parsed.filename)) {
      throw new Error(`${label}.artifacts[${key}] contains duplicate filename "${parsed.filename}".`);
    }
    seenFilenames.add(parsed.filename);
    artifacts[key] = parsed;
  }

  let additionalArtifacts;
  if (obj.additionalArtifacts !== undefined) {
    if (!Array.isArray(obj.additionalArtifacts)) {
      throw new Error(`${label}.additionalArtifacts must be an array.`);
    }
    additionalArtifacts = obj.additionalArtifacts.map((entry, idx) => {
      const parsed = parseArtifactEntry(entry, `${label}.additionalArtifacts[${idx}]`);
      if (seenFilenames.has(parsed.filename)) {
        throw new Error(`${label}.additionalArtifacts[${idx}] contains duplicate filename "${parsed.filename}".`);
      }
      seenFilenames.add(parsed.filename);
      return parsed;
    });
  }

  return {
    version: obj.version,
    artifacts,
    ...(additionalArtifacts !== undefined ? { additionalArtifacts } : {}),
  };
}

export function parseUpdateFeedDocument(value, label = 'updateFeed') {
  const obj = asPlainObject(value, label);
  assertAllowedKeys(
    obj,
    [
      'format',
      'app',
      'feedSequence',
      'publishedAt',
      'expiresAt',
      'revocationsUrl',
      'channels',
      'releases',
      'signingCert',
      'signatures',
    ],
    label,
  );
  if (obj.format !== UPDATE_FEED_FORMAT) {
    throw new Error(`${label}.format must be "${UPDATE_FEED_FORMAT}".`);
  }
  if (typeof obj.app !== 'string' || !APP_ID_RE.test(obj.app)) {
    throw new Error(`${label}.app must be lowercase letters and digits.`);
  }
  if (typeof obj.feedSequence !== 'number' || !Number.isInteger(obj.feedSequence) || obj.feedSequence < 1) {
    throw new Error(`${label}.feedSequence must be an integer >= 1.`);
  }
  const publishedAt = assertIsoDateTime(obj.publishedAt, `${label}.publishedAt`);
  let expiresAt;
  if (obj.expiresAt !== undefined) {
    expiresAt = assertIsoDateTime(obj.expiresAt, `${label}.expiresAt`);
    const spanMs = Date.parse(expiresAt) - Date.parse(publishedAt);
    if (spanMs <= 0) {
      throw new Error(`${label}.expiresAt must be later than publishedAt.`);
    }
    if (spanMs > MAX_FEED_VALIDITY_MS) {
      throw new Error(`${label} validity window exceeds ${MAX_FEED_VALIDITY_DAYS} days.`);
    }
  }
  const revocationsUrl = assertHttpUri(obj.revocationsUrl, `${label}.revocationsUrl`);
  const channelsObj = asPlainObject(obj.channels, `${label}.channels`);
  assertAllowedKeys(channelsObj, ['latest', 'beta'], `${label}.channels`);
  const latest = parseChannelHead(channelsObj.latest, `${label}.channels.latest`);
  const beta = channelsObj.beta !== undefined ? parseChannelHead(channelsObj.beta, `${label}.channels.beta`) : undefined;
  if (!Array.isArray(obj.releases) || obj.releases.length === 0) {
    throw new Error(`${label}.releases must be a non-empty array.`);
  }
  const releases = obj.releases.map((item, idx) => {
    const manifest = parseReleaseManifest(item, `${label}.releases[${idx}]`);
    if (manifest.app !== obj.app) {
      throw new Error(`${label}.releases[${idx}].app "${manifest.app}" disagrees with feed app "${obj.app}".`);
    }
    return manifest;
  });
  return {
    format: UPDATE_FEED_FORMAT,
    app: obj.app,
    feedSequence: obj.feedSequence,
    publishedAt,
    ...(expiresAt !== undefined ? { expiresAt } : {}),
    revocationsUrl,
    channels: { latest, ...(beta ? { beta } : {}) },
    releases,
    signingCert: parseSigningCert(obj.signingCert, `${label}.signingCert`),
    signatures: parseHybridSignatures(obj.signatures, `${label}.signatures`),
  };
}

function parseTimestampDescriptor(value, label) {
  const obj = asPlainObject(value, label);
  assertAllowedKeys(obj, ['sequence', 'sha256', 'sizeBytes'], label);
  if (typeof obj.sequence !== 'number' || !Number.isInteger(obj.sequence) || obj.sequence < 1) {
    throw new Error(`${label}.sequence must be an integer >= 1.`);
  }
  if (typeof obj.sha256 !== 'string' || !SHA256_RE.test(obj.sha256)) {
    throw new Error(`${label}.sha256 must be 64 lowercase hex characters.`);
  }
  if (typeof obj.sizeBytes !== 'number' || !Number.isInteger(obj.sizeBytes) || obj.sizeBytes < 1) {
    throw new Error(`${label}.sizeBytes must be an integer >= 1.`);
  }
  return {
    sequence: obj.sequence,
    sha256: obj.sha256,
    sizeBytes: obj.sizeBytes,
  };
}

export function parseUpdateTimestampDocument(value, label = 'updateTimestamp') {
  const obj = asPlainObject(value, label);
  assertAllowedKeys(
    obj,
    [
      'format',
      'app',
      'timestampSequence',
      'publishedAt',
      'expiresAt',
      'feed',
      'revocations',
      'signingCert',
      'signatures',
    ],
    label,
  );
  if (obj.format !== UPDATE_TIMESTAMP_FORMAT) {
    throw new Error(`${label}.format must be "${UPDATE_TIMESTAMP_FORMAT}".`);
  }
  if (typeof obj.app !== 'string' || !APP_ID_RE.test(obj.app)) {
    throw new Error(`${label}.app must be lowercase letters and digits.`);
  }
  if (
    typeof obj.timestampSequence !== 'number' ||
    !Number.isInteger(obj.timestampSequence) ||
    obj.timestampSequence < 1
  ) {
    throw new Error(`${label}.timestampSequence must be an integer >= 1.`);
  }
  const publishedAt = assertIsoDateTime(obj.publishedAt, `${label}.publishedAt`);
  const expiresAt = assertIsoDateTime(obj.expiresAt, `${label}.expiresAt`);
  const spanMs = Date.parse(expiresAt) - Date.parse(publishedAt);
  if (spanMs <= 0) {
    throw new Error(`${label}.expiresAt must be later than publishedAt.`);
  }
  if (spanMs > MAX_TIMESTAMP_VALIDITY_MS) {
    throw new Error(`${label} validity window exceeds ${MAX_TIMESTAMP_VALIDITY_DAYS} days.`);
  }
  return {
    format: UPDATE_TIMESTAMP_FORMAT,
    app: obj.app,
    timestampSequence: obj.timestampSequence,
    publishedAt,
    expiresAt,
    feed: parseTimestampDescriptor(obj.feed, `${label}.feed`),
    revocations: parseTimestampDescriptor(obj.revocations, `${label}.revocations`),
    signingCert: parseSigningCert(obj.signingCert, `${label}.signingCert`),
    signatures: parseHybridSignatures(obj.signatures, `${label}.signatures`),
  };
}

// ---------------------------------------------------------------------------
// Strict Dual Cryptographic Verification (Ed25519 AND ML-DSA-65)
// ---------------------------------------------------------------------------

function decodeStrictBase64(b64, expectedLength) {
  if (typeof b64 !== 'string' || b64.length === 0 || b64.length % 4 !== 0 || !BASE64_RE.test(b64)) {
    return null;
  }
  const buf = Buffer.from(b64, 'base64');
  if (buf.length !== expectedLength) return null;
  if (buf.toString('base64') !== b64) return null;
  return buf;
}

function importPublicKeyStrict(spkiBase64, expectedType, expectedBytes) {
  const der = decodeStrictBase64(spkiBase64, expectedBytes);
  if (!der) return null;
  try {
    const key = createPublicKey({ key: der, format: 'der', type: 'spki' });
    if (key.asymmetricKeyType !== expectedType) return null;
    return key;
  } catch {
    return null;
  }
}

/**
 * Verifies BOTH Ed25519 AND ML-DSA-65 signatures over `domainTag || 0x00 || JCS(document)`.
 * Fails closed if either signature or key is missing, malformed, or invalid.
 */
export function verifyHybridDocument(domainTag, document, publicKeys) {
  if (!document || typeof document !== 'object' || Array.isArray(document)) {
    return { ok: false, code: 'invalid_document', reason: 'Document must be a JSON object.' };
  }
  const rawSigs = document.signatures;
  if (!rawSigs || typeof rawSigs !== 'object' || Array.isArray(rawSigs)) {
    return { ok: false, code: 'missing_signatures', reason: 'Document is missing signatures.' };
  }
  if (typeof rawSigs.ed25519 !== 'string' || typeof rawSigs.mldsa65 !== 'string') {
    return {
      ok: false,
      code: 'missing_signature_algorithm',
      reason: 'Both ed25519 and mldsa65 signatures are required.',
    };
  }

  const edSig = decodeStrictBase64(rawSigs.ed25519, ED25519_SIGNATURE_BYTES);
  if (!edSig) {
    return {
      ok: false,
      code: 'invalid_ed25519_signature',
      reason: 'Ed25519 signature is malformed or has an invalid length.',
    };
  }
  const dsaSig = decodeStrictBase64(rawSigs.mldsa65, MLDSA65_SIGNATURE_BYTES);
  if (!dsaSig) {
    return {
      ok: false,
      code: 'invalid_mldsa65_signature',
      reason: 'ML-DSA-65 signature is malformed or has an invalid length.',
    };
  }

  const edPub = importPublicKeyStrict(publicKeys.ed25519SpkiBase64, 'ed25519', ED25519_SPKI_DER_BYTES);
  if (!edPub) {
    return { ok: false, code: 'invalid_ed25519_public_key', reason: 'Ed25519 SPKI public key is invalid.' };
  }
  const dsaPub = importPublicKeyStrict(publicKeys.mldsa65SpkiBase64, 'ml-dsa-65', MLDSA65_SPKI_DER_BYTES);
  if (!dsaPub) {
    return { ok: false, code: 'invalid_mldsa65_public_key', reason: 'ML-DSA-65 SPKI public key is invalid.' };
  }

  let input;
  try {
    input = buildSigningInput(domainTag, document);
  } catch (err) {
    return { ok: false, code: 'canonicalization_failed', reason: err instanceof Error ? err.message : String(err) };
  }

  let edValid = false;
  let dsaValid = false;
  try {
    edValid = crypto.verify(null, input, edPub, edSig);
  } catch {
    edValid = false;
  }
  try {
    dsaValid = crypto.verify(null, input, dsaPub, dsaSig);
  } catch {
    dsaValid = false;
  }

  if (!edValid) {
    return { ok: false, code: 'ed25519_verification_failed', reason: 'Ed25519 signature verification failed.' };
  }
  if (!dsaValid) {
    return { ok: false, code: 'mldsa65_verification_failed', reason: 'ML-DSA-65 signature verification failed.' };
  }
  return { ok: true };
}

function resolveTimeMs(value) {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return Date.parse(value);
  if (value instanceof Date) return value.getTime();
  return Number.NaN;
}

function resolveVerificationClock(options = {}) {
  const nowMs = resolveTimeMs(options.now === undefined ? Date.now() : options.now);
  if (!Number.isFinite(nowMs)) {
    return { ok: false, code: 'invalid_current_time', reason: 'Current time (now) is not valid.' };
  }
  const skewMs = options.clockSkewToleranceMs === undefined ? CLOCK_SKEW_TOLERANCE_MS : options.clockSkewToleranceMs;
  if (typeof skewMs !== 'number' || !Number.isFinite(skewMs) || skewMs < 0) {
    return {
      ok: false,
      code: 'invalid_clock_skew',
      reason: 'Clock skew tolerance must be a non-negative finite number.',
    };
  }
  return { ok: true, nowMs, skewMs };
}

function toRevokedKeySet(...sources) {
  const out = new Set();
  for (const src of sources) {
    if (!src) continue;
    for (const id of src) {
      if (typeof id === 'string' && id !== '') out.add(id);
    }
  }
  return out;
}

export function verifyReleaseCertificate(cert, options = {}) {
  let parsed;
  try {
    parsed = parseSigningCert(cert);
  } catch (err) {
    return { ok: false, code: 'invalid_cert_schema', reason: err instanceof Error ? err.message : String(err) };
  }

  const rawAllowedPurposes = options.allowedPurposes === undefined ? FEED_SIGNING_PURPOSES : options.allowedPurposes;
  const allowed =
    rawAllowedPurposes instanceof Set
      ? rawAllowedPurposes
      : new Set(Array.isArray(rawAllowedPurposes) ? rawAllowedPurposes : [rawAllowedPurposes]);
  if (!allowed.has(parsed.purpose)) {
    return {
      ok: false,
      code: 'cert_wrong_purpose',
      reason: `Signing certificate "${parsed.keyId}" has purpose "${parsed.purpose}", expected ${[...allowed].join(' or ')}.`,
    };
  }

  const revoked = toRevokedKeySet(options.revokedKeyIds);
  if (revoked.has(parsed.issuerRootKeyId)) {
    return { ok: false, code: 'root_key_revoked', reason: `Issuer root key "${parsed.issuerRootKeyId}" is revoked.` };
  }
  if (revoked.has(parsed.keyId)) {
    return { ok: false, code: 'release_key_revoked', reason: `Release signing key "${parsed.keyId}" is revoked.` };
  }

  const clock = resolveVerificationClock(options);
  if (!clock.ok) return clock;
  const { nowMs, skewMs } = clock;

  const rootLookup = findColdRootAnchor(parsed.issuerRootKeyId, options.trustAnchors ?? COMPILED_COLD_ROOT_KEYS);
  if (!rootLookup.ok) return rootLookup;
  const root = rootLookup.anchor;

  const rootNotBeforeMs = Date.parse(root.notBefore);
  const rootNotAfterMs = Date.parse(root.notAfter);
  const certNotBeforeMs = Date.parse(parsed.notBefore);
  const certNotAfterMs = Date.parse(parsed.notAfter);

  if (nowMs + skewMs < rootNotBeforeMs || nowMs > rootNotAfterMs) {
    return {
      ok: false,
      code: 'root_key_expired',
      reason: `Root key "${root.keyId}" is outside its validity window [${root.notBefore}, ${root.notAfter}] at current time ${new Date(nowMs).toISOString()}.`,
    };
  }
  if (nowMs + skewMs < certNotBeforeMs || nowMs > certNotAfterMs) {
    return {
      ok: false,
      code: 'cert_outside_validity_window',
      reason: `Signing certificate "${parsed.keyId}" is outside its validity window [${parsed.notBefore}, ${parsed.notAfter}] at current time ${new Date(nowMs).toISOString()}.`,
    };
  }

  if (options.referenceTime !== undefined) {
    const refMs = resolveTimeMs(options.referenceTime);
    if (!Number.isFinite(refMs)) {
      return { ok: false, code: 'invalid_reference_time', reason: 'Reference time is not valid.' };
    }
    if (refMs < rootNotBeforeMs || refMs > rootNotAfterMs) {
      return {
        ok: false,
        code: 'root_key_expired',
        reason: `Root key "${root.keyId}" is outside its validity window [${root.notBefore}, ${root.notAfter}] at reference time ${new Date(refMs).toISOString()}.`,
      };
    }
    if (refMs < certNotBeforeMs || refMs > certNotAfterMs) {
      return {
        ok: false,
        code: 'cert_outside_validity_window',
        reason: `Signing certificate "${parsed.keyId}" is outside its validity window [${parsed.notBefore}, ${parsed.notAfter}] at reference time ${new Date(refMs).toISOString()}.`,
      };
    }
  }

  const sigCheck = verifyHybridDocument(DOMAIN_SIGNING_CERT, parsed, {
    ed25519SpkiBase64: root.ed25519SpkiBase64,
    mldsa65SpkiBase64: root.mldsa65SpkiBase64,
  });
  if (!sigCheck.ok) {
    return { ok: false, code: `cert_${sigCheck.code}`, reason: `Certificate verification failed: ${sigCheck.reason}` };
  }
  return { ok: true, value: parsed };
}

export function verifyRevocationList(doc, options = {}) {
  let parsed;
  try {
    parsed = parseKeyRevocationList(doc);
  } catch (err) {
    return { ok: false, code: 'invalid_revocation_schema', reason: err instanceof Error ? err.message : String(err) };
  }

  if (options.minSequence !== undefined && parsed.sequence < options.minSequence) {
    return {
      ok: false,
      code: 'revocation_sequence_rollback',
      reason: `Revocation sequence ${parsed.sequence} is lower than minimum monotonic sequence ${options.minSequence}.`,
    };
  }

  const clock = resolveVerificationClock(options);
  if (!clock.ok) return clock;
  const { nowMs, skewMs } = clock;

  const publishedMs = Date.parse(parsed.publishedAt);
  if (publishedMs > nowMs + skewMs) {
    return {
      ok: false,
      code: 'revocation_published_in_future',
      reason: `Revocation list publishedAt "${parsed.publishedAt}" is in the future beyond clock-skew tolerance.`,
    };
  }
  if (parsed.expiresAt !== undefined && nowMs > Date.parse(parsed.expiresAt)) {
    return {
      ok: false,
      code: 'revocation_expired',
      reason: `Revocation list expired at "${parsed.expiresAt}".`,
    };
  }

  const revoked = toRevokedKeySet(options.revokedKeyIds);
  if (revoked.has(parsed.issuerRootKeyId)) {
    return { ok: false, code: 'root_key_revoked', reason: `Issuer root key "${parsed.issuerRootKeyId}" is revoked.` };
  }

  const rootLookup = findColdRootAnchor(parsed.issuerRootKeyId, options.trustAnchors ?? COMPILED_COLD_ROOT_KEYS);
  if (!rootLookup.ok) return rootLookup;
  const root = rootLookup.anchor;

  const rootNotBeforeMs = Date.parse(root.notBefore);
  const rootNotAfterMs = Date.parse(root.notAfter);
  if (nowMs + skewMs < rootNotBeforeMs || nowMs > rootNotAfterMs) {
    return {
      ok: false,
      code: 'root_key_expired',
      reason: `Root key "${root.keyId}" is outside its validity window [${root.notBefore}, ${root.notAfter}] at current time ${new Date(nowMs).toISOString()}.`,
    };
  }
  if (publishedMs < rootNotBeforeMs || publishedMs > rootNotAfterMs) {
    return {
      ok: false,
      code: 'root_key_expired',
      reason: `Root key "${root.keyId}" is outside its validity window [${root.notBefore}, ${root.notAfter}] at publishedAt "${parsed.publishedAt}".`,
    };
  }

  const sigCheck = verifyHybridDocument(DOMAIN_KEY_REVOCATION, parsed, {
    ed25519SpkiBase64: root.ed25519SpkiBase64,
    mldsa65SpkiBase64: root.mldsa65SpkiBase64,
  });
  if (!sigCheck.ok) {
    return {
      ok: false,
      code: `revocation_${sigCheck.code}`,
      reason: `Revocation list verification failed: ${sigCheck.reason}`,
    };
  }
  return { ok: true, value: parsed };
}

/**
 * End-to-end verification of a dual-signed `minnex.update-feed/1` document:
 * 1. Validates strict wire schema (including optional `expiresAt`) and optional expectedApp parity.
 * 2. Enforces monotonic feedSequence floor, future-dating bound, and optional expiry at wall-clock `now`.
 * 3. Verifies optional revocations.json against Cold Root trust anchors at wall-clock `now`.
 * 4. Verifies embedded signingCert (Ed25519 AND ML-DSA-65) against Cold Root trust anchors,
 *    requiring `purpose === "update-feed-signing"`, validity window at BOTH wall-clock `now`
 *    and `feed.publishedAt`, and revocation status.
 * 5. Verifies BOTH Ed25519 AND ML-DSA-65 signatures over the feed using signingCert.publicKeys.
 */
export function verifyUpdateFeed(doc, options = {}) {
  let feed;
  try {
    feed = parseUpdateFeedDocument(doc);
  } catch (err) {
    return { ok: false, code: 'invalid_feed_schema', reason: err instanceof Error ? err.message : String(err) };
  }

  if (options.expectedApp !== undefined && feed.app !== options.expectedApp) {
    return {
      ok: false,
      code: 'feed_app_mismatch',
      reason: `Feed app "${feed.app}" does not match expected app "${options.expectedApp}".`,
    };
  }

  if (options.minFeedSequence !== undefined && feed.feedSequence < options.minFeedSequence) {
    return {
      ok: false,
      code: 'feed_sequence_rollback',
      reason: `Feed sequence ${feed.feedSequence} is lower than minimum monotonic sequence ${options.minFeedSequence}.`,
    };
  }

  const clock = resolveVerificationClock(options);
  if (!clock.ok) return clock;
  const { nowMs, skewMs } = clock;

  const publishedMs = Date.parse(feed.publishedAt);
  if (publishedMs > nowMs + skewMs) {
    return {
      ok: false,
      code: 'feed_published_in_future',
      reason: `Update feed publishedAt "${feed.publishedAt}" is in the future beyond clock-skew tolerance.`,
    };
  }
  if (feed.expiresAt !== undefined && nowMs > Date.parse(feed.expiresAt)) {
    return {
      ok: false,
      code: 'feed_expired',
      reason: `Update feed expired at "${feed.expiresAt}".`,
    };
  }

  const revokedKeyIds = toRevokedKeySet(options.cachedRevokedKeyIds, options.revokedKeyIds);
  let verifiedRevocations;
  if (options.revocations !== undefined && options.revocations !== null) {
    const revResult = verifyRevocationList(options.revocations, {
      trustAnchors: options.trustAnchors,
      minSequence: options.minRevocationSequence,
      now: nowMs,
      clockSkewToleranceMs: skewMs,
    });
    if (!revResult.ok) return revResult;
    verifiedRevocations = revResult.value;
    for (const entry of verifiedRevocations.revokedKeys) {
      revokedKeyIds.add(entry.keyId);
    }
  }

  const certResult = verifyReleaseCertificate(feed.signingCert, {
    trustAnchors: options.trustAnchors,
    referenceTime: feed.publishedAt,
    now: nowMs,
    clockSkewToleranceMs: skewMs,
    revokedKeyIds,
    allowedPurposes: FEED_SIGNING_PURPOSES,
  });
  if (!certResult.ok) return certResult;

  const feedSigCheck = verifyHybridDocument(DOMAIN_UPDATE_FEED, feed, certResult.value.publicKeys);
  if (!feedSigCheck.ok) {
    return {
      ok: false,
      code: `feed_${feedSigCheck.code}`,
      reason: `Update feed verification failed: ${feedSigCheck.reason}`,
    };
  }

  return {
    ok: true,
    value: {
      feed,
      ...(verifiedRevocations ? { revocations: verifiedRevocations } : {}),
    },
  };
}

/**
 * End-to-end verification of a dual-signed `minnex.update-timestamp/1` document:
 * 1. Validates strict wire schema and `0 < expiresAt - publishedAt <= 14d`.
 * 2. Enforces optional `expectedApp`, monotonic `minTimestampSequence`,
 *    `publishedAt <= now + 5m`, and `now <= expiresAt`.
 * 3. Verifies embedded `signingCert` (Ed25519 AND ML-DSA-65) with purpose
 *    `"update-timestamp-signing"` or `"update-feed-signing"`, checking BOTH root
 *    and signingCert validity against wall-clock `now` and `publishedAt`, plus `revokedKeyIds`.
 * 4. Verifies BOTH Ed25519 AND ML-DSA-65 signatures over `minnex.update-timestamp/1`.
 */
export function verifyUpdateTimestamp(doc, options = {}) {
  let timestamp;
  try {
    timestamp = parseUpdateTimestampDocument(doc);
  } catch (err) {
    return { ok: false, code: 'invalid_timestamp_schema', reason: err instanceof Error ? err.message : String(err) };
  }

  if (options.expectedApp !== undefined && timestamp.app !== options.expectedApp) {
    return {
      ok: false,
      code: 'timestamp_app_mismatch',
      reason: `Timestamp app "${timestamp.app}" does not match expected app "${options.expectedApp}".`,
    };
  }

  if (options.minTimestampSequence !== undefined && timestamp.timestampSequence < options.minTimestampSequence) {
    return {
      ok: false,
      code: 'timestamp_sequence_rollback',
      reason: `Timestamp sequence ${timestamp.timestampSequence} is lower than minimum monotonic sequence ${options.minTimestampSequence}.`,
    };
  }

  const clock = resolveVerificationClock(options);
  if (!clock.ok) return clock;
  const { nowMs, skewMs } = clock;

  const publishedMs = Date.parse(timestamp.publishedAt);
  if (publishedMs > nowMs + skewMs) {
    return {
      ok: false,
      code: 'timestamp_published_in_future',
      reason: `Timestamp publishedAt "${timestamp.publishedAt}" is in the future beyond clock-skew tolerance.`,
    };
  }
  if (nowMs > Date.parse(timestamp.expiresAt)) {
    return {
      ok: false,
      code: 'timestamp_expired',
      reason: `Update timestamp expired at "${timestamp.expiresAt}".`,
    };
  }

  const revokedKeyIds = toRevokedKeySet(options.revokedKeyIds, options.cachedRevokedKeyIds);
  if (options.revocations !== undefined && options.revocations !== null) {
    const revResult = verifyRevocationList(options.revocations, {
      trustAnchors: options.trustAnchors,
      minSequence: options.minRevocationSequence,
      now: nowMs,
      clockSkewToleranceMs: skewMs,
    });
    if (!revResult.ok) return revResult;
    for (const entry of revResult.value.revokedKeys) {
      revokedKeyIds.add(entry.keyId);
    }
  }

  const certResult = verifyReleaseCertificate(timestamp.signingCert, {
    trustAnchors: options.trustAnchors,
    referenceTime: timestamp.publishedAt,
    now: nowMs,
    clockSkewToleranceMs: skewMs,
    revokedKeyIds,
    allowedPurposes: TIMESTAMP_SIGNING_PURPOSES,
  });
  if (!certResult.ok) return certResult;

  const sigCheck = verifyHybridDocument(DOMAIN_UPDATE_TIMESTAMP, timestamp, certResult.value.publicKeys);
  if (!sigCheck.ok) {
    return {
      ok: false,
      code: `timestamp_${sigCheck.code}`,
      reason: `Update timestamp verification failed: ${sigCheck.reason}`,
    };
  }

  return { ok: true, value: timestamp };
}

/**
 * Verifies that raw bytes and sequence numbers of both `minnex-update.json` and
 * `revocations.json` match the signed descriptors inside a verified `minnex.update-timestamp/1`.
 */
export function verifyTimestampBindings(verifiedTimestamp, { feedBytes, feed, revocationsBytes, revocations } = {}) {
  if (!verifiedTimestamp || !feed) {
    return {
      ok: false,
      code: 'timestamp_binding_missing_input',
      reason: 'Verified timestamp and feed documents are required.',
    };
  }
  if (verifiedTimestamp.app !== feed.app) {
    return {
      ok: false,
      code: 'timestamp_app_mismatch',
      reason: `Timestamp app "${verifiedTimestamp.app}" does not match feed app "${feed.app}".`,
    };
  }
  if (feedBytes === undefined || feedBytes === null) {
    return {
      ok: false,
      code: 'timestamp_missing_feed_bytes',
      reason: 'Raw feed bytes are required to verify timestamp binding.',
    };
  }
  const feedBuf = Buffer.isBuffer(feedBytes) ? feedBytes : Buffer.from(String(feedBytes), 'utf8');
  if (feed.feedSequence !== verifiedTimestamp.feed.sequence) {
    return {
      ok: false,
      code: 'timestamp_feed_sequence_mismatch',
      reason: `Feed sequence ${feed.feedSequence} disagrees with timestamp.feed.sequence ${verifiedTimestamp.feed.sequence}.`,
    };
  }
  if (feedBuf.length !== verifiedTimestamp.feed.sizeBytes) {
    return {
      ok: false,
      code: 'timestamp_feed_size_mismatch',
      reason: `Feed raw byte length ${feedBuf.length} disagrees with timestamp.feed.sizeBytes ${verifiedTimestamp.feed.sizeBytes}.`,
    };
  }
  const actualFeedSha256 = crypto.createHash('sha256').update(feedBuf).digest('hex');
  if (actualFeedSha256 !== verifiedTimestamp.feed.sha256) {
    return {
      ok: false,
      code: 'timestamp_feed_sha256_mismatch',
      reason: `Feed raw SHA-256 "${actualFeedSha256}" disagrees with timestamp.feed.sha256 "${verifiedTimestamp.feed.sha256}".`,
    };
  }

  if (!revocations || revocationsBytes === undefined || revocationsBytes === null) {
    return {
      ok: false,
      code: 'timestamp_missing_revocations',
      reason: 'Verified revocations.json and raw bytes are required to verify timestamp binding.',
    };
  }
  const revBuf = Buffer.isBuffer(revocationsBytes) ? revocationsBytes : Buffer.from(String(revocationsBytes), 'utf8');
  if (revocations.sequence !== verifiedTimestamp.revocations.sequence) {
    return {
      ok: false,
      code: 'timestamp_revocations_sequence_mismatch',
      reason: `Revocations sequence ${revocations.sequence} disagrees with timestamp.revocations.sequence ${verifiedTimestamp.revocations.sequence}.`,
    };
  }
  if (revBuf.length !== verifiedTimestamp.revocations.sizeBytes) {
    return {
      ok: false,
      code: 'timestamp_revocations_size_mismatch',
      reason: `Revocations raw byte length ${revBuf.length} disagrees with timestamp.revocations.sizeBytes ${verifiedTimestamp.revocations.sizeBytes}.`,
    };
  }
  const actualRevSha256 = crypto.createHash('sha256').update(revBuf).digest('hex');
  if (actualRevSha256 !== verifiedTimestamp.revocations.sha256) {
    return {
      ok: false,
      code: 'timestamp_revocations_sha256_mismatch',
      reason: `Revocations raw SHA-256 "${actualRevSha256}" disagrees with timestamp.revocations.sha256 "${verifiedTimestamp.revocations.sha256}".`,
    };
  }

  return { ok: true };
}

/**
 * Verifies a detached `minnex-update.json.sig` object matches a verified `minnex-update.json`.
 */
export function verifyDetachedSignatureFile(sigDoc, verifiedFeed) {
  if (!sigDoc || typeof sigDoc !== 'object' || Array.isArray(sigDoc)) {
    return { ok: false, code: 'invalid_detached_sig', reason: 'Detached .sig file must be a JSON object.' };
  }
  const allowedKeys = new Set(['keyId', 'signatures']);
  for (const key of Object.keys(sigDoc)) {
    if (!allowedKeys.has(key)) {
      return { ok: false, code: 'invalid_detached_sig', reason: `Detached .sig contains unexpected property "${key}".` };
    }
  }
  if (sigDoc.keyId !== verifiedFeed.signingCert.keyId) {
    return {
      ok: false,
      code: 'detached_sig_key_mismatch',
      reason: `Detached .sig keyId "${String(sigDoc.keyId)}" does not match signingCert.keyId "${verifiedFeed.signingCert.keyId}".`,
    };
  }
  if (
    !sigDoc.signatures ||
    typeof sigDoc.signatures !== 'object' ||
    sigDoc.signatures.ed25519 !== verifiedFeed.signatures.ed25519 ||
    sigDoc.signatures.mldsa65 !== verifiedFeed.signatures.mldsa65
  ) {
    return {
      ok: false,
      code: 'detached_sig_mismatch',
      reason: 'Detached .sig signatures do not match minnex-update.json signatures.',
    };
  }
  return { ok: true };
}

// ---------------------------------------------------------------------------
// electron-updater YAML Manifest Cross-Verification Against Signed Feed
// ---------------------------------------------------------------------------

export function parseUpdaterYaml(text) {
  const unquote = (value) => value.trim().replace(/^(['"])(.*)\1$/, '$2');
  let version;
  let primaryPath;
  let primarySha512;
  const files = [];
  let current;
  let inFiles = false;
  const flush = () => {
    if (current && current.sha512 !== undefined) {
      files.push({ url: current.url, sha512: current.sha512, ...(current.size !== undefined ? { size: current.size } : {}) });
    }
    current = undefined;
  };

  for (const line of String(text || '').split(/\r?\n/)) {
    if (/^\S/.test(line)) {
      flush();
      inFiles = line.startsWith('files:');
      const top = /^version:\s*(.+)$/.exec(line);
      if (top) version = unquote(top[1]);
      const topPath = /^path:\s*(.+)$/.exec(line);
      if (topPath) primaryPath = unquote(topPath[1]);
      const topSha512 = /^sha512:\s*(.+)$/.exec(line);
      if (topSha512) primarySha512 = unquote(topSha512[1]);
      continue;
    }
    if (!inFiles) continue;
    const entry = /^\s*-\s+url:\s*(.+)$/.exec(line);
    if (entry) {
      flush();
      current = { url: unquote(entry[1]) };
      continue;
    }
    const digest = /^\s+sha512:\s*(.+)$/.exec(line);
    if (digest && current !== undefined) {
      current.sha512 = unquote(digest[1]);
      continue;
    }
    const sizeMatch = /^\s+size:\s*(\d+)\s*$/.exec(line);
    if (sizeMatch && current !== undefined) {
      const parsedSize = Number(sizeMatch[1]);
      if (!Number.isSafeInteger(parsedSize) || parsedSize < 1) {
        throw new Error('Updater YAML manifest contains invalid file size.');
      }
      current.size = parsedSize;
    }
  }
  flush();

  if (!version) throw new Error('Updater YAML manifest is missing version.');
  if (files.length === 0) throw new Error('Updater YAML manifest lists no files.');
  return {
    version,
    files,
    ...(primaryPath !== undefined ? { path: primaryPath } : {}),
    ...(primarySha512 !== undefined ? { sha512: primarySha512 } : {}),
  };
}

/**
 * Cross-verifies an unsigned `latest*.yml` / `beta*.yml` / `rc*.yml` manifest against a
 * dual-signed `minnex.update-feed/1` document so tampered YAML cannot be published to edge.
 */
export function verifyUpdaterYamlAgainstFeed(yamlText, verifiedFeed, filename = 'latest.yml') {
  let parsed;
  try {
    parsed = parseUpdaterYaml(yamlText);
  } catch (err) {
    return {
      ok: false,
      code: 'invalid_updater_yaml',
      reason: `${filename}: ${err instanceof Error ? err.message : String(err)}`,
    };
  }

  const candidateHeads = [verifiedFeed.channels.latest, verifiedFeed.channels.beta].filter(Boolean);
  const matchingHead = candidateHeads.find((head) => head.version === parsed.version);
  if (!matchingHead) {
    return {
      ok: false,
      code: 'yaml_version_mismatch',
      reason: `${filename} version "${parsed.version}" does not match any signed channel head in minnex-update.json.`,
    };
  }

  const signedByFilename = new Map();
  for (const artifact of [
    ...Object.values(matchingHead.artifacts ?? {}),
    ...(matchingHead.additionalArtifacts ?? []),
  ]) {
    signedByFilename.set(artifact.filename, artifact);
  }

  for (const file of parsed.files) {
    if (
      file.url !== path.basename(file.url) ||
      file.url.includes('/') ||
      file.url.includes('\\') ||
      file.url.includes('..')
    ) {
      return {
        ok: false,
        code: 'yaml_unsafe_filename',
        reason: `${filename} references unsafe filename "${file.url}".`,
      };
    }
    const signedArtifact = signedByFilename.get(file.url);
    if (!signedArtifact) {
      return {
        ok: false,
        code: 'yaml_unlisted_artifact',
        reason: `${filename} references "${file.url}", which is absent from signed minnex-update.json.`,
      };
    }
    if (!signedArtifact.sha512 || signedArtifact.sha512 !== file.sha512) {
      return {
        ok: false,
        code: 'yaml_sha512_mismatch',
        reason: `${filename} sha512 for "${file.url}" disagrees with signed minnex-update.json.`,
      };
    }
    if (file.size !== undefined && file.size !== signedArtifact.sizeBytes) {
      return {
        ok: false,
        code: 'yaml_size_mismatch',
        reason: `${filename} size for "${file.url}" (${file.size}) disagrees with signed minnex-update.json (${signedArtifact.sizeBytes}).`,
      };
    }
  }

  if (parsed.path !== undefined) {
    if (
      parsed.path !== path.basename(parsed.path) ||
      parsed.path.includes('/') ||
      parsed.path.includes('\\') ||
      parsed.path.includes('..')
    ) {
      return {
        ok: false,
        code: 'yaml_unsafe_filename',
        reason: `${filename} top-level path references unsafe filename "${parsed.path}".`,
      };
    }
    const primaryArtifact = signedByFilename.get(parsed.path);
    if (!primaryArtifact) {
      return {
        ok: false,
        code: 'yaml_unlisted_artifact',
        reason: `${filename} top-level path references "${parsed.path}", which is absent from signed minnex-update.json.`,
      };
    }
    if (
      parsed.sha512 !== undefined &&
      (!primaryArtifact.sha512 || primaryArtifact.sha512 !== parsed.sha512)
    ) {
      return {
        ok: false,
        code: 'yaml_sha512_mismatch',
        reason: `${filename} top-level sha512 for "${parsed.path}" disagrees with signed minnex-update.json.`,
      };
    }
  } else if (parsed.sha512 !== undefined && !parsed.files.some((f) => f.sha512 === parsed.sha512)) {
    return {
      ok: false,
      code: 'yaml_sha512_mismatch',
      reason: `${filename} top-level sha512 disagrees with declared files.`,
    };
  }

  return { ok: true, value: parsed };
}

export function loadTrustAnchorsFile(filePath) {
  const raw = JSON.parse(fs.readFileSync(path.resolve(filePath), 'utf8'));
  const list = Array.isArray(raw) ? raw : [raw];
  return list.map((entry, idx) => {
    const obj = asPlainObject(entry, `trustAnchor[${idx}]`);
    if (typeof obj.keyId !== 'string' || !ROOT_KEY_ID_RE.test(obj.keyId)) {
      throw new Error(`trustAnchor[${idx}].keyId must match root-YYYY-vN.`);
    }
    const pub = parseHybridPublicKeys(
      { ed25519SpkiBase64: obj.ed25519SpkiBase64, mldsa65SpkiBase64: obj.mldsa65SpkiBase64 },
      `trustAnchor[${idx}]`,
    );
    const notBefore = assertIsoDateTime(obj.notBefore, `trustAnchor[${idx}].notBefore`);
    const notAfter = assertIsoDateTime(obj.notAfter, `trustAnchor[${idx}].notAfter`);
    return Object.freeze({
      keyId: obj.keyId,
      ed25519SpkiBase64: pub.ed25519SpkiBase64,
      mldsa65SpkiBase64: pub.mldsa65SpkiBase64,
      notBefore,
      notAfter,
      provisioned: obj.provisioned !== false,
    });
  });
}

// ---------------------------------------------------------------------------
// Standalone CLI
// ---------------------------------------------------------------------------

function parseCliArgs(argv) {
  const opts = {
    feed: '',
    app: undefined,
    trustAnchor: '',
    revocations: '',
    timestamp: '',
    sig: '',
    minSequence: undefined,
    minRevocationSequence: undefined,
    minTimestampSequence: undefined,
    allowWithoutRevocationsForTest: false,
  };
  const requirePositiveInt = (flag, raw) => {
    const n = Number.parseInt(raw, 10);
    if (!Number.isInteger(n) || n < 1 || String(n) !== String(raw)) {
      throw new Error(`${flag} must be a positive integer.`);
    }
    return n;
  };
  const requireArg = (flag, idx) => {
    if (idx + 1 >= argv.length) {
      throw new Error(`${flag} requires a value.`);
    }
    return argv[idx + 1];
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--') continue;
    if (arg === '--feed') opts.feed = requireArg('--feed', i++);
    else if (arg === '--app') opts.app = requireArg('--app', i++);
    else if (arg === '--trust-anchor') opts.trustAnchor = requireArg('--trust-anchor', i++);
    else if (arg === '--revocations') opts.revocations = requireArg('--revocations', i++);
    else if (arg === '--timestamp') opts.timestamp = requireArg('--timestamp', i++);
    else if (arg === '--sig') opts.sig = requireArg('--sig', i++);
    else if (arg === '--min-sequence') {
      opts.minSequence = requirePositiveInt('--min-sequence', requireArg('--min-sequence', i++));
    } else if (arg === '--min-revocation-sequence') {
      opts.minRevocationSequence = requirePositiveInt(
        '--min-revocation-sequence',
        requireArg('--min-revocation-sequence', i++),
      );
    } else if (arg === '--min-timestamp-sequence') {
      opts.minTimestampSequence = requirePositiveInt(
        '--min-timestamp-sequence',
        requireArg('--min-timestamp-sequence', i++),
      );
    } else if (arg === '--allow-without-revocations-for-test') {
      opts.allowWithoutRevocationsForTest = true;
    } else if (arg === '--help' || arg === '-h') {
      console.log(
        'Usage: node scripts/verify-update-feed.mjs --feed <minnex-update.json> --revocations <revocations.json> [--timestamp <timestamp.json>] [--app <id>] [--trust-anchor <anchor.json>] [--sig <minnex-update.json.sig>] [--min-sequence <n>] [--min-revocation-sequence <n>] [--min-timestamp-sequence <n>] [--allow-without-revocations-for-test]',
      );
      process.exit(0);
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  if (!opts.feed) throw new Error('--feed <path> is required.');
  if (opts.timestamp && !opts.revocations) {
    throw new Error('--revocations <path> is required when verifying --timestamp.');
  }
  if (!opts.revocations && !opts.allowWithoutRevocationsForTest) {
    throw new Error(
      '--revocations <path> is required (pass --allow-without-revocations-for-test only for isolated offline tests).',
    );
  }
  return opts;
}

function runCli() {
  const opts = parseCliArgs(process.argv.slice(2));
  const now = new Date();
  const feedBytes = fs.readFileSync(path.resolve(opts.feed));
  const feedDoc = JSON.parse(feedBytes.toString('utf8'));
  const trustAnchors = opts.trustAnchor ? loadTrustAnchorsFile(opts.trustAnchor) : COMPILED_COLD_ROOT_KEYS;
  const revocationsBytes = opts.revocations ? fs.readFileSync(path.resolve(opts.revocations)) : undefined;
  const revocations = revocationsBytes ? JSON.parse(revocationsBytes.toString('utf8')) : undefined;

  const result = verifyUpdateFeed(feedDoc, {
    expectedApp: opts.app,
    trustAnchors,
    revocations,
    minFeedSequence: opts.minSequence,
    minRevocationSequence: opts.minRevocationSequence,
    now,
  });
  if (!result.ok) {
    console.error(`[verify-update-feed] FAIL (${result.code}): ${result.reason}`);
    process.exit(1);
  }

  if (opts.sig) {
    const sigDoc = JSON.parse(fs.readFileSync(path.resolve(opts.sig), 'utf8'));
    const sigCheck = verifyDetachedSignatureFile(sigDoc, result.value.feed);
    if (!sigCheck.ok) {
      console.error(`[verify-update-feed] FAIL (${sigCheck.code}): ${sigCheck.reason}`);
      process.exit(1);
    }
  }

  let timestampNote = '';
  if (opts.timestamp) {
    const timestampDoc = JSON.parse(fs.readFileSync(path.resolve(opts.timestamp), 'utf8'));
    const revokedKeyIds = new Set((result.value.revocations?.revokedKeys ?? []).map((entry) => entry.keyId));
    const tsResult = verifyUpdateTimestamp(timestampDoc, {
      expectedApp: opts.app ?? result.value.feed.app,
      trustAnchors,
      minTimestampSequence: opts.minTimestampSequence,
      revokedKeyIds,
      now,
    });
    if (!tsResult.ok) {
      console.error(`[verify-update-feed] FAIL (${tsResult.code}): ${tsResult.reason}`);
      process.exit(1);
    }

    const bindResult = verifyTimestampBindings(tsResult.value, {
      feedBytes,
      feed: result.value.feed,
      revocationsBytes,
      revocations: result.value.revocations,
    });
    if (!bindResult.ok) {
      console.error(`[verify-update-feed] FAIL (${bindResult.code}): ${bindResult.reason}`);
      process.exit(1);
    }
    timestampNote = ` timestampSequence=${tsResult.value.timestampSequence}`;
  }

  console.log(
    `OK: verified ${result.value.feed.app} feedSequence=${result.value.feed.feedSequence}${timestampNote} latest=${result.value.feed.channels.latest.version} keyId=${result.value.feed.signingCert.keyId} (Ed25519 + ML-DSA-65)`,
  );
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isDirectRun) {
  try {
    runCli();
  } catch (err) {
    console.error(`[verify-update-feed] ${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
  }
}
