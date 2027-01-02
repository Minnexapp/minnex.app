#!/usr/bin/env node
// Sync latest GitHub Release metadata for Minnex.Photos (data/releases.json),
// Minnex.Study (data/releases-study.json), or standalone Minnex.Node (data/releases-node.json).
// Zero external dependencies (Node 20+ built-in fetch).
//
// Usage:
//   node scripts/sync-github-release.mjs [--app photos|study|node] [--repo ZarK/minnex.photos] [--tag v0.9.1] [--out data/releases.json] [--dry-run]
//   node scripts/sync-github-release.mjs --app study --repo ZarK/minnex.study --out data/releases-study.json
//   node scripts/sync-github-release.mjs --app node --repo ZarK/minnex.node --out data/releases-node.json
//   node scripts/sync-github-release.mjs --input fixtures/release.json --dry-run

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MANIFEST_YML_RE } from '../functions/updates/[[path]].js';
import {
  COMPILED_COLD_ROOT_KEYS,
  loadTrustAnchorsFile,
  verifyDetachedSignatureFile,
  verifyTimestampBindings,
  verifyUpdateFeed,
  verifyUpdateTimestamp,
  verifyUpdaterYamlAgainstFeed,
} from './verify-update-feed.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_UPDATES_DIR = path.resolve(HERE, '..', 'public', 'updates');
const APP_DEFAULTS = {
  photos: {
    repo: 'ZarK/minnex.photos',
    out: path.resolve(HERE, '..', 'data', 'releases.json'),
  },
  study: {
    repo: 'ZarK/minnex.study',
    out: path.resolve(HERE, '..', 'data', 'releases-study.json'),
  },
  node: {
    repo: 'ZarK/minnex.node',
    out: path.resolve(HERE, '..', 'data', 'releases-node.json'),
  },
};

