#!/usr/bin/env node
// Automated static-site verification suite for minnex.app (zero external dependencies).
// Verifies built HTML, internal links, sitemap.xml, robots.txt, llms.txt, llms-full.txt,
// per-page .md mirrors, Cloudflare _headers, Schema.org JSON-LD, and forbidden copy rules.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DOWNLOAD_TARGETS } from '../functions/_downloads.js';
import { COMPILED_COLD_ROOT_KEYS, verifyRevocationList } from './verify-update-feed.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const DIST = path.join(ROOT, 'dist');
const SITE_ORIGIN = 'https://minnex.app';

const EXPECTED_CANONICAL_PATHS = [
  '/',
  '/photos/',
  '/study/',
  '/node/',
  '/privacy/',
  '/download/',
  '/formats/',
  '/notices/',
  '/sponsor/',
  '/schemas/',
  '/guides/',
  '/photos/guides/',
  '/photos/guides/phone-sync/',
  '/photos/guides/apple-photos/',
  '/photos/guides/imports-and-archives/',
  '/photos/guides/routes-and-workouts/',
  '/photos/guides/sharing-and-remote/',
  '/photos/guides/headless-server/',
  '/photos/guides/export-and-backup/',
  '/node/guides/compute-pool/',
  '/study/guides/',
  '/study/guides/historical-atlas/',
  '/study/guides/rulers-and-lineages/',
  '/study/guides/parallel-reading-and-journeys/',
  '/study/guides/library-notes-and-packs/',
  '/faq/',
  '/photos/faq/',
  '/study/faq/',
];

const EXPECTED_REDIRECT_PATHS = ['/apps/photos/', '/data/', '/photos/formats/'];

const EXPECTED_MD_PATHS = [
  '/guides.md',
  '/photos/guides.md',
  '/photos/guides/phone-sync.md',
  '/photos/guides/apple-photos.md',
  '/photos/guides/imports-and-archives.md',
  '/photos/guides/routes-and-workouts.md',
  '/photos/guides/sharing-and-remote.md',
  '/photos/guides/headless-server.md',
  '/photos/guides/export-and-backup.md',
  '/node/guides/compute-pool.md',
  '/study/guides.md',
  '/study/guides/historical-atlas.md',
  '/study/guides/rulers-and-lineages.md',
  '/study/guides/parallel-reading-and-journeys.md',
  '/study/guides/library-notes-and-packs.md',
  '/faq.md',
  '/photos/faq.md',
  '/study/faq.md',
];

function walkFiles(dir, base = '') {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const rel = base ? `${base}/${entry.name}` : entry.name;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full, rel));
    else if (entry.isFile()) out.push(rel);
  }
  return out;
}

function resolveDistPath(urlPath) {
  const clean = decodeURIComponent(urlPath.split('#')[0].split('?')[0]);
  if (!clean.startsWith('/')) return null;
  if (clean.startsWith('/dl/')) {
    const key = clean.slice('/dl/'.length);
    return DOWNLOAD_TARGETS[key] ? clean : null;
  }
  const rel = clean.replace(/^\/+/, '');
  if (!rel) return path.join(DIST, 'index.html');
  const direct = path.join(DIST, rel);
  if (fs.existsSync(direct) && fs.statSync(direct).isFile()) return direct;
  const asIndex = path.join(DIST, rel, 'index.html');
  if (fs.existsSync(asIndex) && fs.statSync(asIndex).isFile()) return asIndex;
  return null;
}

assert.ok(fs.existsSync(DIST), `Missing dist directory at ${DIST}. Run node build.mjs first.`);

const allFiles = walkFiles(DIST);
const htmlFiles = allFiles.filter((f) => f.endsWith('.html'));
const mdFiles = allFiles.filter((f) => f.endsWith('.md'));

// 1. Check expected canonical HTML pages, redirect stubs, and .md mirrors exist
for (const route of EXPECTED_CANONICAL_PATHS) {
  const resolved = resolveDistPath(route);
  assert.ok(resolved, `Missing canonical HTML page for ${route}`);
}
for (const route of EXPECTED_REDIRECT_PATHS) {
  const resolved = resolveDistPath(route);
  assert.ok(resolved, `Missing redirect stub for ${route}`);
  const html = fs.readFileSync(resolved, 'utf8');
  assert.match(html, /http-equiv="refresh"/, `Redirect stub ${route} missing meta refresh`);
  assert.match(html, /name="robots" content="noindex, follow"/, `Redirect stub ${route} missing noindex meta`);
}
for (const mdPath of EXPECTED_MD_PATHS) {
  const resolved = resolveDistPath(mdPath);
  assert.ok(resolved, `Missing Markdown mirror ${mdPath}`);
  const content = fs.readFileSync(resolved, 'utf8').trim();
  assert.ok(content.length > 100, `Markdown mirror ${mdPath} is unexpectedly short`);
}

