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
  pageSponsor,
} from './src/pages.mjs';
import { pageStudy } from './src/study-page.mjs';
import {
  HUBS,
  GUIDES,
  FAQS,
  GUIDE_APPS,
  getGuidesForApp,
  pageGuidesHub,
  renderGuidesHubMd,
  pagePhotosGuidesHub,
  renderPhotosGuidesHubMd,
  pageStudyGuidesHub,
  renderStudyGuidesHubMd,
  pageGuide,
  renderGuideMd,
  pageFaq,
  renderFaqMd,
} from './src/guides-pages.mjs';
import {
  jsonLdBreadcrumbs,
  buildSitemapXml,
  buildRobotsTxt,
  buildCloudflareHeaders,
  buildLlmsTxt,
  buildLlmsFullTxt,
} from './src/seo.mjs';
import { parseMediaFormatCatalog } from './scripts/sync-formats.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(HERE, 'dist');
const PUBLIC = path.join(HERE, 'public');
const SCHEMAS = path.join(HERE, 'schemas');
const RELEASES_PATH = path.join(HERE, 'data', 'releases.json');
const NODE_RELEASES_PATH = path.join(HERE, 'data', 'releases-node.json');
const STUDY_RELEASES_PATH = path.join(HERE, 'data', 'releases-study.json');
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

function writeOut(relPath, content) {
  const full = path.join(DIST, relPath.replace(/^\/+/, ''));
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, 'utf8');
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
    jsonLd: jsonLdBreadcrumbs([
      { label: 'Overview', href: '/' },
      { label: 'Privacy & Data', href: '/privacy/' },
      { label: 'Open JSON Schemas', href: '/schemas/' },
    ]),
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

function routeToHtmlFile(routePath) {
  if (!routePath || routePath === '/') return 'index.html';
  return `${routePath.replace(/^\/+|\/+$/g, '')}/index.html`;
}

maybeSyncFormats(process.argv.slice(2));

const releases = loadJson(RELEASES_PATH);
const nodeReleases = fs.existsSync(NODE_RELEASES_PATH) ? loadJson(NODE_RELEASES_PATH) : null;
const studyReleases = fs.existsSync(STUDY_RELEASES_PATH) ? loadJson(STUDY_RELEASES_PATH) : null;
const formats = loadJson(FORMATS_PATH);
const lastmod = [releases.publishedAt, nodeReleases?.publishedAt, studyReleases?.publishedAt]
  .filter(Boolean)
  .sort()
  .at(-1) || new Date().toISOString();

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });

copyTree(PUBLIC, DIST);
copyTree(SCHEMAS, path.join(DIST, 'schemas'));

// Canonical HTML routes + machine-readable Markdown mirrors
const canonicalRoutes = [];
const markdownDocs = [];

function emitCanonical({ path: routePath, html, markdownPath = null, markdown = null, changefreq = 'monthly', priority = '0.7' }) {
  writeOut(routeToHtmlFile(routePath), html);
  canonicalRoutes.push({ path: routePath, markdownPath, lastmod, changefreq, priority });
  if (markdownPath && markdown !== null) {
    writeOut(markdownPath, markdown);
    markdownDocs.push({ htmlPath: routePath, markdownPath, markdown });
  }
}

// 1. Existing core pages
emitCanonical({ path: '/', html: pageHome(releases, studyReleases), changefreq: 'weekly', priority: '1.0' });
emitCanonical({ path: '/photos/', html: pagePhotos(releases), changefreq: 'weekly', priority: '0.9' });
emitCanonical({ path: '/study/', html: pageStudy(studyReleases), changefreq: 'weekly', priority: '0.85' });
emitCanonical({ path: '/node/', html: pageNode(releases, nodeReleases), changefreq: 'monthly', priority: '0.8' });
emitCanonical({ path: '/privacy/', html: pagePrivacy(releases), changefreq: 'monthly', priority: '0.8' });
emitCanonical({ path: '/download/', html: pageDownload(releases, nodeReleases, studyReleases), changefreq: 'weekly', priority: '0.9' });
emitCanonical({ path: '/formats/', html: pageFormats(formats.groups), changefreq: 'monthly', priority: '0.8' });
emitCanonical({ path: '/notices/', html: pageNotices(releases), changefreq: 'monthly', priority: '0.5' });
emitCanonical({ path: '/sponsor/', html: pageSponsor(), changefreq: 'monthly', priority: '0.4' });
emitCanonical({ path: '/schemas/', html: pageSchemasIndex(listSchemaFiles(SCHEMAS)), changefreq: 'monthly', priority: '0.6' });

