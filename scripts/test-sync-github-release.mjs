#!/usr/bin/env node
// Unit test for scripts/sync-github-release.mjs covering Minnex.Photos, Minnex.Study, and standalone Minnex.Node release payloads.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parseReleasePayload } from './sync-github-release.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SYNC_SCRIPT = path.join(HERE, 'sync-github-release.mjs');

const photosFixture = {
  tag_name: 'v0.9.1',
  prerelease: false,
  published_at: '2027-01-15T10:30:00Z',
  html_url: 'https://github.com/ZarK/minnex.photos/releases/tag/v0.9.1',
  assets: [
    {
      name: 'Minnex.Photos-0.9.1-macos-arm64.dmg',
      size: 330_000_000,
      browser_download_url:
        'https://github.com/ZarK/minnex.photos/releases/download/v0.9.1/Minnex.Photos-0.9.1-macos-arm64.dmg',
    },
    {
      name: 'Minnex.Photos-0.9.1-macos-x64.dmg',
      size: 340_000_000,
      browser_download_url:
        'https://github.com/ZarK/minnex.photos/releases/download/v0.9.1/Minnex.Photos-0.9.1-macos-x64.dmg',
    },
    {
      name: 'Minnex.Photos-0.9.1-windows-x64.exe',
      size: 312_000_000,
      browser_download_url:
        'https://github.com/ZarK/minnex.photos/releases/download/v0.9.1/Minnex.Photos-0.9.1-windows-x64.exe',
    },
    {
      name: 'Minnex.Photos-0.9.1-windows-arm64.exe',
      size: 304_000_000,
      browser_download_url:
        'https://github.com/ZarK/minnex.photos/releases/download/v0.9.1/Minnex.Photos-0.9.1-windows-arm64.exe',
    },
    {
      name: 'Minnex.Photos-0.9.1-linux-arm64.deb',
      size: 295_000_000,
      browser_download_url:
        'https://github.com/ZarK/minnex.photos/releases/download/v0.9.1/Minnex.Photos-0.9.1-linux-arm64.deb',
    },
    {
      name: 'Minnex.Photos-0.9.1-linux-x64.deb',
      size: 320_000_000,
      browser_download_url:
        'https://github.com/ZarK/minnex.photos/releases/download/v0.9.1/Minnex.Photos-0.9.1-linux-x64.deb',
    },
    {
      name: 'Minnex.Photos-0.9.1-linux-x64.rpm',
      size: 324_000_000,
      browser_download_url:
        'https://github.com/ZarK/minnex.photos/releases/download/v0.9.1/Minnex.Photos-0.9.1-linux-x64.rpm',
    },
    {
      name: 'Minnex.Photos-0.9.1-linux-x64.AppImage',
      size: 378_000_000,
      browser_download_url:
        'https://github.com/ZarK/minnex.photos/releases/download/v0.9.1/Minnex.Photos-0.9.1-linux-x64.AppImage',
    },
    {
      name: 'Minnex.Photos-0.9.1-linux-x64.pkg.tar.zst',
      size: 386_000_000,
      browser_download_url:
        'https://github.com/ZarK/minnex.photos/releases/download/v0.9.1/Minnex.Photos-0.9.1-linux-x64.pkg.tar.zst',
    },
    {
      name: 'Minnex.Photos.Server-0.9.1-linux-x64.deb',
      size: 131_000_000,
      browser_download_url:
        'https://github.com/ZarK/minnex.photos/releases/download/v0.9.1/Minnex.Photos.Server-0.9.1-linux-x64.deb',
    },
    {
      name: 'Minnex.Photos.Server-0.9.1-linux-x64.pkg.tar.zst',
      size: 158_000_000,
      browser_download_url:
        'https://github.com/ZarK/minnex.photos/releases/download/v0.9.1/Minnex.Photos.Server-0.9.1-linux-x64.pkg.tar.zst',
    },
    {
      name: 'SHA256SUMS.txt',
      size: 1420,
      browser_download_url:
        'https://github.com/ZarK/minnex.photos/releases/download/v0.9.1/SHA256SUMS.txt',
    },
    {
      name: 'lgpl-source-manifest.json',
      size: 620,
      browser_download_url:
        'https://github.com/ZarK/minnex.photos/releases/download/v0.9.1/lgpl-source-manifest.json',
    },
  ],
};

