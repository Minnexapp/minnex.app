#!/usr/bin/env node
// Static site builder for Minnex (minnex.app), zero external dependencies.
// Usage:
//   node build.mjs
//   node build.mjs --sync-formats /path/to/MediaFormatCatalog.cs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { layout, redirectPage, esc } from './src/layout.mjs';
import {
  pageHome,
  pagePhotos,
  pageNode,
  pagePrivacy,
  pageDownload,
  pageFormats,
  pageNotices,
} from './src/pages.mjs';
import { parseMediaFormatCatalog } from './scripts/sync-formats.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(HERE, 'dist');
const PUBLIC = path.join(HERE, 'public');
const SCHEMAS = path.join(HERE, 'schemas');
const RELEASES_PATH = path.join(HERE, 'data', 'releases.json');
const FORMATS_PATH = path.join(HERE, 'data', 'formats.json');

function maybeSyncFormats(argv) {
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--sync-formats' && argv[i + 1]) {
      const catalogPath = path.resolve(argv[i + 1]);
      const parsed = parseMediaFormatCatalog(fs.readFileSync(catalogPath, 'utf8'));
      fs.writeFileSync(FORMATS_PATH, `${JSON.stringify(parsed, null, 2)}\n`, 'utf8');
      console.log(`Updated ${FORMATS_PATH} (${parsed.totalCount} formats) from ${catalogPath}`);
      return;
    }
  }
}

function loadJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function writeHtml(relPath, html) {
  const full = path.join(DIST, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, html, 'utf8');
}

function copyTree(src, dest) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyTree(s, d);
    } else if (entry.isFile()) {
      fs.copyFileSync(s, d);
    }
  }
}

function listSchemaFiles(dir, base = '') {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const rel = base ? `${base}/${entry.name}` : entry.name;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...listSchemaFiles(full, rel));
    else if (entry.isFile() && entry.name.endsWith('.json')) out.push(rel);
  }
  return out;
}

function pageSchemasIndex(files) {
  const rows = files
    .map((rel) => `<tr><td><code>${esc(rel)}</code></td><td><a href="/schemas/${esc(rel)}">View JSON schema</a></td></tr>`)
    .join('\n');
  return layout({
    title: 'Open JSON Schemas | Minnex',
    description: 'Published open JSON schemas governing Minnex local SQLite catalogs, user profiles, facts, and packs.',
    current: '/privacy/',
    canonicalPath: '/schemas/',
    ogTitle: 'Open JSON Schemas | Minnex',
    ogDescription: 'Published open JSON schemas governing Minnex local SQLite catalogs, user profiles, facts, and packs.',
    ogImage: 'og-privacy.png',
    ogImageAlt: 'Minnex privacy card stating Your files stay in place. Your data stays on your hardware. With pills for Read-only originals, Zero telemetry, and Open SQLite & JSON.',
    body: `
<section class="hero">
  <h1>Open JSON Schemas</h1>
  <p class="lede">Minnex stores local catalogs and user state in standard SQLite governed by documented JSON schemas (<a href="https://github.com/ZarK/minnex.core" rel="noopener">ZarK/minnex.core</a>).</p>
</section>
<section class="section section-tight">
  <div class="table-wrap">
    <table>
      <thead><tr><th>Schema Path</th><th>File</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
  </div>
</section>`,
  });
}

maybeSyncFormats(process.argv.slice(2));

const releases = loadJson(RELEASES_PATH);
const formats = loadJson(FORMATS_PATH);

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });

copyTree(PUBLIC, DIST);
copyTree(SCHEMAS, path.join(DIST, 'schemas'));

writeHtml('index.html', pageHome(releases));
writeHtml('photos/index.html', pagePhotos(releases));
writeHtml('node/index.html', pageNode(releases));
writeHtml('privacy/index.html', pagePrivacy(releases));
writeHtml('download/index.html', pageDownload(releases));
writeHtml('formats/index.html', pageFormats(formats.groups));
writeHtml('notices/index.html', pageNotices(releases));
writeHtml('schemas/index.html', pageSchemasIndex(listSchemaFiles(SCHEMAS)));
writeHtml('apps/photos/index.html', redirectPage('/photos/', 'Minnex Photos'));
writeHtml('data/index.html', redirectPage('/privacy/', 'Privacy & Your Data'));

console.log(`Built minnex.app static site (${releases.tag}, ${formats.totalCount} formats) into ${DIST}`);