export function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '';
  if (bytes >= 1024 * 1024 * 1024) {
    return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
  }
  if (bytes >= 1024 * 1024) {
    return `${Math.round(bytes / (1024 * 1024))} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function detectArch(filename) {
  const lower = filename.toLowerCase();
  if (lower.includes('arm64') || lower.includes('aarch64')) return 'arm64';
  if (lower.includes('universal')) return 'universal';
  if (lower.includes('x86_64') || lower.includes('x64') || lower.includes('amd64') || lower.includes('win64')) {
    return 'x64';
  }
  return 'x64';
}

export function inferAppKind(repo = '', explicitApp = '') {
  if (explicitApp === 'node' || explicitApp === 'photos' || explicitApp === 'study') return explicitApp;
  const lower = String(repo).toLowerCase();
  if (lower.endsWith('/minnex.node')) return 'node';
  if (lower.endsWith('/minnex.study')) return 'study';
  return 'photos';
}

export function classifyAsset(asset, { app = 'photos' } = {}) {
  const name = String(asset?.name || '');
  const lower = name.toLowerCase();
  const sizeBytes = Number(asset?.size || 0);
  const url = String(asset?.browser_download_url || '');

  if (!name || !url) return null;

  if (lower === 'sha256sums.txt' || lower.endsWith('sha256sums.txt') || lower.endsWith('.sha256')) {
    return { kind: 'checksums', filename: name, url, sizeBytes };
  }

  if (lower.includes('lgpl') && (lower.endsWith('.tar.gz') || lower.endsWith('.zip') || lower.endsWith('.json'))) {
    return { kind: 'lgpl', filename: name, url, sizeBytes };
  }

  const arch = detectArch(name);

  if (app === 'node') {
    if (lower.endsWith('.dmg')) {
      const label =
        arch === 'arm64'
          ? 'Apple Silicon (.dmg)'
          : arch === 'universal'
            ? 'Universal (.dmg)'
            : 'Intel (.dmg)';
      return {
        kind: 'desktop',
        platform: 'macos',
        label,
        arch,
        format: 'dmg',
        filename: name,
        sizeBytes,
        sizeLabel: formatBytes(sizeBytes),
        url,
        priority: arch === 'arm64' ? 1 : arch === 'universal' ? 2 : 3,
      };
    }

    if (lower.endsWith('.exe') || lower.endsWith('.msi')) {
      const fmt = lower.endsWith('.msi') ? 'msi' : 'exe';
      const archLabel = arch === 'arm64' ? 'ARM64' : 'x64';
      return {
        kind: 'desktop',
        platform: 'windows',
        label: `Windows ${archLabel} (.${fmt})`,
        arch,
        format: fmt,
        filename: name,
        sizeBytes,
        sizeLabel: formatBytes(sizeBytes),
        url,
        priority: arch === 'x64' ? 1 : 2,
      };
    }

    if (lower.endsWith('.deb')) {
      return {
        kind: 'desktop',
        platform: 'linux',
        label: 'Debian / Ubuntu (.deb)',
        arch,
        format: 'deb',
        filename: name,
        sizeBytes,
        sizeLabel: formatBytes(sizeBytes),
        url,
        priority: 1 + (arch === 'x64' ? 0 : 0.5),
      };
    }

    if (lower.endsWith('.rpm')) {
      return {
        kind: 'desktop',
        platform: 'linux',
        label: 'Fedora / RHEL (.rpm)',
        arch,
        format: 'rpm',
        filename: name,
        sizeBytes,
        sizeLabel: formatBytes(sizeBytes),
        url,
        priority: 2 + (arch === 'x64' ? 0 : 0.5),
      };
    }

    if (lower.endsWith('.pkg.tar.zst')) {
      return {
        kind: 'desktop',
        platform: 'linux',
        label: 'Arch Linux (.pkg.tar.zst)',
        arch,
        format: 'pkg.tar.zst',
        filename: name,
        sizeBytes,
        sizeLabel: formatBytes(sizeBytes),
        url,
        priority: 3 + (arch === 'x64' ? 0 : 0.5),
      };
    }

    if (lower.startsWith('pkgbuild-') || lower.endsWith('.pkgbuild') || lower === 'pkgbuild') {
      return {
        kind: 'desktop',
        platform: 'linux',
        label: 'Arch Linux (PKGBUILD)',
        arch,
        format: 'PKGBUILD',
        filename: name,
        sizeBytes,
        sizeLabel: formatBytes(sizeBytes),
        url,
        priority: 4 + (arch === 'x64' ? 0 : 0.5),
      };
    }

    if (lower.endsWith('-standalone.tar.gz') && lower.includes('linux')) {
      return {
        kind: 'desktop',
        platform: 'linux',
        label: 'Standalone archive (.tar.gz)',
        arch,
        format: 'tar.gz',
        filename: name,
        sizeBytes,
        sizeLabel: formatBytes(sizeBytes),
        url,
        priority: 5 + (arch === 'x64' ? 0 : 0.5),
      };
    }

    // Raw carried-service tarballs remain available on GitHub Releases and SHA256SUMS.txt.
    return { kind: 'other', filename: name, url, sizeBytes };
  }

  // Skip auxiliary Minnex.Node standalone packages when parsing Minnex.Photos installers.
  if (lower.startsWith('minnex.node') || lower.startsWith('minnex-node')) {
    return { kind: 'other', filename: name, url, sizeBytes };
  }

  const isServer = lower.includes('.server-') || lower.includes('-server-') || lower.includes('server_');

  if (lower.endsWith('.dmg')) {
    const label =
      arch === 'arm64'
        ? 'Apple Silicon (.dmg)'
        : arch === 'universal'
          ? 'Universal (.dmg)'
          : 'Intel (.dmg)';
    return {
      kind: 'desktop',
      platform: 'macos',
      label,
      arch,
      format: 'dmg',
      filename: name,
      sizeBytes,
      sizeLabel: formatBytes(sizeBytes),
      url,
      priority: arch === 'arm64' ? 1 : arch === 'universal' ? 2 : 3,
    };
  }

  if (lower.endsWith('.exe') || lower.endsWith('.msi')) {
    const fmt = lower.endsWith('.msi') ? 'msi' : 'exe';
    const archLabel = arch === 'arm64' ? 'ARM64' : 'x64';
    return {
      kind: 'desktop',
      platform: 'windows',
      label: `Windows ${archLabel} (.${fmt})`,
      arch,
      format: fmt,
      filename: name,
      sizeBytes,
      sizeLabel: formatBytes(sizeBytes),
      url,
      priority: arch === 'x64' ? 1 : 2,
    };
  }

  if (lower.endsWith('.deb')) {
    return {
      kind: isServer ? 'server' : 'desktop',
      platform: 'linux',
      label: isServer ? 'Headless Server (.deb)' : 'Debian / Ubuntu (.deb)',
      arch,
      format: 'deb',
      filename: name,
      sizeBytes,
      sizeLabel: formatBytes(sizeBytes),
      url,
      priority: 1 + (arch === 'x64' ? 0 : 0.5),
    };
  }

  if (lower.endsWith('.rpm')) {
    return {
      kind: isServer ? 'server' : 'desktop',
      platform: 'linux',
      label: isServer ? 'Headless Server (.rpm)' : 'Fedora / RHEL (.rpm)',
      arch,
      format: 'rpm',
      filename: name,
      sizeBytes,
      sizeLabel: formatBytes(sizeBytes),
      url,
      priority: 2 + (arch === 'x64' ? 0 : 0.5),
    };
  }

  if (lower.endsWith('.appimage')) {
    return {
      kind: isServer ? 'server' : 'desktop',
      platform: 'linux',
      label: isServer ? 'Headless Server (AppImage)' : 'AppImage (.AppImage)',
      arch,
      format: 'AppImage',
      filename: name,
      sizeBytes,
      sizeLabel: formatBytes(sizeBytes),
      url,
      priority: 3 + (arch === 'x64' ? 0 : 0.5),
    };
  }

  if (
    lower.endsWith('.pkg.tar.zst') ||
    lower.endsWith('pkgbuild') ||
    lower.startsWith('pkgbuild-')
  ) {
    const fmt = lower.endsWith('.pkg.tar.zst') ? 'pkg.tar.zst' : 'PKGBUILD';
    return {
      kind: isServer ? 'server' : 'desktop',
      platform: 'linux',
      label: isServer ? `Headless Server (.${fmt})` : `Arch Linux (.${fmt})`,
      arch,
      format: fmt,
      filename: name,
      sizeBytes,
      sizeLabel: formatBytes(sizeBytes),
      url,
      priority: 4 + (fmt === 'PKGBUILD' ? 0.8 : arch === 'x64' ? 0 : 0.5),
    };
  }

  return null;
}

const PLATFORM_META = {
  photos: {
    macos: {
      name: 'macOS',
      summary:
        'Desktop installer bundling Minnex Photos, Minnex Node, Minnex User, and self-contained media tools.',
    },
    windows: {
      name: 'Windows',
      summary:
        'Desktop installer bundling Minnex Photos, Minnex Node, Minnex User, and self-contained media tools.',
    },
    linux: {
      name: 'Linux',
      summary:
        'Desktop packages bundling Minnex Photos, Minnex Node, Minnex User, and self-contained media tools, plus headless server packages.',
    },
  },
  study: {
    macos: {
      name: 'macOS',
      summary:
        'Desktop installer for Minnex Study (historical world atlas, rulers, royal lineages, parallel reading, and local notes).',
    },
    windows: {
      name: 'Windows',
      summary:
        'Desktop installer for Minnex Study (historical world atlas, rulers, royal lineages, parallel reading, and local notes).',
    },
    linux: {
      name: 'Linux',
      summary:
        'Desktop packages for Minnex Study (historical world atlas, rulers, royal lineages, parallel reading, and local notes).',
    },
  },
  node: {
    macos: {
      name: 'macOS',
      summary: 'Standalone local AI and compute service without desktop apps.',
    },
    windows: {
      name: 'Windows',
      summary: 'Standalone local AI and compute service without desktop apps.',
    },
    linux: {
      name: 'Linux',
      summary: 'Standalone local AI and compute service without desktop apps.',
    },
  },
};

export function parseReleasePayload(release, { app: explicitApp = '', repo = '', existing = null } = {}) {
  const app = inferAppKind(repo, explicitApp);
  const resolvedRepo = repo || APP_DEFAULTS[app].repo;
  const tag = String(release?.tag_name || '').trim();
  if (!tag) {
    throw new Error('Release payload is missing tag_name');
  }

  const version = tag.replace(/^v/i, '');
  const prerelease = Boolean(release?.prerelease);
  const channel = prerelease || /^0\./.test(version) ? 'beta' : 'stable';
  const releaseUrl = release?.html_url || `https://github.com/${resolvedRepo}/releases/tag/${tag}`;
  const publishedAt = release?.published_at || release?.created_at || new Date().toISOString();

  const buckets = {
    macos: { assets: [] },
    windows: { assets: [] },
    linux: { assets: [], serverAssets: [] },
  };

  let checksumsUrl = `https://github.com/${resolvedRepo}/releases/download/${tag}/SHA256SUMS.txt`;
  const lgplAssets = [];

  for (const rawAsset of release?.assets || []) {
    const classified = classifyAsset(rawAsset, { app });
    if (!classified) continue;

    if (classified.kind === 'checksums') {
      checksumsUrl = classified.url;
      continue;
    }
    if (classified.kind === 'lgpl') {
      lgplAssets.push(classified);
      continue;
    }
    if (classified.kind === 'desktop' && buckets[classified.platform]) {
      buckets[classified.platform].assets.push(classified);
    } else if (classified.kind === 'server' && buckets[classified.platform]) {
      buckets[classified.platform].serverAssets.push(classified);
    }
  }

  const lgplManifest = lgplAssets.find((a) => a.filename.toLowerCase().endsWith('.json'));
  const lgplSourcesUrl = lgplManifest
    ? lgplManifest.url
    : lgplAssets.length === 1
      ? lgplAssets[0].url
      : releaseUrl;

  const stripInternal = (items, markPrimary = false) =>
    items
      .sort((a, b) => a.priority - b.priority || a.filename.localeCompare(b.filename))
      .map((item, idx) => {
        const clean = {
          label: item.label,
          arch: item.arch,
          format: item.format,
          filename: item.filename,
          sizeBytes: item.sizeBytes,
          sizeLabel: item.sizeLabel,
          url: item.url,
        };
        if (markPrimary) clean.primary = idx === 0;
        return clean;
      });

  const metaByPlatform = PLATFORM_META[app];
  const platforms = ['macos', 'windows', 'linux'].map((id) => {
    const meta = metaByPlatform[id];
    const entry = {
      id,
      name: meta.name,
      summary: meta.summary,
      assets: stripInternal(buckets[id].assets, true),
    };
    if (id === 'linux' && buckets.linux.serverAssets.length > 0) {
      entry.serverAssets = stripInternal(buckets.linux.serverAssets, false);
    }
    return entry;
  });

  const manifest = {
    app,
    repo: resolvedRepo,
    channel,
    version,
    tag,
    publishedAt,
    prerelease,
    releaseUrl,
    checksumsUrl,
    syncedFrom: 'github-releases-api',
    platforms,
  };
  if (app === 'photos') {
    manifest.lgplSourcesUrl = lgplSourcesUrl;
  }
  return manifest;
}