// 2. Check every internal href, JSON-LD block, <link rel="sitemap">, and <link rel="alternate" type="text/markdown">
let checkedLinks = 0;
let checkedJsonLd = 0;
const htmlAlternateMdRefs = new Set();

for (const rel of htmlFiles) {
  const full = path.join(DIST, rel);
  const html = fs.readFileSync(full, 'utf8');
  const isRedirect = html.includes('http-equiv="refresh"');

  // Verify every internal href resolves to a real file in dist/
  for (const m of html.matchAll(/href="([^"]+)"/g)) {
    const href = m[1];
    if (
      href.startsWith('#') ||
      href.startsWith('mailto:') ||
      href.startsWith('http://') ||
      href.startsWith('https://')
    ) {
      if (href.startsWith(`${SITE_ORIGIN}/`)) {
        const localPath = href.slice(SITE_ORIGIN.length);
        assert.ok(resolveDistPath(localPath), `Broken absolute minnex.app link ${href} in ${rel}`);
        checkedLinks += 1;
      }
      continue;
    }
    assert.ok(resolveDistPath(href), `Broken internal link href="${href}" in ${rel}`);
    checkedLinks += 1;
  }

  // Verify every canonical page declares sitemap link
  if (!isRedirect) {
    assert.ok(
      html.includes(`<link rel="sitemap" type="application/xml" href="${SITE_ORIGIN}/sitemap.xml">`),
      `Canonical page ${rel} missing <link rel="sitemap">`,
    );
  }

  // Verify alternate markdown link target exists
  for (const m of html.matchAll(/<link rel="alternate" type="text\/markdown" href="([^"]+)"/g)) {
    const href = m[1];
    assert.ok(href.startsWith(`${SITE_ORIGIN}/`), `Expected absolute markdown alternate URL in ${rel}, got ${href}`);
    const localPath = href.slice(SITE_ORIGIN.length);
    assert.ok(resolveDistPath(localPath), `Missing markdown alternate target ${localPath} referenced by ${rel}`);
    htmlAlternateMdRefs.add(localPath);
  }

  // Parse and validate every Schema.org JSON-LD script block
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    const raw = m[1];
    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (err) {
      assert.fail(`Invalid JSON-LD in ${rel}: ${err.message}`);
    }
    assert.equal(parsed['@context'], 'https://schema.org', `JSON-LD in ${rel} missing @context`);
    assert.ok(parsed['@type'], `JSON-LD in ${rel} missing @type`);
    assert.ok(!/\*\*|\{\{|\]\(https?:\/\//.test(raw), `Unrendered markdown leaked into JSON-LD in ${rel}`);
    checkedJsonLd += 1;
  }

  // Verify every local image src resolves to a real file in dist/
  for (const m of html.matchAll(/<img[^>]+src="(\/[^"]+)"/g)) {
    const src = m[1];
    assert.ok(resolveDistPath(src), `Missing image asset src="${src}" in ${rel}`);
  }

  // Verify og:image file resolves in dist/
  for (const m of html.matchAll(/property="og:image" content="https:\/\/minnex\.app(\/[^"]+)"/g)) {
    const ogPath = m[1];
    assert.ok(resolveDistPath(ogPath), `Missing og:image asset ${ogPath} in ${rel}`);
  }

  // Ensure no unrendered inline markdown leaked into visible HTML prose outside <pre>/<code>/<script>
  const strippedProse = html
    .replace(/<script[\s\S]*?<\/script>/g, '')
    .replace(/<pre[\s\S]*?<\/pre>/g, '')
    .replace(/<code[\s\S]*?<\/code>/g, '');
  assert.ok(!/\*\*/.test(strippedProse), `Unrendered **bold** leaked into HTML in ${rel}`);
  assert.ok(!/\{\{(?:photos|study|node|user|core)\}\}/.test(strippedProse), `Unrendered {{brand}} leaked into HTML in ${rel}`);
  assert.ok(!/\]\((?:\/|https?:\/\/)/.test(strippedProse), `Unrendered [link](url) leaked into HTML in ${rel}`);
  assert.ok(!/(?:^|[\s(])\*[A-Za-z][^*\n]{1,120}[A-Za-z0-9.!?)]\*[\s.,;:!?)]/.test(strippedProse), `Unrendered *italic* leaked into HTML in ${rel}`);
}

