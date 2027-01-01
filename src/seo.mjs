// Dynamic SEO, Schema.org JSON-LD, sitemap, robots, llms.txt, and Cloudflare Pages _headers helpers.
// Strictly mirrors visible page facts with zero hidden instructions or prompt injection.

export const SITE_ORIGIN = 'https://minnex.app';

export function normalizePath(p = '/') {
  if (!p || p === '/') return '/';
  const s = p.startsWith('/') ? p : `/${p}`;
  return s.endsWith('/') ? s : `${s}/`;
}

export function absoluteUrl(p = '/') {
  if (/^https?:\/\//i.test(p)) return p;
  if (p.endsWith('.md') || p.endsWith('.txt') || p.endsWith('.xml') || p.endsWith('.json')) {
    return `${SITE_ORIGIN}${p.startsWith('/') ? p : `/${p}`}`;
  }
  return `${SITE_ORIGIN}${normalizePath(p)}`;
}

function xmlEsc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function isoDate(isoOrDate) {
  if (isoOrDate) {
    const d = new Date(isoOrDate);
    if (!Number.isNaN(d.getTime())) return d.toISOString().slice(0, 10);
  }
  return new Date().toISOString().slice(0, 10);
}

// ---------------------------------------------------------------------------
// Schema.org JSON-LD Builders (strictly derived from visible page content)
// ---------------------------------------------------------------------------

export function jsonLdOrganization() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Minnex',
    url: `${SITE_ORIGIN}/`,
    logo: `${SITE_ORIGIN}/img/brand/apple-touch-icon.png`,
    sameAs: [
      'https://github.com/ZarK/minnex.photos',
      'https://github.com/ZarK/minnex.node',
      'https://github.com/ZarK/minnex.core',
    ],
  };
}

export function jsonLdWebSite() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Minnex',
    url: `${SITE_ORIGIN}/`,
    description:
      'Local-first personal software on your own computers. Zero cloud, zero accounts, zero tracking.',
  };
}

export function jsonLdSoftwareApp(releases, pagePath) {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Minnex Photos',
    alternateName: 'minnex.photos',
    applicationCategory: 'MultimediaApplication',
    operatingSystem: 'macOS, Windows, Linux',
    softwareVersion: releases.version,
    url: absoluteUrl(pagePath),
    downloadUrl: releases.releaseUrl,
    license: 'https://www.gnu.org/licenses/agpl-3.0.html',
    isAccessibleForFree: true,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    publisher: {
      '@type': 'Organization',
      name: 'Minnex',
      url: `${SITE_ORIGIN}/`,
    },
    description:
      'Local-first photo and video library software that reads folders strictly read-only with offline maps, local AI, people, trips, and deduplication.',
  };
}

export function jsonLdNodeSoftwareApp(nodeReleases, pagePath) {
  if (!nodeReleases) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Minnex Node',
    alternateName: 'minnex.node',
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'macOS, Windows, Linux',
    softwareVersion: nodeReleases.version,
    url: absoluteUrl(pagePath),
    downloadUrl: nodeReleases.releaseUrl,
    license: 'https://www.gnu.org/licenses/agpl-3.0.html',
    isAccessibleForFree: true,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    publisher: {
      '@type': 'Organization',
      name: 'Minnex',
      url: `${SITE_ORIGIN}/`,
    },
    description:
      'Standalone local AI and compute service for macOS, Windows, and Linux that runs on-device visual search, face recognition, OCR, and offline maps and optionally accelerates other Minnex computers over encrypted LAN or Tailscale.',
  };
}

export function jsonLdStudySoftwareApp(studyReleases, pagePath) {
  const rel = typeof studyReleases === 'string' ? null : studyReleases;
  const resolvedPath = typeof studyReleases === 'string' ? studyReleases : pagePath;
  const obj = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Minnex Study',
    alternateName: 'minnex.study',
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'macOS, Windows, Linux',
    url: absoluteUrl(resolvedPath),
    license: 'https://www.gnu.org/licenses/agpl-3.0.html',
    isAccessibleForFree: true,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    publisher: {
      '@type': 'Organization',
      name: 'Minnex',
      url: `${SITE_ORIGIN}/`,
    },
    description:
      'Desktop application combining a 12,000-year historical world atlas, ruler reigns, royal lineage graphs, parallel reading across scripts, mapped journeys from 254 public-domain works, and local Markdown notes.',
  };
  if (rel?.version) obj.softwareVersion = rel.version;
  if (rel?.releaseUrl) obj.downloadUrl = rel.releaseUrl;
  return obj;
}

export function jsonLdBreadcrumbs(crumbs) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: c.label,
      item: absoluteUrl(c.href),
    })),
  };
}