function parseArgs(argv) {
  let explicitApp = process.env.RELEASE_APP || '';
  let explicitRepo = process.env.GITHUB_RELEASE_REPO || '';
  let explicitOut = '';
  let updatesDir = DEFAULT_UPDATES_DIR;
  let trustAnchorPath = process.env.MINNEX_UPDATE_TRUST_ANCHOR_PATH || '';
  let revocationsPath = '';
  let assetsDir = '';
  let tag = process.env.RELEASE_TAG || '';
  let input = '';
  let dryRun = false;
  let requireSignedFeed = false;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--') continue;
    if (arg === '--app' && argv[i + 1]) explicitApp = argv[++i];
    else if (arg === '--repo' && argv[i + 1]) explicitRepo = argv[++i];
    else if (arg === '--tag' && argv[i + 1]) tag = argv[++i];
    else if (arg === '--input' && argv[i + 1]) input = argv[++i];
    else if (arg === '--out' && argv[i + 1]) explicitOut = path.resolve(argv[++i]);
    else if (arg === '--updates-dir' && argv[i + 1]) updatesDir = path.resolve(argv[++i]);
    else if (arg === '--trust-anchor' && argv[i + 1]) trustAnchorPath = path.resolve(argv[++i]);
    else if (arg === '--revocations' && argv[i + 1]) revocationsPath = path.resolve(argv[++i]);
    else if (arg === '--assets-dir' && argv[i + 1]) assetsDir = path.resolve(argv[++i]);
    else if (arg === '--require-signed-feed') requireSignedFeed = true;
    else if (arg === '--dry-run') dryRun = true;
    else if (arg === '--help' || arg === '-h') {
      console.log(
        'Usage: node scripts/sync-github-release.mjs [--app photos|study|node] [--repo ZarK/minnex.photos] [--tag v0.9.1] [--input fixture.json] [--out data/releases.json] [--updates-dir public/updates] [--trust-anchor anchor.json] [--revocations revocations.json] [--assets-dir dir] [--require-signed-feed] [--dry-run]',
      );
      process.exit(0);
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  const app = inferAppKind(explicitRepo, explicitApp);
  const defaults = APP_DEFAULTS[app];
  return {
    app,
    repo: explicitRepo || defaults.repo,
    tag,
    input,
    out: explicitOut || defaults.out,
    updatesDir,
    trustAnchorPath,
    revocationsPath,
    assetsDir,
    requireSignedFeed,
    dryRun,
  };
}

function writeAtomicText(outPath, text) {
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  const tmpPath = `${outPath}.${process.pid}.tmp`;
  fs.writeFileSync(tmpPath, text, 'utf8');
  fs.renameSync(tmpPath, outPath);
}

async function fetchAssetText(asset, { assetsDir = '', fetchImpl = globalThis.fetch } = {}) {
  const name = String(asset?.name || '');
  if (!name || name !== path.basename(name) || name.includes('..') || name.includes('/') || name.includes('\\')) {
    throw new Error(`Unsafe release asset name: "${name}"`);
  }
  if (assetsDir) {
    const localPath = path.join(assetsDir, name);
    if (!fs.existsSync(localPath)) {
      throw new Error(`Missing local release asset "${name}" in ${assetsDir}`);
    }
    return fs.readFileSync(localPath, 'utf8');
  }

  const downloadUrl = String(asset?.browser_download_url || '');
  let parsedUrl;
  try {
    parsedUrl = new URL(downloadUrl);
  } catch {
    throw new Error(`Invalid download URL for asset "${name}"`);
  }
  if (parsedUrl.protocol !== 'https:') {
    throw new Error(`Release asset "${name}" must use https URL.`);
  }

  const headers = { 'User-Agent': 'minnex-website-release-sync/1.0' };
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  if (token && (parsedUrl.hostname === 'github.com' || parsedUrl.hostname === 'api.github.com')) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetchImpl(downloadUrl, { headers });
  if (!res.ok) {
    throw new Error(`Failed downloading release asset "${name}" (${res.status})`);
  }
  return res.text();
}

/**
 * Verifies dual-signed `minnex-update.json` (Ed25519 + ML-DSA-65), optional detached `.sig`,
 * optional signed `timestamp.json` (binding raw bytes and sequences of feed & revocations),
 * and any accompanying `latest*.yml` / `beta*.yml` / `rc*.yml` updater manifests before
 * atomically publishing them into `public/updates/<app>/`.
 */
export async function syncUpdateFeedArtifacts(
  release,
  {
    app,
    updatesDir = DEFAULT_UPDATES_DIR,
    trustAnchors = COMPILED_COLD_ROOT_KEYS,
    explicitTrustAnchors = false,
    revocationsPath = '',
    assetsDir = '',
    fetchImpl = globalThis.fetch,
    dryRun = false,
    requireSignedFeed = false,
    now = new Date(),
  } = {},
) {
  const assets = Array.isArray(release?.assets) ? release.assets : [];
  const feedAsset = assets.find((a) => a?.name === 'minnex-update.json');
  const sigAsset = assets.find((a) => a?.name === 'minnex-update.json.sig');
  const timestampAsset = assets.find((a) => a?.name === 'timestamp.json');
  const yamlAssets = assets.filter((a) => typeof a?.name === 'string' && MANIFEST_YML_RE.test(a.name));

  if (!feedAsset) {
    if (requireSignedFeed) {
      throw new Error('Release payload does not include signed minnex-update.json asset.');
    }
    return { synced: false, reason: 'no_signed_feed_asset', filesWritten: [] };
  }

  if (requireSignedFeed && !timestampAsset) {
    throw new Error('Release payload does not include signed timestamp.json asset (required by requireSignedFeed).');
  }

  const rawFeedText = await fetchAssetText(feedAsset, { assetsDir, fetchImpl });
  const rawFeedBytes = Buffer.from(rawFeedText, 'utf8');
  let feedDoc;
  try {
    feedDoc = JSON.parse(rawFeedText);
  } catch (err) {
    throw new Error(`minnex-update.json is not valid JSON: ${err instanceof Error ? err.message : String(err)}`);
  }

  const appUpdatesDir = path.join(updatesDir, app);
  const existingFeedPath = path.join(appUpdatesDir, 'minnex-update.json');
  let minFeedSequence;
  let existingFeedSha256;
  if (fs.existsSync(existingFeedPath)) {
    try {
      const existingFeedBytes = fs.readFileSync(existingFeedPath);
      const existingFeed = JSON.parse(existingFeedBytes.toString('utf8'));
      if (Number.isInteger(existingFeed?.feedSequence) && existingFeed.feedSequence >= 1) {
        minFeedSequence = existingFeed.feedSequence;
        existingFeedSha256 = crypto.createHash('sha256').update(existingFeedBytes).digest('hex');
      }
    } catch {
      // Existing malformed local file will be replaced only if incoming feed verifies cleanly.
    }
  }

  let revocations;
  let rawRevocationsBytes;
  if (revocationsPath) {
    rawRevocationsBytes = fs.readFileSync(revocationsPath);
    revocations = JSON.parse(rawRevocationsBytes.toString('utf8'));
  } else {
    const defaultRevPath = path.join(updatesDir, 'revocations.json');
    if (fs.existsSync(defaultRevPath)) {
      const candidateBytes = fs.readFileSync(defaultRevPath);
      const candidateRev = JSON.parse(candidateBytes.toString('utf8'));
      const isUnprovisionedPlaceholder =
        candidateRev?.signatures?.ed25519 === '' && candidateRev?.signatures?.mldsa65 === '';
      if (!isUnprovisionedPlaceholder || !explicitTrustAnchors) {
        rawRevocationsBytes = candidateBytes;
        revocations = candidateRev;
      }
    }
  }

  if (requireSignedFeed && (!revocations || !rawRevocationsBytes)) {
    throw new Error('Verified revocations.json is required when requireSignedFeed is enabled.');
  }

  const verifyResult = verifyUpdateFeed(feedDoc, {
    expectedApp: app,
    trustAnchors,
    revocations,
    minFeedSequence,
    now,
  });
  if (!verifyResult.ok) {
    throw new Error(`Signed update feed verification failed (${verifyResult.code}): ${verifyResult.reason}`);
  }
  const verifiedFeed = verifyResult.value.feed;
  const verifiedRevocations = verifyResult.value.revocations;

  const incomingFeedSha256 = crypto.createHash('sha256').update(rawFeedBytes).digest('hex');
  if (
    existingFeedSha256 !== undefined &&
    verifiedFeed.feedSequence === minFeedSequence &&
    incomingFeedSha256 !== existingFeedSha256
  ) {
    throw new Error(
      `Signed update feed equivocation detected (feed_equivocation): feedSequence ${verifiedFeed.feedSequence} sha256 "${incomingFeedSha256}" conflicts with existing "${existingFeedSha256}".`,
    );
  }

  let rawTimestampText;
  let verifiedTimestamp;
  if (timestampAsset) {
    if (!verifiedRevocations || !rawRevocationsBytes) {
      throw new Error('Verified revocations.json is required when syncing timestamp.json.');
    }
    rawTimestampText = await fetchAssetText(timestampAsset, { assetsDir, fetchImpl });
    const rawTimestampBytes = Buffer.from(rawTimestampText, 'utf8');
    let timestampDoc;
    try {
      timestampDoc = JSON.parse(rawTimestampText);
    } catch (err) {
      throw new Error(`timestamp.json is not valid JSON: ${err instanceof Error ? err.message : String(err)}`);
    }

    const existingTimestampPath = path.join(appUpdatesDir, 'timestamp.json');
    let minTimestampSequence;
    let existingTimestampSha256;
    if (fs.existsSync(existingTimestampPath)) {
      try {
        const existingTsBytes = fs.readFileSync(existingTimestampPath);
        const existingTs = JSON.parse(existingTsBytes.toString('utf8'));
        if (Number.isInteger(existingTs?.timestampSequence) && existingTs.timestampSequence >= 1) {
          minTimestampSequence = existingTs.timestampSequence;
          existingTimestampSha256 = crypto.createHash('sha256').update(existingTsBytes).digest('hex');
        }
      } catch {
        // Existing malformed local timestamp will be replaced only if incoming timestamp verifies cleanly.
      }
    }

    const revokedKeyIds = new Set(verifiedRevocations.revokedKeys.map((entry) => entry.keyId));
    const tsCheck = verifyUpdateTimestamp(timestampDoc, {
      expectedApp: app,
      trustAnchors,
      minTimestampSequence,
      revokedKeyIds,
      now,
    });
    if (!tsCheck.ok) {
      throw new Error(`Signed timestamp verification failed (${tsCheck.code}): ${tsCheck.reason}`);
    }
    const incomingTimestampSha256 = crypto.createHash('sha256').update(rawTimestampBytes).digest('hex');
    if (
      existingTimestampSha256 !== undefined &&
      tsCheck.value.timestampSequence === minTimestampSequence &&
      incomingTimestampSha256 !== existingTimestampSha256
    ) {
      throw new Error(
        `Signed update timestamp equivocation detected (timestamp_equivocation): timestampSequence ${tsCheck.value.timestampSequence} sha256 "${incomingTimestampSha256}" conflicts with existing "${existingTimestampSha256}".`,
      );
    }
    const bindCheck = verifyTimestampBindings(tsCheck.value, {
      feedBytes: rawFeedBytes,
      feed: verifiedFeed,
      revocationsBytes: rawRevocationsBytes,
      revocations: verifiedRevocations,
    });
    if (!bindCheck.ok) {
      throw new Error(`Timestamp binding verification failed (${bindCheck.code}): ${bindCheck.reason}`);
    }
    verifiedTimestamp = tsCheck.value;
  }

  let rawSigText;
  if (sigAsset) {
    rawSigText = await fetchAssetText(sigAsset, { assetsDir, fetchImpl });
    let sigDoc;
    try {
      sigDoc = JSON.parse(rawSigText);
    } catch (err) {
      throw new Error(`minnex-update.json.sig is not valid JSON: ${err instanceof Error ? err.message : String(err)}`);
    }
    const sigCheck = verifyDetachedSignatureFile(sigDoc, verifiedFeed);
    if (!sigCheck.ok) {
      throw new Error(`Detached signature verification failed (${sigCheck.code}): ${sigCheck.reason}`);
    }
  } else {
    rawSigText = `${JSON.stringify({ keyId: verifiedFeed.signingCert.keyId, signatures: verifiedFeed.signatures }, null, 2)}\n`;
  }

  const verifiedYamls = [];
  for (const yamlAsset of yamlAssets) {
    const yamlText = await fetchAssetText(yamlAsset, { assetsDir, fetchImpl });
    const yamlCheck = verifyUpdaterYamlAgainstFeed(yamlText, verifiedFeed, yamlAsset.name);
    if (!yamlCheck.ok) {
      throw new Error(`Updater manifest verification failed (${yamlCheck.code}): ${yamlCheck.reason}`);
    }
    verifiedYamls.push({ name: yamlAsset.name, text: yamlText });
  }

  const filesWritten = [];
  if (!dryRun) {
    const feedOutPath = path.join(appUpdatesDir, 'minnex-update.json');
    const sigOutPath = path.join(appUpdatesDir, 'minnex-update.json.sig');
    writeAtomicText(feedOutPath, rawFeedText);
    filesWritten.push(feedOutPath);
    writeAtomicText(sigOutPath, rawSigText.endsWith('\n') ? rawSigText : `${rawSigText}\n`);
    filesWritten.push(sigOutPath);
    if (verifiedTimestamp && rawTimestampText !== undefined) {
      const timestampOutPath = path.join(appUpdatesDir, 'timestamp.json');
      writeAtomicText(timestampOutPath, rawTimestampText);
      filesWritten.push(timestampOutPath);
    }
    for (const item of verifiedYamls) {
      const yamlOutPath = path.join(appUpdatesDir, item.name);
      writeAtomicText(yamlOutPath, item.text.endsWith('\n') ? item.text : `${item.text}\n`);
      filesWritten.push(yamlOutPath);
    }
  }

  return {
    synced: true,
    app,
    feedSequence: verifiedFeed.feedSequence,
    ...(verifiedTimestamp ? { timestampSequence: verifiedTimestamp.timestampSequence } : {}),
    version: verifiedFeed.channels.latest.version,
    keyId: verifiedFeed.signingCert.keyId,
    filesWritten,
  };
}

async function fetchRelease(repo, tag) {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'minnex-website-release-sync/1.0',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  if (token) headers.Authorization = `Bearer ${token}`;

  const apiBase = `https://api.github.com/repos/${repo}`;
  if (tag) {
    const res = await fetch(`${apiBase}/releases/tags/${encodeURIComponent(tag)}`, { headers });
    if (!res.ok) {
      throw new Error(`GitHub API error (${res.status}) fetching tag ${tag} from ${repo}`);
    }
    return res.json();
  }

  // Try /releases/latest first; fall back to newest non-draft release (supports beta/prereleases).
  const latestRes = await fetch(`${apiBase}/releases/latest`, { headers });
  if (latestRes.ok) return latestRes.json();

  if (latestRes.status === 404) {
    const listRes = await fetch(`${apiBase}/releases?per_page=10`, { headers });
    if (!listRes.ok) {
      throw new Error(`GitHub API error (${listRes.status}) listing releases from ${repo}`);
    }
    const list = await listRes.json();
    const first = Array.isArray(list) ? list.find((r) => !r.draft) : null;
    if (!first) throw new Error(`No published releases found in ${repo}`);
    return first;
  }

  throw new Error(`GitHub API error (${latestRes.status}) fetching latest release from ${repo}`);
}

function writeAtomicJson(outPath, data) {
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  const tmpPath = `${outPath}.${process.pid}.tmp`;
  fs.writeFileSync(tmpPath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  fs.renameSync(tmpPath, outPath);
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const existing = fs.existsSync(opts.out) ? JSON.parse(fs.readFileSync(opts.out, 'utf8')) : null;

  const rawPayload = opts.input
    ? JSON.parse(fs.readFileSync(path.resolve(opts.input), 'utf8'))
    : await fetchRelease(opts.repo, opts.tag);

  const manifest = parseReleasePayload(rawPayload, { app: opts.app, repo: opts.repo, existing });
  const trustAnchors = opts.trustAnchorPath ? loadTrustAnchorsFile(opts.trustAnchorPath) : COMPILED_COLD_ROOT_KEYS;

  const feedSync = await syncUpdateFeedArtifacts(rawPayload, {
    app: opts.app,
    updatesDir: opts.updatesDir,
    trustAnchors,
    explicitTrustAnchors: Boolean(opts.trustAnchorPath),
    revocationsPath: opts.revocationsPath,
    assetsDir: opts.assetsDir,
    dryRun: opts.dryRun,
    requireSignedFeed: opts.requireSignedFeed,
  });

  if (opts.dryRun) {
    console.log(JSON.stringify(manifest, null, 2));
    return;
  }

  writeAtomicJson(opts.out, manifest);
  const assetCount = manifest.platforms.reduce(
    (sum, p) => sum + p.assets.length + (p.serverAssets ? p.serverAssets.length : 0),
    0,
  );
  const feedNote = feedSync.synced
    ? ` + verified signed update feed (seq=${feedSync.feedSequence}, key=${feedSync.keyId}, ${feedSync.filesWritten.length} files)`
    : '';
  console.log(`Synced ${manifest.repo} ${manifest.tag} (${assetCount} assets)${feedNote} -> ${opts.out}`);
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isDirectRun) {
  main().catch((err) => {
    console.error(`[sync-github-release] ${err.message}`);
    process.exit(1);
  });
}