assert.equal(
  htmlAlternateMdRefs.size,
  EXPECTED_MD_PATHS.length,
  `Expected ${EXPECTED_MD_PATHS.length} HTML pages with markdown alternates, found ${htmlAlternateMdRefs.size}`,
);

// 3. Validate /sitemap.xml
const sitemapPath = path.join(DIST, 'sitemap.xml');
assert.ok(fs.existsSync(sitemapPath), 'Missing dist/sitemap.xml');
const sitemapXml = fs.readFileSync(sitemapPath, 'utf8');
assert.match(sitemapXml, /^<\?xml version="1\.0" encoding="UTF-8"\?>/, 'sitemap.xml missing XML declaration');
assert.match(sitemapXml, /<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/, 'sitemap.xml missing urlset');
const locs = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
assert.equal(locs.length, EXPECTED_CANONICAL_PATHS.length, `Expected ${EXPECTED_CANONICAL_PATHS.length} URLs in sitemap.xml, found ${locs.length}`);
for (const route of EXPECTED_CANONICAL_PATHS) {
  assert.ok(locs.includes(`${SITE_ORIGIN}${route}`), `sitemap.xml missing canonical route ${route}`);
}
for (const redir of EXPECTED_REDIRECT_PATHS) {
  assert.ok(!locs.includes(`${SITE_ORIGIN}${redir}`), `sitemap.xml must exclude redirect stub ${redir}`);
}

// 4. Validate /robots.txt
const robotsPath = path.join(DIST, 'robots.txt');
assert.ok(fs.existsSync(robotsPath), 'Missing dist/robots.txt');
const robotsTxt = fs.readFileSync(robotsPath, 'utf8');
assert.ok(robotsTxt.includes(`Sitemap: ${SITE_ORIGIN}/sitemap.xml`), 'robots.txt missing Sitemap declaration');

// 5. Validate /llms.txt and /llms-full.txt
const llmsPath = path.join(DIST, 'llms.txt');
const llmsFullPath = path.join(DIST, 'llms-full.txt');
assert.ok(fs.existsSync(llmsPath), 'Missing dist/llms.txt');
assert.ok(fs.existsSync(llmsFullPath), 'Missing dist/llms-full.txt');
const llmsTxt = fs.readFileSync(llmsPath, 'utf8');
const llmsFullTxt = fs.readFileSync(llmsFullPath, 'utf8');
assert.ok(llmsTxt.length > 500, 'llms.txt is unexpectedly short');
assert.ok(llmsFullTxt.length > 10_000, 'llms-full.txt is unexpectedly short');

const llmsMdRefs = new Set();
for (const m of llmsTxt.matchAll(/https:\/\/minnex\.app(\/[^\s)]+)/g)) {
  const localPath = m[1];
  assert.ok(resolveDistPath(localPath), `llms.txt references missing file ${localPath}`);
  if (localPath.endsWith('.md')) llmsMdRefs.add(localPath);
}
for (const mdPath of EXPECTED_MD_PATHS) {
  assert.ok(llmsMdRefs.has(mdPath), `llms.txt missing reference to ${mdPath}`);
}

// 6. Validate /_headers
const headersPath = path.join(DIST, '_headers');
assert.ok(fs.existsSync(headersPath), 'Missing dist/_headers');
const headersTxt = fs.readFileSync(headersPath, 'utf8');
assert.ok(headersTxt.includes('Link: </llms.txt>; rel="describedby"; type="text/markdown"'), '_headers missing global llms.txt Link header');
assert.ok(headersTxt.includes('Content-Type: application/xml; charset=utf-8'), '_headers missing sitemap XML Content-Type');
for (const mdPath of EXPECTED_MD_PATHS) {
  assert.ok(headersTxt.includes(`Link: <${mdPath}>; rel="alternate"; type="text/markdown"`), `_headers missing Link alternate for ${mdPath}`);
  assert.ok(resolveDistPath(mdPath), `_headers references missing file ${mdPath}`);
}
for (const redir of EXPECTED_REDIRECT_PATHS) {
  assert.ok(headersTxt.includes(`${redir}*\n  X-Robots-Tag: noindex, follow`), `_headers missing noindex rule for ${redir}`);
}
assert.ok(!headersTxt.includes('X-Robots-Tag: index, follow'), '_headers must not emit global X-Robots-Tag: index, follow (overrides pages.dev noindex)');
assert.ok(
  headersTxt.includes('/updates/*\n  Cache-Control: public, max-age=60, must-revalidate'),
  '_headers missing /updates/* short-TTL must-revalidate rule',
);
assert.ok(headersTxt.includes('https://minnex-app.pages.dev/*\n  X-Robots-Tag: noindex, nofollow'), '_headers missing pages.dev noindex rule');