export function jsonLdCollectionPage({ name, description, path }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name,
    description,
    url: absoluteUrl(path),
    isPartOf: {
      '@type': 'WebSite',
      name: 'Minnex',
      url: `${SITE_ORIGIN}/`,
    },
  };
}

export function jsonLdTechArticle({ title, description, path, dateModified, section }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: title,
    description,
    url: absoluteUrl(path),
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': absoluteUrl(path),
    },
    articleSection: section || 'Guides',
    dateModified: isoDate(dateModified),
    author: {
      '@type': 'Organization',
      name: 'Minnex',
      url: `${SITE_ORIGIN}/`,
    },
    publisher: {
      '@type': 'Organization',
      name: 'Minnex',
      url: `${SITE_ORIGIN}/`,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_ORIGIN}/img/brand/apple-touch-icon.png`,
      },
    },
  };
}

export function jsonLdFaqPage({ title, description, path, items }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    name: title,
    description,
    url: absoluteUrl(path),
    mainEntity: items.map((qa) => ({
      '@type': 'Question',
      name: qa.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: qa.answerPlain,
      },
    })),
  };
}

// ---------------------------------------------------------------------------
// /sitemap.xml (XML Sitemap Protocol 0.9)
// ---------------------------------------------------------------------------

export function buildSitemapXml(routes) {
  const urls = routes
    .map(
      (r) => `  <url>
    <loc>${xmlEsc(absoluteUrl(r.path))}</loc>
    <lastmod>${xmlEsc(isoDate(r.lastmod))}</lastmod>
    <changefreq>${xmlEsc(r.changefreq || 'monthly')}</changefreq>
    <priority>${xmlEsc(String(r.priority ?? '0.7'))}</priority>
  </url>`,
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}

// ---------------------------------------------------------------------------
// /robots.txt
// ---------------------------------------------------------------------------

export function buildRobotsTxt() {
  return `# Crawl policy for minnex.app
User-agent: *
Allow: /

Sitemap: ${SITE_ORIGIN}/sitemap.xml
`;
}

// ---------------------------------------------------------------------------
// /_headers (Cloudflare Pages HTTP headers)
// ---------------------------------------------------------------------------

export function buildCloudflareHeaders({ canonicalRoutes, redirectPaths, markdownPaths }) {
  const blocks = [];

  blocks.push(`# Global security and discovery headers