const nodeFixture = {
  tag_name: 'v0.9.1',
  prerelease: false,
  published_at: '2027-01-15T11:00:00Z',
  html_url: 'https://github.com/ZarK/minnex.node/releases/tag/v0.9.1',
  assets: [
    {
      name: 'Minnex.Node-0.9.1-macos-arm64.dmg',
      size: 74_000_000,
      browser_download_url:
        'https://github.com/ZarK/minnex.node/releases/download/v0.9.1/Minnex.Node-0.9.1-macos-arm64.dmg',
    },
    {
      name: 'Minnex.Node-0.9.1-macos-x64.dmg',
      size: 78_000_000,
      browser_download_url:
        'https://github.com/ZarK/minnex.node/releases/download/v0.9.1/Minnex.Node-0.9.1-macos-x64.dmg',
    },
    {
      name: 'Minnex.Node-0.9.1-windows-x64.exe',
      size: 70_000_000,
      browser_download_url:
        'https://github.com/ZarK/minnex.node/releases/download/v0.9.1/Minnex.Node-0.9.1-windows-x64.exe',
    },
    {
      name: 'Minnex.Node-0.9.1-windows-arm64.exe',
      size: 64_000_000,
      browser_download_url:
        'https://github.com/ZarK/minnex.node/releases/download/v0.9.1/Minnex.Node-0.9.1-windows-arm64.exe',
    },
    {
      name: 'minnex-node_0.9.1_arm64.deb',
      size: 62_000_000,
      browser_download_url:
        'https://github.com/ZarK/minnex.node/releases/download/v0.9.1/minnex-node_0.9.1_arm64.deb',
    },
    {
      name: 'minnex-node_0.9.1_amd64.deb',
      size: 68_000_000,
      browser_download_url:
        'https://github.com/ZarK/minnex.node/releases/download/v0.9.1/minnex-node_0.9.1_amd64.deb',
    },
    {
      name: 'minnex-node-0.9.1-1.x86_64.rpm',
      size: 69_000_000,
      browser_download_url:
        'https://github.com/ZarK/minnex.node/releases/download/v0.9.1/minnex-node-0.9.1-1.x86_64.rpm',
    },
    {
      name: 'minnex-node-0.9.1-1.aarch64.rpm',
      size: 63_000_000,
      browser_download_url:
        'https://github.com/ZarK/minnex.node/releases/download/v0.9.1/minnex-node-0.9.1-1.aarch64.rpm',
    },
    {
      name: 'minnex-node-bin-0.9.1-1-x86_64.pkg.tar.zst',
      size: 67_000_000,
      browser_download_url:
        'https://github.com/ZarK/minnex.node/releases/download/v0.9.1/minnex-node-bin-0.9.1-1-x86_64.pkg.tar.zst',
    },
    {
      name: 'minnex-node-bin-0.9.1-1-aarch64.pkg.tar.zst',
      size: 61_000_000,
      browser_download_url:
        'https://github.com/ZarK/minnex.node/releases/download/v0.9.1/minnex-node-bin-0.9.1-1-aarch64.pkg.tar.zst',
    },
    {
      name: 'PKGBUILD-linux-x64',
      size: 1200,
      browser_download_url:
        'https://github.com/ZarK/minnex.node/releases/download/v0.9.1/PKGBUILD-linux-x64',
    },
    {
      name: 'PKGBUILD-linux-arm64',
      size: 1200,
      browser_download_url:
        'https://github.com/ZarK/minnex.node/releases/download/v0.9.1/PKGBUILD-linux-arm64',
    },
    {
      name: 'minnex-node-0.9.1-linux-x64-standalone.tar.gz',
      size: 68_000_000,
      browser_download_url:
        'https://github.com/ZarK/minnex.node/releases/download/v0.9.1/minnex-node-0.9.1-linux-x64-standalone.tar.gz',
    },
    {
      name: 'minnex-node-0.9.1-linux-arm64-standalone.tar.gz',
      size: 62_000_000,
      browser_download_url:
        'https://github.com/ZarK/minnex.node/releases/download/v0.9.1/minnex-node-0.9.1-linux-arm64-standalone.tar.gz',
    },
    {
      name: 'minnex-node-0.9.1-linux-x64.tar.gz',
      size: 68_000_000,
      browser_download_url:
        'https://github.com/ZarK/minnex.node/releases/download/v0.9.1/minnex-node-0.9.1-linux-x64.tar.gz',
    },
    {
      name: 'SHA256SUMS.txt',
      size: 2100,
      browser_download_url:
        'https://github.com/ZarK/minnex.node/releases/download/v0.9.1/SHA256SUMS.txt',
    },
  ],
};