// 7. Forbidden copy audit across all text outputs (.html, .md, llms*.txt, sitemap.xml, robots.txt)
const GLOBAL_FORBIDDEN = [
  /best suited for right now/i,
  /Apple Developer ID/i,
  /\bnotarized\b/i,
  /\bSignPath\b/i,
  /\bmemex[.-]/i,
];

const textOutputs = allFiles.filter(
  (f) => f.endsWith('.html') || f.endsWith('.md') || f === 'llms.txt' || f === 'llms-full.txt',
);
for (const rel of textOutputs) {
  const text = fs.readFileSync(path.join(DIST, rel), 'utf8');
  for (const pattern of GLOBAL_FORBIDDEN) {
    assert.ok(!pattern.test(text), `Forbidden pattern ${pattern} found in dist/${rel}`);
  }
  // Allow only the historical Vannevar Bush etymology mention on the homepage index.html
  if (rel !== 'index.html') {
    assert.ok(!/\bmemex\b/i.test(text), `Forbidden legacy word "memex" found in dist/${rel}`);
  }
}

// 8. Verify Cloudflare Pages _routes.json excludes static assets (and routes /updates/* to Functions)
const routesPath = path.join(DIST, '_routes.json');
assert.ok(fs.existsSync(routesPath), 'Missing dist/_routes.json');
const routesJson = JSON.parse(fs.readFileSync(routesPath, 'utf8'));
assert.equal(routesJson.version, 1);
assert.ok(Array.isArray(routesJson.include) && routesJson.include.includes('/*'), '_routes.json missing /* include');
assert.ok(
  Array.isArray(routesJson.exclude) && routesJson.exclude.includes('/img/*') && routesJson.exclude.includes('/fonts/*'),
  '_routes.json must exclude static asset directories',
);
assert.ok(
  !routesJson.exclude.includes('/updates/*'),
  '_routes.json must not exclude /updates/* (handled by functions/updates/[[path]].js)',
);

// 8b. Verify dist/updates/revocations.json matches public/updates/revocations.json and verifies against compiled Cold Root
const revocationsPublicPath = path.join(ROOT, 'public', 'updates', 'revocations.json');
const revocationsDistPath = path.join(DIST, 'updates', 'revocations.json');
assert.ok(fs.existsSync(revocationsDistPath), 'Missing dist/updates/revocations.json');
assert.equal(
  fs.readFileSync(revocationsDistPath, 'utf8'),
  fs.readFileSync(revocationsPublicPath, 'utf8'),
  'dist/updates/revocations.json must match public/updates/revocations.json byte-for-byte',
);
const revocationsJson = JSON.parse(fs.readFileSync(revocationsDistPath, 'utf8'));
assert.equal(revocationsJson.format, 'minnex.key-revocation/1');
assert.equal(revocationsJson.issuerRootKeyId, 'root-2027-v1');
assert.ok(Number.isInteger(revocationsJson.sequence) && revocationsJson.sequence >= 1);
assert.ok(Array.isArray(revocationsJson.revokedKeys));
const revocationsVerify = verifyRevocationList(revocationsJson, {
  trustAnchors: COMPILED_COLD_ROOT_KEYS,
  minSequence: 1,
});
assert.equal(
  revocationsVerify.ok,
  true,
  `dist/updates/revocations.json failed Cold Root verification: ${revocationsVerify.reason || revocationsVerify.code}`,
);

