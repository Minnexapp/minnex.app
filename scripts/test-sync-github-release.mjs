#!/usr/bin/env node
// Unit test for scripts/sync-github-release.mjs covering a full 6-arch + server + checksums release payload.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parseReleasePayload } from './sync-github-release.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SYNC_SCRIPT = path.join(HERE, 'sync-github-release.mjs');

const fixture = {
  tag_name: 'v0.9.0',
  prerelease: false,
  published_at: '2027-01-15T10:30:00Z',
  html_url: 'https://github.com/ZarK/minnex.photos/releases/tag/v0.9.0',
  assets: [
    {
      name: 'Minnex.Photos-0.9.0-macos-arm64.dmg',
      size: 330_000_000,
      browser_download_url:
        'https://github.com/ZarK/minnex.photos/releases/download/v0.9.0/Minnex.Photos-0.9.0-macos-arm64.dmg',
    },
    {
      name: 'Minnex.Photos-0.9.0-macos-x64.dmg',
      size: 340_000_000,
      browser_download_url:
        'https://github.com/ZarK/minnex.photos/releases/download/v0.9.0/Minnex.Photos-0.9.0-macos-x64.dmg',
    },
    {
      name: 'Minnex.Photos-0.9.0-windows-x64.exe',
      size: 312_000_000,
      browser_download_url:
        'https://github.com/ZarK/minnex.photos/releases/download/v0.9.0/Minnex.Photos-0.9.0-windows-x64.exe',
    },
    {
      name: 'Minnex.Photos-0.9.0-windows-arm64.exe',
      size: 304_000_000,
      browser_download_url:
        'https://github.com/ZarK/minnex.photos/releases/download/v0.9.0/Minnex.Photos-0.9.0-windows-arm64.exe',
    },
    {
      name: 'Minnex.Photos-0.9.0-linux-arm64.deb',
      size: 295_000_000,
      browser_download_url:
        'https://github.com/ZarK/minnex.photos/releases/download/v0.9.0/Minnex.Photos-0.9.0-linux-arm64.deb',
    },
    {
      name: 'Minnex.Photos-0.9.0-linux-x64.deb',
      size: 320_000_000,
      browser_download_url:
        'https://github.com/ZarK/minnex.photos/releases/download/v0.9.0/Minnex.Photos-0.9.0-linux-x64.deb',
    },
    {
      name: 'Minnex.Photos-0.9.0-linux-x64.rpm',
      size: 324_000_000,
      browser_download_url:
        'https://github.com/ZarK/minnex.photos/releases/download/v0.9.0/Minnex.Photos-0.9.0-linux-x64.rpm',
    },
    {
      name: 'Minnex.Photos-0.9.0-linux-x64.AppImage',
      size: 378_000_000,
      browser_download_url:
        'https://github.com/ZarK/minnex.photos/releases/download/v0.9.0/Minnex.Photos-0.9.0-linux-x64.AppImage',
    },
    {
      name: 'Minnex.Photos-0.9.0-linux-x64.pkg.tar.zst',
      size: 386_000_000,
      browser_download_url:
        'https://github.com/ZarK/minnex.photos/releases/download/v0.9.0/Minnex.Photos-0.9.0-linux-x64.pkg.tar.zst',
    },
    {
      name: 'Minnex.Photos.Server-0.9.0-linux-x64.deb',
      size: 131_000_000,
      browser_download_url:
        'https://github.com/ZarK/minnex.photos/releases/download/v0.9.0/Minnex.Photos.Server-0.9.0-linux-x64.deb',
    },
    {
      name: 'Minnex.Photos.Server-0.9.0-linux-x64.pkg.tar.zst',
      size: 158_000_000,
      browser_download_url:
        'https://github.com/ZarK/minnex.photos/releases/download/v0.9.0/Minnex.Photos.Server-0.9.0-linux-x64.pkg.tar.zst',
    },
    {
      name: 'SHA256SUMS.txt',
      size: 1420,
      browser_download_url:
        'https://github.com/ZarK/minnex.photos/releases/download/v0.9.0/SHA256SUMS.txt',
    },
    {
      name: 'lgpl-source-manifest.json',
      size: 620,
      browser_download_url:
        'https://github.com/ZarK/minnex.photos/releases/download/v0.9.0/lgpl-source-manifest.json',
    },
  ],
};

// 1. Direct parse test
const parsed = parseReleasePayload(fixture, {
  repo: 'ZarK/minnex.photos',
});

assert.equal(parsed.version, '0.9.0');
assert.equal(parsed.tag, 'v0.9.0');
assert.equal(
  parsed.checksumsUrl,
  'https://github.com/ZarK/minnex.photos/releases/download/v0.9.0/SHA256SUMS.txt',
);
assert.equal(
  parsed.lgplSourcesUrl,
  'https://github.com/ZarK/minnex.photos/releases/download/v0.9.0/lgpl-source-manifest.json',
);

const byId = Object.fromEntries(parsed.platforms.map((p) => [p.id, p]));
assert.equal(byId.macos.assets.length, 2);
assert.equal(byId.macos.assets[0].arch, 'arm64');
assert.equal(byId.macos.assets[0].primary, true);
assert.equal(byId.windows.assets.length, 2);
assert.equal(byId.windows.assets[0].arch, 'x64');
assert.equal(byId.linux.assets.length, 5);
assert.equal(byId.linux.assets[0].arch, 'x64');
assert.equal(byId.linux.assets[0].primary, true);
assert.equal(byId.linux.assets[1].arch, 'arm64');
assert.equal(byId.linux.assets[1].primary, false);
assert.deepEqual(
  byId.linux.assets.map((a) => `${a.format}:${a.arch}`),
  ['deb:x64', 'deb:arm64', 'rpm:x64', 'AppImage:x64', 'pkg.tar.zst:x64'],
);
assert.equal(byId.linux.serverAssets.length, 2);

// 2. CLI --input + --dry-run + atomic write round-trip
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'minnex-sync-test-'));
try {
  const fixturePath = path.join(tmpDir, 'release.json');
  const outPath = path.join(tmpDir, 'releases.json');
  fs.writeFileSync(fixturePath, JSON.stringify(fixture), 'utf8');

  const dryOut = execFileSync(
    process.execPath,
    [SYNC_SCRIPT, '--input', fixturePath, '--dry-run'],
    { encoding: 'utf8' },
  );
  const dryParsed = JSON.parse(dryOut);
  assert.equal(dryParsed.tag, 'v0.9.0');
  assert.equal(fs.existsSync(outPath), false);

  execFileSync(process.execPath, [SYNC_SCRIPT, '--input', fixturePath, '--out', outPath]);
  const written = JSON.parse(fs.readFileSync(outPath, 'utf8'));
  assert.equal(written.tag, 'v0.9.0');
  assert.equal(written.platforms.length, 3);
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

console.log('PASS: sync-github-release unit tests (6-arch desktop + server + checksums + atomic write)');