const studyFixture = {
  tag_name: 'v0.9.0',
  prerelease: false,
  published_at: '2027-01-20T12:00:00Z',
  html_url: 'https://github.com/ZarK/minnex.study/releases/tag/v0.9.0',
  assets: [
    {
      name: 'Minnex.Study-0.9.0-macos-arm64.dmg',
      size: 165_000_000,
      browser_download_url:
        'https://github.com/ZarK/minnex.study/releases/download/v0.9.0/Minnex.Study-0.9.0-macos-arm64.dmg',
    },
    {
      name: 'Minnex.Study-0.9.0-macos-x64.dmg',
      size: 170_000_000,
      browser_download_url:
        'https://github.com/ZarK/minnex.study/releases/download/v0.9.0/Minnex.Study-0.9.0-macos-x64.dmg',
    },
    {
      name: 'Minnex.Study-0.9.0-windows-x64.exe',
      size: 158_000_000,
      browser_download_url:
        'https://github.com/ZarK/minnex.study/releases/download/v0.9.0/Minnex.Study-0.9.0-windows-x64.exe',
    },
    {
      name: 'Minnex.Study-0.9.0-linux-x64.deb',
      size: 152_000_000,
      browser_download_url:
        'https://github.com/ZarK/minnex.study/releases/download/v0.9.0/Minnex.Study-0.9.0-linux-x64.deb',
    },
    {
      name: 'Minnex.Study-0.9.0-linux-x64.AppImage',
      size: 175_000_000,
      browser_download_url:
        'https://github.com/ZarK/minnex.study/releases/download/v0.9.0/Minnex.Study-0.9.0-linux-x64.AppImage',
    },
    {
      name: 'SHA256SUMS.txt',
      size: 980,
      browser_download_url:
        'https://github.com/ZarK/minnex.study/releases/download/v0.9.0/SHA256SUMS.txt',
    },
  ],
};

// 1. Photos parse test
const parsed = parseReleasePayload(photosFixture, { repo: 'ZarK/minnex.photos' });
assert.equal(parsed.app, 'photos');
assert.equal(parsed.version, '0.9.1');
assert.equal(parsed.tag, 'v0.9.1');
assert.equal(
  parsed.checksumsUrl,
  'https://github.com/ZarK/minnex.photos/releases/download/v0.9.1/SHA256SUMS.txt',
);
assert.equal(
  parsed.lgplSourcesUrl,
  'https://github.com/ZarK/minnex.photos/releases/download/v0.9.1/lgpl-source-manifest.json',
);

const byId = Object.fromEntries(parsed.platforms.map((p) => [p.id, p]));
assert.equal(byId.macos.assets.length, 2);
assert.equal(byId.macos.assets[0].arch, 'arm64');
assert.equal(byId.macos.assets[0].primary, true);
assert.equal(byId.windows.assets.length, 2);
assert.equal(byId.windows.assets[0].arch, 'x64');
assert.equal(byId.linux.assets.length, 5);
assert.deepEqual(
  byId.linux.assets.map((a) => `${a.format}:${a.arch}`),
  ['deb:x64', 'deb:arm64', 'rpm:x64', 'AppImage:x64', 'pkg.tar.zst:x64'],
);
assert.equal(byId.linux.serverAssets.length, 2);

// 2. Standalone Node parse test (uniform summaries across all 3 OSes, excludes raw carried tarballs)
const parsedNode = parseReleasePayload(nodeFixture, { app: 'node', repo: 'ZarK/minnex.node' });
assert.equal(parsedNode.app, 'node');
assert.equal(parsedNode.repo, 'ZarK/minnex.node');
assert.equal(parsedNode.tag, 'v0.9.1');
assert.equal(parsedNode.lgplSourcesUrl, undefined);