// 9. Verify standalone minnex.node download section and links are rendered when data/releases-node.json exists
const nodeReleasesPath = path.join(ROOT, 'data', 'releases-node.json');
if (fs.existsSync(nodeReleasesPath)) {
  const downloadHtml = fs.readFileSync(path.join(DIST, 'download', 'index.html'), 'utf8');
  assert.ok(downloadHtml.includes('id="minnex-node"'), 'download/index.html missing #minnex-node standalone section');
  assert.ok(downloadHtml.includes('/dl/node/'), 'download/index.html missing standalone minnex.node /dl/node/ download links');
  assert.ok(
    Object.values(DOWNLOAD_TARGETS).some((u) => u.includes('ZarK/minnex.node/releases/download/')),
    'DOWNLOAD_TARGETS missing standalone minnex.node GitHub Release URLs',
  );
  const nodeHtml = fs.readFileSync(path.join(DIST, 'node', 'index.html'), 'utf8');
  assert.ok(nodeHtml.includes('/download/#minnex-node'), 'node/index.html missing link to /download/#minnex-node');
}

// 10. Verify Windows SmartScreen pre-download modal (zero clutter on /download/) and /guides/#pairing + /faq/ links
const homeHtml = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
const dlHtml = fs.readFileSync(path.join(DIST, 'download', 'index.html'), 'utf8');
for (const [label, html] of [
  ['index.html', homeHtml],
  ['download/index.html', dlHtml],
]) {
  assert.ok(html.includes('id="win-dl-modal"'), `${label} missing #win-dl-modal dialog`);
  const modalStart = html.indexOf('id="win-dl-modal"');
  const modalEnd = html.indexOf('</main>', modalStart);
  const modalHtml = modalEnd > modalStart ? html.slice(modalStart, modalEnd) : html.slice(modalStart);

  assert.ok(modalHtml.includes('role="dialog"') && modalHtml.includes('aria-modal="true"'), `${label} modal missing dialog ARIA attributes`);
  assert.ok(modalHtml.includes('More info') && modalHtml.includes('Run anyway'), `${label} modal missing SmartScreen steps`);
  assert.ok(modalHtml.includes('OK, start download'), `${label} modal missing primary download confirmation button`);

  // Missing code-signing certificate explanation must appear upfront before SmartScreen bypass steps, with no duplicate footer note
  const headIdx = modalHtml.indexOf('win-modal-head');
  const certIdx = modalHtml.indexOf('win-modal-note');
  const certCopyIdx = modalHtml.indexOf('signing certificate');
  const lastCertCopyIdx = modalHtml.lastIndexOf('signing certificate');
  const checksumIdx = modalHtml.indexOf('data-win-modal-checksums');
  const releaseIdx = modalHtml.indexOf('data-win-modal-release');
  const leadIdx = modalHtml.indexOf('win-modal-lead');
  const gridIdx = modalHtml.indexOf('win-ss-grid');
  const step1Idx = modalHtml.indexOf('Step 1');
  const moreInfoIdx = modalHtml.indexOf('More info');
  const runAnywayIdx = modalHtml.indexOf('Run anyway');

  assert.ok(headIdx !== -1 && certIdx !== -1 && certCopyIdx !== -1, `${label} modal missing upfront certificate explanation`);
  assert.ok(checksumIdx !== -1 && releaseIdx !== -1, `${label} modal missing dynamic checksums/release links`);
  assert.ok(headIdx < certIdx, `${label} modal certificate explanation should follow header`);
  assert.ok(certIdx < leadIdx && certCopyIdx < leadIdx, `${label} modal certificate explanation must precede SmartScreen lead`);
  assert.ok(certCopyIdx < gridIdx && certCopyIdx < step1Idx, `${label} modal certificate explanation must precede Step 1`);
  assert.ok(certCopyIdx < moreInfoIdx && certCopyIdx < runAnywayIdx, `${label} modal certificate explanation must precede More info / Run anyway`);
  assert.ok(lastCertCopyIdx < gridIdx, `${label} modal must not duplicate certificate explanation after SmartScreen steps`);
  assert.equal((modalHtml.match(/class="win-modal-note"/g) || []).length, 1, `${label} modal should render exactly one certificate notice`);
  assert.ok(
    (modalHtml.match(/data-win-modal-product/g) || []).length >= 2,
    `${label} modal should dynamically update product name in both certificate notice and Step 2 caption`,
  );
}
assert.ok(homeHtml.includes('id="home-download-cta"'), 'index.html missing #home-download-cta');
assert.ok(!dlHtml.includes('platform-card-note'), 'download/index.html should stay uncluttered without inline Windows card notes');
assert.ok(dlHtml.includes('node/Minnex.Node-') && dlHtml.includes('photos/Minnex.Photos-'), 'download/index.html modal script missing both Minnex Photos and Minnex Node Windows .exe entries');
const computeGuideHtml = fs.readFileSync(path.join(DIST, 'node', 'guides', 'compute-pool', 'index.html'), 'utf8');
assert.ok(computeGuideHtml.includes('href="/guides/#pairing"'), 'node/guides/compute-pool/index.html missing link to /guides/#pairing');