// 2. Guides hubs
emitCanonical({
  path: HUBS.guides.path,
  html: pageGuidesHub(),
  markdownPath: HUBS.guides.markdownPath,
  markdown: renderGuidesHubMd(),
  changefreq: 'weekly',
  priority: '0.9',
});
emitCanonical({
  path: HUBS.photosGuides.path,
  html: pagePhotosGuidesHub(),
  markdownPath: HUBS.photosGuides.markdownPath,
  markdown: renderPhotosGuidesHubMd(),
  changefreq: 'weekly',
  priority: '0.85',
});
emitCanonical({
  path: HUBS.studyGuides.path,
  html: pageStudyGuidesHub(),
  markdownPath: HUBS.studyGuides.markdownPath,
  markdown: renderStudyGuidesHubMd(),
  changefreq: 'weekly',
  priority: '0.85',
});

// 3. Individual guides (all apps)
for (const guide of GUIDES) {
  emitCanonical({
    path: guide.path,
    html: pageGuide(guide, releases),
    markdownPath: guide.markdownPath,
    markdown: renderGuideMd(guide),
    changefreq: 'monthly',
    priority: '0.8',
  });
}

// 4. FAQs
emitCanonical({
  path: FAQS.general.path,
  html: pageFaq(FAQS.general),
  markdownPath: FAQS.general.markdownPath,
  markdown: renderFaqMd(FAQS.general),
  changefreq: 'monthly',
  priority: '0.85',
});
emitCanonical({
  path: FAQS.photos.path,
  html: pageFaq(FAQS.photos),
  markdownPath: FAQS.photos.markdownPath,
  markdown: renderFaqMd(FAQS.photos),
  changefreq: 'monthly',
  priority: '0.85',
});
emitCanonical({
  path: FAQS.study.path,
  html: pageFaq(FAQS.study),
  markdownPath: FAQS.study.markdownPath,
  markdown: renderFaqMd(FAQS.study),
  changefreq: 'monthly',
  priority: '0.8',
});

// 5. Redirect stubs (excluded from sitemap, marked noindex, follow)
const redirects = [
  { from: '/apps/photos/', to: '/photos/', title: 'Minnex Photos' },
  { from: '/data/', to: '/privacy/', title: 'Privacy & Your Data' },
  { from: '/photos/formats/', to: '/formats/', title: 'Supported Media Formats' },
];
for (const r of redirects) {
  writeOut(routeToHtmlFile(r.from), redirectPage(r.to, r.title));
}

// 6. Dynamic SEO & Ethical AI-Agent Discovery artifacts
writeOut('sitemap.xml', buildSitemapXml(canonicalRoutes));
writeOut('robots.txt', buildRobotsTxt());

const guidesByApp = GUIDE_APPS.map((app) => ({
  heading: app.heading,
  guides: getGuidesForApp(app.id),
}));

writeOut(
  'llms.txt',
  buildLlmsTxt({
    releases,
    nodeReleases,
    studyReleases,
    formats,
    hubs: [HUBS.guides, HUBS.photosGuides, HUBS.studyGuides],
    guidesByApp,
    faqs: [FAQS.general, FAQS.photos, FAQS.study],
  }),
);
writeOut('llms-full.txt', buildLlmsFullTxt({ releases, nodeReleases, studyReleases, formats, markdownDocs }));
writeOut(
  '_headers',
  buildCloudflareHeaders({
    canonicalRoutes,
    redirectPaths: redirects.map((r) => r.from),
    markdownPaths: markdownDocs.map((d) => d.markdownPath),
  }),
);

// 7. Cloudflare Pages routing (_routes.json) & server-side download allowlist (functions/_downloads.js)
writeOut(
  '_routes.json',
  `${JSON.stringify(
    {
      version: 1,
      include: ['/*'],
      exclude: [
        '/img/*',
        '/fonts/*',
        '/schemas/*',
        '/site.css',
        '/robots.txt',
        '/sitemap.xml',
        '/favicon.ico',
        '/favicon.svg',
        '/apple-touch-icon.png',
      ],
    },
    null,
    2,
  )}\n`,
);

function collectDownloads(rel, appId, map) {
  if (!rel || !Array.isArray(rel.platforms)) return;
  for (const plat of rel.platforms) {
    for (const a of [...(plat.assets || []), ...(plat.serverAssets || [])]) {
      if (a?.filename && a?.url) {
        map[`${appId}/${a.filename}`] = a.url;
      }
    }
  }
}

const downloadTargets = {};
collectDownloads(releases, 'photos', downloadTargets);
collectDownloads(nodeReleases, 'node', downloadTargets);
collectDownloads(studyReleases, 'study', downloadTargets);
fs.mkdirSync(path.join(HERE, 'functions'), { recursive: true });
fs.writeFileSync(
  path.join(HERE, 'functions', '_downloads.js'),
  `// Generated by build.mjs from data/releases*.json. Do not edit by hand.\nexport const DOWNLOAD_TARGETS = Object.freeze(${JSON.stringify(downloadTargets, null, 2)});\n`,
  'utf8',
);

console.log(
  `Built minnex.app static site (${releases.tag}, ${formats.totalCount} formats, ${canonicalRoutes.length} canonical pages, ${redirects.length} redirects, ${markdownDocs.length} .md mirrors, ${Object.keys(downloadTargets).length} download routes) into ${DIST}`,
);
