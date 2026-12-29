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

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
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
        'Desktop installer for Minnex Study with offline historical world atlas, rulers, royal lineages, parallel reading, and plain local notes.',
    },
    windows: {
      name: 'Windows',
      summary:
        'Desktop installer for Minnex Study with offline historical world atlas, rulers, royal lineages, parallel reading, and plain local notes.',
    },
    linux: {
      name: 'Linux',
      summary:
        'Desktop packages for Minnex Study with offline historical world atlas, rulers, royal lineages, parallel reading, and plain local notes.',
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
  let tag = process.env.RELEASE_TAG || '';
  let input = '';
  let dryRun = false;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--app' && argv[i + 1]) explicitApp = argv[++i];
    else if (arg === '--repo' && argv[i + 1]) explicitRepo = argv[++i];
    else if (arg === '--tag' && argv[i + 1]) tag = argv[++i];
    else if (arg === '--input' && argv[i + 1]) input = argv[++i];
    else if (arg === '--out' && argv[i + 1]) explicitOut = path.resolve(argv[++i]);
    else if (arg === '--dry-run') dryRun = true;
    else if (arg === '--help' || arg === '-h') {
      console.log(
        'Usage: node scripts/sync-github-release.mjs [--app photos|study|node] [--repo ZarK/minnex.photos] [--tag v0.9.1] [--input fixture.json] [--out data/releases.json] [--dry-run]',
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
    dryRun,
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

  if (opts.dryRun) {
    console.log(JSON.stringify(manifest, null, 2));
    return;
  }

  writeAtomicJson(opts.out, manifest);
  const assetCount = manifest.platforms.reduce(
    (sum, p) => sum + p.assets.length + (p.serverAssets ? p.serverAssets.length : 0),
    0,
  );
  console.log(`Synced ${manifest.repo} ${manifest.tag} (${assetCount} assets) -> ${opts.out}`);
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isDirectRun) {
  main().catch((err) => {
    console.error(`[sync-github-release] ${err.message}`);
    process.exit(1);
  });
}