const guidesHtml = fs.readFileSync(path.join(DIST, 'guides', 'index.html'), 'utf8');
const guidesMd = fs.readFileSync(path.join(DIST, 'guides.md'), 'utf8');
const faqHtml = fs.readFileSync(path.join(DIST, 'faq', 'index.html'), 'utf8');
const faqMd = fs.readFileSync(path.join(DIST, 'faq.md'), 'utf8');
const photosFaqHtml = fs.readFileSync(path.join(DIST, 'photos', 'faq', 'index.html'), 'utf8');

assert.ok(guidesHtml.includes('id="pairing"'), 'guides/index.html missing #pairing anchor');
assert.ok(guidesHtml.includes('Windows Security Alert') && guidesHtml.includes('Tillat') && guidesHtml.includes('Avbryt'), 'guides/index.html missing Windows firewall mockup details');
assert.ok(guidesHtml.includes('Local Network') && guidesHtml.includes('Privacy &amp; Security'), 'guides/index.html missing macOS Local Network guidance');
assert.ok(guidesHtml.includes('ufw') && guidesHtml.includes('firewalld'), 'guides/index.html missing Linux firewall commands');
assert.ok(guidesMd.includes('Allow an app through firewall') && guidesMd.includes('Local Network') && guidesMd.includes('firewalld'), 'guides.md missing pairing & firewall mirror');
assert.ok(faqHtml.includes('href="/guides/#pairing"'), 'faq/index.html missing link to /guides/#pairing');
assert.ok(faqMd.includes('https://minnex.app/guides/#pairing'), 'faq.md missing link to /guides/#pairing');
assert.ok(photosFaqHtml.includes('href="/guides/#pairing"'), 'photos/faq/index.html missing link to /guides/#pairing');

// 11. Verify Minnex Study public pages, Beta status, Alexander hero, OG card, and Photos-first home restraint
const studyHtml = fs.readFileSync(path.join(DIST, 'study', 'index.html'), 'utf8');
const studyGuidesHubHtml = fs.readFileSync(path.join(DIST, 'study', 'guides', 'index.html'), 'utf8');
const studyGuidesHubMd = fs.readFileSync(path.join(DIST, 'study', 'guides.md'), 'utf8');
const studyAtlasGuideMd = fs.readFileSync(path.join(DIST, 'study', 'guides', 'historical-atlas.md'), 'utf8');
const studyRulersGuideMd = fs.readFileSync(path.join(DIST, 'study', 'guides', 'rulers-and-lineages.md'), 'utf8');
const studyReadingGuideMd = fs.readFileSync(path.join(DIST, 'study', 'guides', 'parallel-reading-and-journeys.md'), 'utf8');
const studyLibraryGuideMd = fs.readFileSync(path.join(DIST, 'study', 'guides', 'library-notes-and-packs.md'), 'utf8');
const studyFaqHtml = fs.readFileSync(path.join(DIST, 'study', 'faq', 'index.html'), 'utf8');
const studyFaqMd = fs.readFileSync(path.join(DIST, 'study', 'faq.md'), 'utf8');
const studyReleasesPath = path.join(ROOT, 'data', 'releases-study.json');
const hasStudyRelease = fs.existsSync(studyReleasesPath);

assert.ok(studyHtml.includes('og-study.png'), 'study/index.html missing og-study.png');
assert.ok(studyHtml.includes('Beta'), 'study/index.html missing Beta status');
assert.ok(studyHtml.includes('nav-badge-study">Beta</span>'), 'study nav badge must read Beta');
assert.ok(studyHtml.includes('hero-app-meta') && studyHtml.includes('hero-app-name'), 'study/index.html must use .hero-app/.hero-app-meta/.hero-app-name pattern');

// Verify zero legacy "private preview" / "Coming soon" Study copy across pages and llms.txt
for (const [label, content] of [
  ['study/index.html', studyHtml],
  ['study/guides/index.html', studyGuidesHubHtml],
  ['study/faq/index.html', studyFaqHtml],
  ['study/faq.md', studyFaqMd],
  ['study/guides/historical-atlas.md', studyAtlasGuideMd],
  ['index.html', homeHtml],
  ['download/index.html', dlHtml],
  ['llms.txt', llmsTxt],
]) {
  assert.ok(!/private preview|coming soon/i.test(content), `${label} must not contain "private preview" or "coming soon"`);
}