const nodeById = Object.fromEntries(parsedNode.platforms.map((p) => [p.id, p]));
assert.equal(nodeById.macos.summary, nodeById.windows.summary);
assert.equal(nodeById.windows.summary, nodeById.linux.summary);
assert.equal(nodeById.macos.assets.length, 2);
assert.equal(nodeById.macos.assets[0].arch, 'arm64');
assert.equal(nodeById.macos.assets[0].primary, true);
assert.equal(nodeById.windows.assets.length, 2);
assert.equal(nodeById.windows.assets[0].arch, 'x64');
assert.equal(nodeById.linux.assets.length, 10);
assert.deepEqual(
  nodeById.linux.assets.map((a) => `${a.format}:${a.arch}`),
  [
    'deb:x64',
    'deb:arm64',
    'rpm:x64',
    'rpm:arm64',
    'pkg.tar.zst:x64',
    'pkg.tar.zst:arm64',
    'PKGBUILD:x64',
    'PKGBUILD:arm64',
    'tar.gz:x64',
    'tar.gz:arm64',
  ],
);

// 2b. Study parse test
const parsedStudy = parseReleasePayload(studyFixture, { repo: 'ZarK/minnex.study' });
assert.equal(parsedStudy.app, 'study');
assert.equal(parsedStudy.channel, 'beta');
assert.equal(parsedStudy.version, '0.9.0');
assert.equal(parsedStudy.tag, 'v0.9.0');
assert.equal(parsedStudy.lgplSourcesUrl, undefined);
const studyById = Object.fromEntries(parsedStudy.platforms.map((p) => [p.id, p]));
assert.equal(studyById.macos.assets.length, 2);
assert.equal(studyById.macos.assets[0].arch, 'arm64');
assert.equal(studyById.windows.assets.length, 1);
assert.equal(studyById.linux.assets.length, 2);

// 3. CLI --input + --dry-run + atomic write round-trip for all apps
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'minnex-sync-test-'));
try {
  const photosPath = path.join(tmpDir, 'photos.json');
  const studyPath = path.join(tmpDir, 'study.json');
  const nodePath = path.join(tmpDir, 'node.json');
  const outPhotos = path.join(tmpDir, 'releases.json');
  const outStudy = path.join(tmpDir, 'releases-study.json');
  const outNode = path.join(tmpDir, 'releases-node.json');
  fs.writeFileSync(photosPath, JSON.stringify(photosFixture), 'utf8');
  fs.writeFileSync(studyPath, JSON.stringify(studyFixture), 'utf8');
  fs.writeFileSync(nodePath, JSON.stringify(nodeFixture), 'utf8');

  const dryOut = execFileSync(
    process.execPath,
    [SYNC_SCRIPT, '--input', photosPath, '--dry-run'],
    { encoding: 'utf8' },
  );
  assert.equal(JSON.parse(dryOut).tag, 'v0.9.1');
  assert.equal(fs.existsSync(outPhotos), false);

  execFileSync(process.execPath, [SYNC_SCRIPT, '--input', photosPath, '--out', outPhotos]);
  assert.equal(JSON.parse(fs.readFileSync(outPhotos, 'utf8')).app, 'photos');

  execFileSync(process.execPath, [
    SYNC_SCRIPT,
    '--app',
    'study',
    '--input',
    studyPath,
    '--out',
    outStudy,
  ]);
  const writtenStudy = JSON.parse(fs.readFileSync(outStudy, 'utf8'));
  assert.equal(writtenStudy.app, 'study');
  assert.equal(writtenStudy.repo, 'ZarK/minnex.study');
  assert.equal(writtenStudy.tag, 'v0.9.0');

  execFileSync(process.execPath, [
    SYNC_SCRIPT,
    '--app',
    'node',
    '--input',
    nodePath,
    '--out',
    outNode,
  ]);
  const writtenNode = JSON.parse(fs.readFileSync(outNode, 'utf8'));
  assert.equal(writtenNode.app, 'node');
  assert.equal(writtenNode.repo, 'ZarK/minnex.node');
  assert.equal(writtenNode.platforms.length, 3);
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

console.log('PASS: sync-github-release unit tests (photos + study + standalone node + atomic write)');