/*
  Link: </llms.txt>; rel="describedby"; type="text/markdown"
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin`);

  blocks.push(`# Explicit MIME types for machine-readable docs and sitemap
/llms.txt
  Content-Type: text/markdown; charset=utf-8

/llms-full.txt
  Content-Type: text/markdown; charset=utf-8

/sitemap.xml
  Content-Type: application/xml; charset=utf-8`);

  const mdBlocks = markdownPaths.map(
    (mdPath) => `${mdPath}
  Content-Type: text/markdown; charset=utf-8`,
  );
  if (mdBlocks.length) {
    blocks.push(`# Clean Markdown mirrors for guides, hubs, and FAQs\n${mdBlocks.join('\n\n')}`);
  }

  const pageBlocks = canonicalRoutes
    .filter((r) => r.markdownPath)
    .map((r) => `${normalizePath(r.path)}\n  Link: <${r.markdownPath}>; rel="alternate"; type="text/markdown"`);
  if (pageBlocks.length) {
    blocks.push(`# Per-page Markdown alternates for canonical HTML pages\n${pageBlocks.join('\n\n')}`);
  }

  const redirectBlocks = redirectPaths.map(
    (p) => `${normalizePath(p)}*
  X-Robots-Tag: noindex, follow`,
  );
  if (redirectBlocks.length) {
    blocks.push(`# Redirect aliases excluded from search indexing\n${redirectBlocks.join('\n\n')}`);
  }

  blocks.push(`# Short-TTL revalidation for signed update trust metadata (defense-in-depth alongside Pages Function)
/updates/*
  Cache-Control: public, max-age=60, must-revalidate
  X-Content-Type-Options: nosniff
  X-Robots-Tag: noindex, nofollow`);

  blocks.push(`# Keep Cloudflare Pages preview subdomain out of search indexes
https://minnex-app.pages.dev/*
  X-Robots-Tag: noindex, nofollow`);

  return `${blocks.join('\n\n')}\n`;
}

// ---------------------------------------------------------------------------
// /llms.txt & /llms-full.txt (llmstxt.org compliant)
// ---------------------------------------------------------------------------

export function buildLlmsTxt({ releases, nodeReleases, studyReleases = null, formats, hubs, guidesByApp, faqs }) {
  const nodeTag = nodeReleases?.tag ? ` (${nodeReleases.tag})` : '';
  const studyTag = studyReleases?.tag ? ` (Beta ${studyReleases.tag})` : ' (Beta)';
  const studyDl = studyReleases?.tag ? `, minnex.study (${studyReleases.tag}),` : '';
  const lines = [
    '# Minnex',
    '',
    '> Minnex is local-first personal software built in Norway. Your files stay in ordinary folders on your own drives, read-only, with zero cloud accounts, zero telemetry, and open SQLite and JSON schemas. The first app in the suite is `minnex.photos`, paired with `minnex.node` for local AI and offline vector maps.',
    '',
    '## Core Pages',
    `- [Overview](${SITE_ORIGIN}/): Minnex suite overview and local-first architecture`,
    `- [minnex.photos](${SITE_ORIGIN}/photos/): Local photo and video library (${releases.tag})`,
    `- [minnex.study](${SITE_ORIGIN}/study/): Historical world atlas (10,000 BCE to today), rulers and royal lineages, parallel reading across scripts, mapped journeys from 254 public-domain works, and local Markdown notes${studyTag}`,
    `- [minnex.node & Local AI](${SITE_ORIGIN}/node/): On-device AI packs, offline Protomaps/Nordic trail maps, and standalone LAN compute service${nodeTag}`,
    `- [Privacy & Local Data](${SITE_ORIGIN}/privacy/): Read-only originals, zero telemetry, local storage layout, uninstall instructions, and licensing`,
    `- [Download](${SITE_ORIGIN}/download/): Installers for minnex.photos (${releases.tag})${studyDl} and standalone minnex.node${nodeTag} on macOS, Windows, and Linux`,
    `- [Supported Media Formats](${SITE_ORIGIN}/formats/): ${formats.totalCount} photo, camera RAW (1,200+ models), video, editor, vector, and sidecar extensions`,
    `- [Open JSON Schemas](${SITE_ORIGIN}/schemas/): Published JSON schemas for Minnex SQLite catalogs and profiles`,
    `- [Open-Source Notices](${SITE_ORIGIN}/notices/): Software, AI weight, offline map, and font licenses`,
    '',
    '## Guides & FAQ Hubs (Clean Markdown Mirrors)',
  ];

  for (const hub of hubs) {
    lines.push(`- [${hub.title}](${SITE_ORIGIN}${hub.markdownPath}): ${hub.description}`);
  }
  for (const faq of faqs) {
    lines.push(`- [${faq.title}](${SITE_ORIGIN}${faq.markdownPath}): ${faq.description}`);
  }

  for (const group of guidesByApp) {
    lines.push('', `## ${group.heading}`);
    for (const g of group.guides) {
      lines.push(`- [${g.title}](${SITE_ORIGIN}${g.markdownPath}): ${g.description}`);
    }
  }

  lines.push(
    '',
    '## Complete Handbook',
    `- [Full Markdown Handbook](${SITE_ORIGIN}/llms-full.txt): All Minnex guides, hubs, and FAQs concatenated in one clean Markdown document`,
    `- [XML Sitemap](${SITE_ORIGIN}/sitemap.xml): Complete list of canonical HTML pages on minnex.app`,
    '',
  );

  return lines.join('\n');
}

export function buildLlmsFullTxt({ releases, nodeReleases, studyReleases = null, formats, markdownDocs }) {
  const nodeLine = nodeReleases?.tag
    ? `Standalone compute service: minnex.node ${nodeReleases.tag} (macOS, Windows, Linux x64 & arm64)`
    : null;
  const studyLine = studyReleases?.tag
    ? `Minnex Study release: minnex.study ${studyReleases.tag} (macOS, Windows, Linux desktop)`
    : null;
  const header = [
    '# Minnex Documentation, Guides & FAQ',
    '',
    `Source: ${SITE_ORIGIN}/`,
    `Current release: minnex.photos ${releases.tag} (macOS, Windows, Linux desktop, Linux headless server)`,
    ...(studyLine ? [studyLine] : []),
    ...(nodeLine ? [nodeLine] : []),
    `Supported media extensions: ${formats.totalCount} (plus 1,200+ camera RAW models)`,
    'License: AGPL-3.0-or-later (`minnex.photos`, `minnex.node`, `minnex.user`); MIT (`minnex.core` & client libraries); CC-BY-NC-4.0 (optional first-party Face Age v2 weights).',
    'Privacy: Zero cloud accounts, zero telemetry, original files stay strictly read-only on your own hardware.',
    '',
  ].join('\n');

  const body = markdownDocs
    .map((doc) => `---\n\n<!-- Source: ${SITE_ORIGIN}${doc.htmlPath} -->\n\n${doc.markdown.trim()}`)
    .join('\n\n');

  return `${header}\n${body}\n`;
}