// Alexander journey MUST be the opening hero image on /study/, and Roman Empire globe MUST be in 01 with zero duplicate screenshots
const studyHeroMatch = studyHtml.match(/<section class="hero hero-study">([\s\S]*?)<\/section>/);
assert.ok(studyHeroMatch, 'study/index.html missing .hero-study section');
assert.ok(!/\b(scripture|bible)\b/i.test(studyHeroMatch[1]), 'study/index.html hero must not mention scripture or Bible');
assert.ok(
  studyHeroMatch[1].includes('/img/study/journey-alexander.webp'),
  'study/index.html hero must feature /img/study/journey-alexander.webp',
);
assert.ok(
  !studyHeroMatch[1].includes('/img/study/atlas-roman-globe.webp'),
  'study/index.html hero must not duplicate /img/study/atlas-roman-globe.webp',
);

const studyAtlasSectionMatch = studyHtml.match(/<article class="feature-stacked" id="workflow-atlas">([\s\S]*?)<\/article>/);
assert.ok(studyAtlasSectionMatch, 'study/index.html missing #workflow-atlas section');
assert.ok(
  studyAtlasSectionMatch[1].includes('/img/study/atlas-roman-globe.webp'),
  'study/index.html 01 Historical World Atlas must feature /img/study/atlas-roman-globe.webp',
);

for (const imgPath of [
  '/img/study/journey-alexander.webp',
  '/img/study/atlas-roman-globe.webp',
  '/img/study/reign-non-europe.webp',
  '/img/study/lineage-rulers.webp',
  '/img/study/reading-odyssey-light.webp',
]) {
  const count = studyHtml.split(imgPath).length - 1;
  assert.equal(count, 1, `study/index.html must reference ${imgPath} exactly once (found ${count})`);
}

assert.ok(studyHtml.includes('href="/study/guides/"') && studyHtml.includes('href="/study/faq/"'), 'study/index.html missing app-scoped guide/FAQ links');
assert.ok(studyHtml.includes('href="/download/#minnex-study"'), 'study/index.html missing link to /download/#minnex-study');

const studyMainMatch = studyHtml.match(/<main>([\s\S]*?)<\/main>/);
assert.ok(studyMainMatch, 'study/index.html missing <main> content');
for (const [label, content] of [
  ['study/index.html <main>', studyMainMatch[1]],
  ['study/guides.md', studyGuidesHubMd],
  ['study/guides/historical-atlas.md', studyAtlasGuideMd],
  ['study/guides/rulers-and-lineages.md', studyRulersGuideMd],
  ['study/guides/parallel-reading-and-journeys.md', studyReadingGuideMd],
  ['study/guides/library-notes-and-packs.md', studyLibraryGuideMd],
  ['study/faq.md', studyFaqMd],
]) {
  assert.ok(!/Parchment Light|Midnight Dark|dark espresso|theme switching|light and dark|light\/dark/i.test(content), `${label} must not talk about Study themes`);
}

// Keep Study copy factual and understated (ban salesy / boastful phrases across all Study outputs)
const STUDY_TONE_FORBIDDEN = [
  /curved globe/i,
  /without (?:an )?internet/i,
  /no internet required/i,
  /completely offline once/i,
  /100% offline/i,
  /zero internet/i,
  /effortless(?:ly)?/i,
  /seamless(?:ly)?/i,
  /in a single click/i,
  /one-click/i,
  /at a glance/i,
  /finely drawn/i,
  /first-class/i,
  /deep(?:er)? feature guides/i,
  /spring-organized/i,
  /straight (?:to|onto|back)/i,
];
const studyTextOutputs = allFiles.filter(
  (f) => f.startsWith('study/') && (f.endsWith('.html') || f.endsWith('.md')),
);
for (const rel of studyTextOutputs) {
  const text = fs.readFileSync(path.join(DIST, rel), 'utf8');
  for (const pattern of STUDY_TONE_FORBIDDEN) {
    assert.ok(!pattern.test(text), `Banned Study tone pattern ${pattern} found in dist/${rel}`);
  }
}

assert.ok(studyGuidesHubHtml.includes('Beta') && studyGuidesHubHtml.includes('href="/study/guides/historical-atlas/"') && studyGuidesHubHtml.includes('href="/study/guides/rulers-and-lineages/"') && studyGuidesHubHtml.includes('href="/study/guides/parallel-reading-and-journeys/"') && studyGuidesHubHtml.includes('href="/study/guides/library-notes-and-packs/"'), 'study/guides/index.html missing Beta pill or one or more of the 4 feature guides');
assert.ok(studyFaqHtml.includes('Beta') && studyFaqHtml.includes('href="/study/"') && studyFaqHtml.includes('href="/study/guides/"'), 'study/faq/index.html missing Beta pill or study/guide links');
assert.ok(studyAtlasGuideMd.includes('Cliopatria') && studyAtlasGuideMd.includes('Pleiades'), 'historical-atlas.md missing core atlas content');
assert.ok(studyRulersGuideMd.includes('Reign Mode') && studyRulersGuideMd.includes('Succession'), 'rulers-and-lineages.md missing core lineage content');
assert.ok(studyReadingGuideMd.includes('Ancient Greek') && studyReadingGuideMd.includes('Full route'), 'parallel-reading-and-journeys.md missing core reading/journey content');
assert.ok(studyLibraryGuideMd.includes('~/Minnex/Study') && studyLibraryGuideMd.includes('minnex-study mcp'), 'library-notes-and-packs.md missing core local notes/MCP content');
assert.ok(studyFaqMd.includes('Beta') && studyFaqMd.includes('Cliopatria'), 'study/faq.md missing core FAQ content');
assert.ok(guidesHtml.includes('id="app-study"') && guidesHtml.includes('href="/study/guides/"'), 'guides/index.html missing Study section linking /study/guides/');
assert.ok(homeHtml.includes('A lifetime of photos. Finally together.') && homeHtml.includes('Our photos were a mess'), 'index.html must remain Photos-first in hero and main body');
assert.ok(homeHtml.includes('suite-companion-card') && homeHtml.includes('href="/study/"'), 'index.html missing quiet Study companion card in #the-minnex-suite');
assert.equal((homeHtml.match(/aria-label="Upcoming Minnex app"/g) || []).length, 6, 'index.html should show exactly 6 anonymous upcoming app tiles');
assert.ok(dlHtml.includes('id="minnex-study"') && dlHtml.includes('href="/study/"'), 'download/index.html missing #minnex-study section');
if (hasStudyRelease) {
  assert.ok(dlHtml.includes('/dl/study/'), 'download/index.html missing /dl/study/ links for synced releases-study.json');
} else {
  assert.ok(!dlHtml.includes('/dl/study/'), 'download/index.html must not contain fake Study download installers before releases-study.json exists');
}

// 12. Verify quiet /sponsor/ page and footer link
const sponsorHtml = fs.readFileSync(path.join(DIST, 'sponsor', 'index.html'), 'utf8');
assert.ok(
  sponsorHtml.includes('href="https://github.com/sponsors/ZarK"'),
  'sponsor/index.html missing GitHub Sponsors link (https://github.com/sponsors/ZarK)',
);
assert.ok(
  sponsorHtml.includes('href="https://ko-fi.com/minnex"'),
  'sponsor/index.html missing Ko-fi link (https://ko-fi.com/minnex)',
);
assert.ok(
  !/\u2014|&#8212;|&mdash;/i.test(sponsorHtml),
  'sponsor/index.html must not contain em-dashes',
);
const mainNavMatch = homeHtml.match(/<nav aria-label="Main">([\s\S]*?)<\/nav>/);
assert.ok(mainNavMatch && !mainNavMatch[1].includes('/sponsor/'), 'Main header nav must not include /sponsor/');
const footerNavMatch = homeHtml.match(/<nav aria-label="Footer">([\s\S]*?)<\/nav>/);
assert.ok(
  footerNavMatch && footerNavMatch[1].includes('<a href="/sponsor/">Sponsor</a>'),
  'Footer nav must include quiet <a href="/sponsor/">Sponsor</a> link',
);

console.log(
  `PASS: site verification (${EXPECTED_CANONICAL_PATHS.length} canonical pages, ${EXPECTED_REDIRECT_PATHS.length} redirects, ${mdFiles.length} .md mirrors, ${checkedLinks} internal links, ${checkedJsonLd} JSON-LD blocks, sitemap/robots/llms/_headers/copy checks clean)`,
);
