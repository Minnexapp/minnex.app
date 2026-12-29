// Deterministic HTML and clean Markdown renderers for Minnex Guides, Hubs, and FAQs.
// Both outputs render from src/guides-data.mjs so human and agent views stay 100% identical.
import { layout, esc, brandApp } from './layout.mjs';
import {
  SITE_ORIGIN,
  jsonLdBreadcrumbs,
  jsonLdCollectionPage,
  jsonLdTechArticle,
  jsonLdFaqPage,
} from './seo.mjs';
import {
  WORKFLOW_STEPS,
  GUIDE_APPS,
  HUBS,
  GUIDES,
  FAQS,
  getGuidesForApp,
  getGuideBySlug,
} from './guides-data.mjs';
import { renderPairingSectionHtml, renderPairingSectionMd } from './pairing-guide.mjs';

const BRAND_MAP = {
  photos: 'minnex.photos',
  study: 'minnex.study',
  node: 'minnex.node',
  user: 'minnex.user',
  core: 'minnex.core',
};

// ---------------------------------------------------------------------------
// Recursive-descent inline parser (handles nested `code`, **bold**, *em*,
// [links](href), and {{app}} brand marks cleanly with zero regex collisions)
// ---------------------------------------------------------------------------

function findMatchingBracket(str, openIdx) {
  let depth = 0;
  let inCode = false;
  for (let i = openIdx; i < str.length; i += 1) {
    const ch = str[i];
    if (ch === '`') {
      inCode = !inCode;
      continue;
    }
    if (inCode) continue;
    if (ch === '[') depth += 1;
    else if (ch === ']') {
      depth -= 1;
      if (depth === 0) return i;
    }
  }
  return -1;
}

function findClosingDelimiter(str, startIdx, delim) {
  let inCode = false;
  for (let i = startIdx; i <= str.length - delim.length; i += 1) {
    if (str[i] === '`') {
      inCode = !inCode;
      continue;
    }
    if (inCode) continue;
    if (str.startsWith(delim, i)) {
      // Avoid matching `**` as single `*`
      if (delim === '*' && (str[i + 1] === '*' || str[i - 1] === '*')) continue;
      return i;
    }
  }
  return -1;
}

function parseInline(str) {
  const nodes = [];
  const text = String(str ?? '');
  let i = 0;
  let buf = '';

  const flush = () => {
    if (buf) {
      nodes.push({ type: 'text', value: buf });
      buf = '';
    }
  };

  while (i < text.length) {
    // 1. Inline code span `...`
    if (text[i] === '`') {
      const end = text.indexOf('`', i + 1);
      if (end !== -1) {
        flush();
        nodes.push({ type: 'code', value: text.slice(i + 1, end) });
        i = end + 1;
        continue;
      }
    }

    // 2. Brand mark {{photos|study|node|user|core}}
    if (text[i] === '{' && text[i + 1] === '{') {
      const m = text.slice(i).match(/^\{\{(photos|study|node|user|core)\}\}/);
      if (m) {
        flush();
        nodes.push({ type: 'brand', app: m[1] });
        i += m[0].length;
        continue;
      }
    }

    // 3. Link [label](href)
    if (text[i] === '[') {
      const closeBracket = findMatchingBracket(text, i);
      if (closeBracket !== -1 && text[closeBracket + 1] === '(') {
        const closeParen = text.indexOf(')', closeBracket + 2);
        if (closeParen !== -1) {
          flush();
          const label = text.slice(i + 1, closeBracket);
          const href = text.slice(closeBracket + 2, closeParen);
          nodes.push({ type: 'link', children: parseInline(label), href });
          i = closeParen + 1;
          continue;
        }
      }
    }

    // 4. Strong **...**
    if (text[i] === '*' && text[i + 1] === '*') {
      const end = findClosingDelimiter(text, i + 2, '**');
      if (end !== -1 && end > i + 2) {
        flush();
        nodes.push({ type: 'strong', children: parseInline(text.slice(i + 2, end)) });
        i = end + 2;
        continue;
      }
    }

    // 5. Emphasis *...* (must not open with whitespace)
    if (text[i] === '*' && text[i + 1] && text[i + 1] !== '*' && !/\s/.test(text[i + 1])) {
      const end = findClosingDelimiter(text, i + 1, '*');
      if (end !== -1 && end > i + 1 && !/\s/.test(text[end - 1])) {
        flush();
        nodes.push({ type: 'em', children: parseInline(text.slice(i + 1, end)) });
        i = end + 1;
        continue;
      }
    }

    buf += text[i];
    i += 1;
  }

  flush();
  return nodes;
}

function renderNodesHtml(nodes) {
  return nodes
    .map((n) => {
      switch (n.type) {
        case 'text':
          return esc(n.value);
        case 'code':
          return `<code>${esc(n.value)}</code>`;
        case 'brand':
          return brandApp(n.app);
        case 'strong':
          return `<strong>${renderNodesHtml(n.children)}</strong>`;
        case 'em':
          return `<em>${renderNodesHtml(n.children)}</em>`;
        case 'link': {
          const rel = /^https?:\/\//i.test(n.href) ? ' rel="noopener"' : '';
          return `<a href="${esc(n.href)}"${rel}>${renderNodesHtml(n.children)}</a>`;
        }
        default:
          return '';
      }
    })
    .join('');
}

function renderNodesMd(nodes) {
  return nodes
    .map((n) => {
      switch (n.type) {
        case 'text':
          return n.value;
        case 'code':
          return `\`${n.value}\``;
        case 'brand':
          return `\`${BRAND_MAP[n.app]}\``;
        case 'strong':
          return `**${renderNodesMd(n.children)}**`;
        case 'em':
          return `*${renderNodesMd(n.children)}*`;
        case 'link': {
          const href = n.href.startsWith('/') ? `${SITE_ORIGIN}${n.href}` : n.href;
          return `[${renderNodesMd(n.children)}](${href})`;
        }
        default:
          return '';
      }
    })
    .join('');
}

function renderNodesPlain(nodes) {
  return nodes
    .map((n) => {
      switch (n.type) {
        case 'text':
        case 'code':
          return n.value;
        case 'brand':
          return BRAND_MAP[n.app];
        case 'strong':
        case 'em':
        case 'link':
          return renderNodesPlain(n.children);
        default:
          return '';
      }
    })
    .join('');
}

export function renderInlineHtml(text) {
  return renderNodesHtml(parseInline(text));
}

export function renderInlineMd(text) {
  return renderNodesMd(parseInline(text));
}

export function renderInlinePlain(text) {
  return renderNodesPlain(parseInline(text));
}

// ---------------------------------------------------------------------------
// Block Renderers (HTML & Markdown)
// ---------------------------------------------------------------------------

function renderBlockHtml(block) {
  switch (block.type) {
    case 'p':
      return `<p>${renderInlineHtml(block.text)}</p>`;
    case 'h3':
      return `<h3>${renderInlineHtml(block.text)}</h3>`;
    case 'ul':
      return `<ul>${block.items.map((i) => `<li>${renderInlineHtml(i)}</li>`).join('')}</ul>`;
    case 'ol':
      return `<ol>${block.items.map((i) => `<li>${renderInlineHtml(i)}</li>`).join('')}</ol>`;
    case 'code': {
      const cap = block.caption ? `<figcaption class="code-caption">${esc(block.caption)}</figcaption>` : '';
      return `<figure class="code-block">${cap}<pre><code>${esc(block.code)}</code></pre></figure>`;
    }
    case 'note': {
      const toneClass = block.tone === 'tip' ? ' guide-callout-tip' : '';
      const title = block.title ? `<div class="guide-callout-title">${renderInlineHtml(block.title)}</div>` : '';
      return `<aside class="guide-callout${toneClass}">${title}<p>${renderInlineHtml(block.text)}</p></aside>`;
    }
    case 'table': {
      const head = block.headers.map((h) => `<th>${renderInlineHtml(h)}</th>`).join('');
      const rows = block.rows
        .map((row) => `<tr>${row.map((cell) => `<td>${renderInlineHtml(cell)}</td>`).join('')}</tr>`)
        .join('\n');
      return `<div class="table-wrap"><table><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table></div>`;
    }
    case 'steps':
      return `<ol class="guide-steps">${block.items
        .map(
          (item, i) =>
            `<li><span class="guide-step-num" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span><div class="guide-step-body"><strong>${renderInlineHtml(item.title)}</strong><p>${renderInlineHtml(item.text)}</p></div></li>`,
        )
        .join('')}</ol>`;
    case 'dl':
      return `<dl class="guide-dl">${block.items
        .map(
          (item) =>
            `<div class="guide-dl-row"><dt>${renderInlineHtml(item.term)}</dt><dd>${renderInlineHtml(item.detail)}</dd></div>`,
        )
        .join('')}</dl>`;
    default:
      throw new Error(`Unknown block type: ${block.type}`);
  }
}

function renderBlockMd(block) {
  switch (block.type) {
    case 'p':
      return renderInlineMd(block.text);
    case 'h3':
      return `### ${renderInlineMd(block.text)}`;
    case 'ul':
      return block.items.map((i) => `- ${renderInlineMd(i)}`).join('\n');
    case 'ol':
      return block.items.map((i, idx) => `${idx + 1}. ${renderInlineMd(i)}`).join('\n');
    case 'code': {
      const fence = `\`\`\`${block.lang || ''}\n${block.code}\n\`\`\``;
      return block.caption ? `*${block.caption}*\n\n${fence}` : fence;
    }
    case 'note': {
      const prefix = block.title ? `**${renderInlineMd(block.title)}:** ` : '';
      return `> ${prefix}${renderInlineMd(block.text)}`;
    }
    case 'table': {
      const cleanCell = (c) => renderInlineMd(c).replace(/\|/g, '\\|');
      const headerLine = `| ${block.headers.map(cleanCell).join(' | ')} |`;
      const sepLine = `| ${block.headers.map(() => '---').join(' | ')} |`;
      const rowLines = block.rows.map((r) => `| ${r.map(cleanCell).join(' | ')} |`).join('\n');
      return `${headerLine}\n${sepLine}\n${rowLines}`;
    }
    case 'steps':
      return block.items
        .map((item, i) => `${i + 1}. **${renderInlineMd(item.title)}:** ${renderInlineMd(item.text)}`)
        .join('\n');
    case 'dl':
      return block.items
        .map((item) => `- **${renderInlineMd(item.term)}:** ${renderInlineMd(item.detail)}`)
        .join('\n');
    default:
      throw new Error(`Unknown block type: ${block.type}`);
  }
}

// ---------------------------------------------------------------------------
// Shared HTML Components
// ---------------------------------------------------------------------------

function renderBreadcrumbsHtml(crumbs) {
  const items = crumbs
    .map((c, idx) => {
      const isLast = idx === crumbs.length - 1;
      const content = c.htmlLabel || esc(c.label);
      if (isLast) {
        return `<li aria-current="page"><span>${content}</span></li>`;
      }
      return `<li><a href="${esc(c.href)}">${content}</a></li>`;
    })
    .join('');
  return `<nav class="breadcrumb" aria-label="Breadcrumb"><ol>${items}</ol></nav>`;
}

function renderGuideCardHtml(guide) {
  return `<article class="guide-card">
  <div class="guide-card-kicker">${esc(guide.category)}</div>
  <h3><a href="${esc(guide.path)}">${renderInlineHtml(guide.shortTitle)}</a></h3>
  <p>${renderInlineHtml(guide.summary)}</p>
  <a class="guide-card-link" href="${esc(guide.path)}">Read guide &#8594;</a>
</article>`;
}

function renderWorkflowStripHtml() {
  const cards = WORKFLOW_STEPS.map(
    (s) => `<li class="workflow-card">
    <span class="workflow-num">${esc(s.step)}</span>
    <h3>${esc(s.title)}</h3>
    <p>${esc(s.detail)}</p>
  </li>`,
  ).join('');
  return `<section class="section section-tight" aria-label="Local-first workflow">
  <div class="section-head">
    <h2>How a local-first archive fits together</h2>
    <p>Keep your own files in durable formats on drives you control, and let local apps read them without lock-in.</p>
  </div>
  <ol class="workflow-strip">${cards}</ol>
</section>`;
}

// ---------------------------------------------------------------------------
// 1. /guides/ — Suite-Wide Minnex Guides Hub
// ---------------------------------------------------------------------------

export function pageGuidesHub() {
  const hub = HUBS.guides;
  const crumbs = [
    { label: 'Overview', href: '/' },
    { label: 'Guides', href: '/guides/' },
  ];

  const appSectionsHtml = GUIDE_APPS.map((app) => {
    const appGuides = getGuidesForApp(app.id);
    const cardsHtml = appGuides.map(renderGuideCardHtml).join('\n');
    const links = [];
    if (app.hubPath && app.hubPath !== '/guides/') {
      links.push(
        app.id === 'photos' || app.id === 'study'
          ? `<a class="text-link" href="${esc(app.hubPath)}">All ${brandApp(app.brand)} guides &#8594;</a>`
          : `<a class="text-link" href="${esc(app.hubPath)}">Explore ${brandApp(app.brand)} &#8594;</a>`,
      );
    }
    if (app.faqPath) {
      links.push(
        app.id === 'photos' || app.id === 'study'
          ? `<a class="text-link" href="${esc(app.faqPath)}">${brandApp(app.brand)} FAQ &#8594;</a>`
          : `<a class="text-link" href="${esc(app.faqPath)}">General FAQ &#8594;</a>`,
      );
    }
    const kicker = app.kicker || (app.id === 'photos' ? 'Photo & Video Library' : 'Shared Local AI Engine');
    return `<section class="section" id="app-${esc(app.id)}">
  <div class="section-head">
    <span class="kicker">${esc(kicker)}</span>
    <h2>${brandApp(app.brand)} guides</h2>
    <p>${renderInlineHtml(app.summary)}</p>
  </div>
  <div class="guide-grid${appGuides.length === 1 ? ' guide-grid-single' : ''}">
    ${cardsHtml}
  </div>
  <div class="section-links">
    ${links.join('\n    ')}
  </div>
</section>`;
  }).join('\n');

  return layout({
    title: hub.pageTitle,
    description: hub.description,
    current: '/guides/',
    canonicalPath: hub.path,
    markdownPath: hub.markdownPath,
    ogTitle: 'Minnex Guides | Local-first photo, timeline & backup workflows',
    ogDescription: hub.description,
    ogImage: hub.ogImage,
    ogImageAlt: hub.ogImageAlt,
    jsonLd: [
      jsonLdCollectionPage({ name: hub.title, description: hub.description, path: hub.path }),
      jsonLdBreadcrumbs(crumbs),
    ],
    body: `
<section class="hero hero-guide">
  ${renderBreadcrumbsHtml(crumbs)}
  <div class="pills">
    <span class="pill"><span class="pill-dot" aria-hidden="true"></span>Standalone data-ownership guides</span>
    <span class="pill"><span class="pill-dot" aria-hidden="true"></span>Read-only originals</span>
  </div>
  <h1>Local-first guides for keeping your own files.</h1>
  <p class="lede">${renderInlineHtml(hub.lede)}</p>
  <div class="section-links">
    <a class="text-link" href="/photos/guides/">${brandApp('photos')} guides &#8594;</a>
    <a class="text-link" href="/study/guides/">${brandApp('study')} guides &#8594;</a>
    <a class="text-link" href="#pairing">Pairing &amp; firewall guide &#8594;</a>
    <a class="text-link" href="/faq/">General FAQ &#8594;</a>
    <a class="text-link" href="/photos/faq/">${brandApp('photos')} FAQ &#8594;</a>
    <a class="text-link" href="/study/faq/">${brandApp('study')} FAQ &#8594;</a>
  </div>
</section>

${renderWorkflowStripHtml()}

${appSectionsHtml}

${renderPairingSectionHtml()}

<section class="section">
  <div class="guide-future-band">
    <div>
      <h2>Built for a growing local-first suite</h2>
      <p>Every guide lives under its own app path (<code>/photos/guides/…</code>, <code>/study/guides/…</code>, <code>/node/guides/…</code>) so future Minnex apps slot in cleanly alongside existing documentation without breaking links or changing workflows.</p>
    </div>
    <div class="section-links" style="margin-top:0;">
      <a class="text-link" href="/faq/">General FAQ &#8594;</a>
      <a class="text-link" href="/privacy/">Privacy &amp; Data &#8594;</a>
      <a class="text-link" href="${esc(hub.markdownPath)}">Markdown view &#8594;</a>
    </div>
  </div>
</section>
`,
  });
}

export function renderGuidesHubMd() {
  const hub = HUBS.guides;
  const lines = [
    '# Minnex Guides',
    '',
    renderInlineMd(hub.lede),
    '',
    '## Local-First Workflow',
    '',
    ...WORKFLOW_STEPS.map((s) => `${Number(s.step)}. **${s.title}:** ${s.detail}`),
    '',
  ];

  for (const app of GUIDE_APPS) {
    lines.push(`## ${app.heading}`, '', renderInlineMd(app.summary), '');
    for (const g of getGuidesForApp(app.id)) {
      lines.push(`- [${g.title}](${SITE_ORIGIN}${g.path}) ([Markdown](${SITE_ORIGIN}${g.markdownPath})): ${renderInlineMd(g.summary)}`);
    }
    lines.push('');
  }

  lines.push(
    renderPairingSectionMd(),
    '## Frequently Asked Questions',
    '',
    `- [Minnex General FAQ](${SITE_ORIGIN}/faq/) ([Markdown](${SITE_ORIGIN}/faq.md))`,
    `- [minnex.photos FAQ](${SITE_ORIGIN}/photos/faq/) ([Markdown](${SITE_ORIGIN}/photos/faq.md))`,
    `- [minnex.study FAQ](${SITE_ORIGIN}/study/faq/) ([Markdown](${SITE_ORIGIN}/study/faq.md))`,
    '',
  );

  return lines.join('\n');
}

// ---------------------------------------------------------------------------
// 2. /photos/guides/ — minnex.photos Guides Index
// ---------------------------------------------------------------------------

export function pagePhotosGuidesHub() {
  const hub = HUBS.photosGuides;
  const crumbs = [
    { label: 'Overview', href: '/' },
    { label: 'Guides', href: '/guides/' },
    { label: 'minnex.photos', htmlLabel: brandApp('photos'), href: '/photos/guides/' },
  ];
  const photosGuides = getGuidesForApp('photos');
  const computeGuide = getGuideBySlug('compute-pool');

  return layout({
    title: hub.pageTitle,
    description: hub.description,
    current: '/guides/',
    canonicalPath: hub.path,
    markdownPath: hub.markdownPath,
    ogTitle: 'minnex.photos Guides | Sync, import, share & back up locally',
    ogDescription: hub.description,
    ogImage: hub.ogImage,
    ogImageAlt: hub.ogImageAlt,
    jsonLd: [
      jsonLdCollectionPage({ name: hub.title, description: hub.description, path: hub.path }),
      jsonLdBreadcrumbs(crumbs),
    ],
    body: `
<section class="hero hero-guide">
  ${renderBreadcrumbsHtml(crumbs)}
  <div class="pills">
    <span class="pill pill-photos"><span class="pill-dot" aria-hidden="true"></span>${brandApp('photos')}</span>
    <span class="pill"><span class="pill-dot" aria-hidden="true"></span>${photosGuides.length} guides</span>
  </div>
  <h1>${brandApp('photos')} guides</h1>
  <p class="lede">${renderInlineHtml(hub.lede)}</p>
</section>

<section class="section section-tight">
  <div class="guide-grid">
    ${photosGuides.map(renderGuideCardHtml).join('\n    ')}
  </div>
</section>

<section class="section">
  <div class="section-head">
    <h2>Shared compute, formats &amp; questions</h2>
    <p>Pair another computer’s GPU for big imports, check supported file extensions, or browse common questions.</p>
  </div>
  <div class="guide-grid">
    ${computeGuide ? renderGuideCardHtml(computeGuide) : ''}
    <article class="guide-card">
      <div class="guide-card-kicker">Reference &amp; Answers</div>
      <h3><a href="/photos/faq/">${brandApp('photos')} FAQ</a></h3>
      <p>Read-only safety, using ${brandApp('photos')} alongside Immich, Nextcloud, Lightroom, or Synology Photos, offline drives, Tailscale, and hardware tips.</p>
      <a class="guide-card-link" href="/photos/faq/">Read FAQ &#8594;</a>
    </article>
  </div>
  <div class="section-links">
    <a class="text-link" href="/photos/">&#8592; Back to ${brandApp('photos')}</a>
    <a class="text-link" href="/formats/">Supported media formats &#8594;</a>
    <a class="text-link" href="/download/">Download ${brandApp('photos')} &#8594;</a>
    <a class="text-link" href="${esc(hub.markdownPath)}">Markdown view &#8594;</a>
  </div>
</section>
`,
  });
}

export function renderPhotosGuidesHubMd() {
  const hub = HUBS.photosGuides;
  const photosGuides = getGuidesForApp('photos');
  const computeGuide = getGuideBySlug('compute-pool');

  const lines = [
    '# minnex.photos Guides',
    '',
    renderInlineMd(hub.lede),
    '',
    '## Guides',
    '',
    ...photosGuides.map(
      (g) =>
        `- [${g.title}](${SITE_ORIGIN}${g.path}) ([Markdown](${SITE_ORIGIN}${g.markdownPath})): ${renderInlineMd(g.summary)}`,
    ),
    '',
    '## Related Resources',
    '',
  ];

  if (computeGuide) {
    lines.push(
      `- [${computeGuide.title}](${SITE_ORIGIN}${computeGuide.path}) ([Markdown](${SITE_ORIGIN}${computeGuide.markdownPath})): ${renderInlineMd(computeGuide.summary)}`,
    );
  }
  lines.push(
    `- [minnex.photos FAQ](${SITE_ORIGIN}/photos/faq/) ([Markdown](${SITE_ORIGIN}/photos/faq.md))`,
    `- [Supported Media Formats](${SITE_ORIGIN}/formats/)`,
    `- [Download minnex.photos](${SITE_ORIGIN}/download/)`,
    '',
  );
  return lines.join('\n');
}

// ---------------------------------------------------------------------------
// 2b. /study/guides/ — minnex.study Guides Index
// ---------------------------------------------------------------------------

export function pageStudyGuidesHub() {
  const hub = HUBS.studyGuides;
  const crumbs = [
    { label: 'Overview', href: '/' },
    { label: 'Guides', href: '/guides/' },
    { label: 'minnex.study', htmlLabel: brandApp('study'), href: '/study/guides/' },
  ];
  const studyGuides = getGuidesForApp('study');

  return layout({
    title: hub.pageTitle,
    description: hub.description,
    current: '/guides/',
    canonicalPath: hub.path,
    markdownPath: hub.markdownPath,
    ogTitle: 'minnex.study Guides | Historical atlas, rulers, lineages & reading',
    ogDescription: hub.description,
    ogImage: hub.ogImage,
    ogImageAlt: hub.ogImageAlt,
    jsonLd: [
      jsonLdCollectionPage({ name: hub.title, description: hub.description, path: hub.path }),
      jsonLdBreadcrumbs(crumbs),
    ],
    body: `
<section class="hero hero-guide">
  ${renderBreadcrumbsHtml(crumbs)}
  <div class="pills">
    <span class="pill pill-study"><span class="pill-dot" aria-hidden="true"></span>${brandApp('study')} &#183; Beta</span>
    <span class="pill"><span class="pill-dot" aria-hidden="true"></span>${studyGuides.length} guides</span>
  </div>
  <h1>${brandApp('study')} guides</h1>
  <p class="lede">${renderInlineHtml(hub.lede)}</p>
</section>

<section class="section section-tight">
  <div class="guide-grid">
    ${studyGuides.map(renderGuideCardHtml).join('\n    ')}
  </div>
</section>

<section class="section">
  <div class="section-head">
    <h2>Reference, privacy &amp; questions</h2>
    <p>Inspect atlas datasets and open licenses, read common questions about offline operation, or explore our local-first privacy guarantees.</p>
  </div>
  <div class="guide-grid">
    <article class="guide-card">
      <div class="guide-card-kicker">Reference &amp; Answers</div>
      <h3><a href="/study/faq/">${brandApp('study')} FAQ</a></h3>
      <p>Atlas data sources and pack sizes, Reign Mode and Lineage graphs, non-Latin parallel texts, plain local Markdown notes, and Beta release details.</p>
      <a class="guide-card-link" href="/study/faq/">Read FAQ &#8594;</a>
    </article>
    <article class="guide-card">
      <div class="guide-card-kicker">Local Ownership</div>
      <h3><a href="/privacy/">Privacy &amp; Local Data</a></h3>
      <p>Zero accounts, zero telemetry, local SQLite and Markdown storage contracts, and transparent open-source licensing across every Minnex app.</p>
      <a class="guide-card-link" href="/privacy/">Read Privacy &amp; Data &#8594;</a>
    </article>
  </div>
  <div class="section-links">
    <a class="text-link" href="/study/">&#8592; Back to ${brandApp('study')}</a>
    <a class="text-link" href="/guides/">All Minnex guides &#8594;</a>
    <a class="text-link" href="/photos/">Explore ${brandApp('photos')} &#8594;</a>
    <a class="text-link" href="${esc(hub.markdownPath)}">Markdown view &#8594;</a>
  </div>
</section>
`,
  });
}

export function renderStudyGuidesHubMd() {
  const hub = HUBS.studyGuides;
  const studyGuides = getGuidesForApp('study');

  const lines = [
    '# minnex.study Guides',
    '',
    renderInlineMd(hub.lede),
    '',
    '## Guides',
    '',
    ...studyGuides.map(
      (g) =>
        `- [${g.title}](${SITE_ORIGIN}${g.path}) ([Markdown](${SITE_ORIGIN}${g.markdownPath})): ${renderInlineMd(g.summary)}`,
    ),
    '',
    '## Related Resources',
    '',
    `- [minnex.study Overview](${SITE_ORIGIN}/study/)`,
    `- [minnex.study FAQ](${SITE_ORIGIN}/study/faq/) ([Markdown](${SITE_ORIGIN}/study/faq.md))`,
    `- [Privacy & Local Data](${SITE_ORIGIN}/privacy/)`,
    `- [All Minnex Guides](${SITE_ORIGIN}/guides/) ([Markdown](${SITE_ORIGIN}/guides.md))`,
    '',
  ];
  return lines.join('\n');
}

// ---------------------------------------------------------------------------
// 3. Individual Guide Pages (/photos/guides/<slug>/, /study/guides/<slug>/ & /node/guides/compute-pool/)
// ---------------------------------------------------------------------------

function buildGuideCrumbs(guide) {
  if (guide.app === 'photos') {
    return [
      { label: 'Overview', href: '/' },
      { label: 'Guides', href: '/guides/' },
      { label: 'minnex.photos', htmlLabel: brandApp('photos'), href: '/photos/guides/' },
      { label: guide.shortTitle, href: guide.path },
    ];
  }
  if (guide.app === 'study') {
    return [
      { label: 'Overview', href: '/' },
      { label: 'Guides', href: '/guides/' },
      { label: 'minnex.study', htmlLabel: brandApp('study'), href: '/study/guides/' },
      { label: guide.shortTitle, href: guide.path },
    ];
  }
  return [
    { label: 'Overview', href: '/' },
    { label: 'Guides', href: '/guides/' },
    { label: 'minnex.node', htmlLabel: brandApp('node'), href: '/node/' },
    { label: guide.shortTitle, href: guide.path },
  ];
}

export function pageGuide(guide, releases) {
  const crumbs = buildGuideCrumbs(guide);
  const tocItems = guide.sections
    .map((sec) => `<li><a href="#${esc(sec.id)}">${renderInlineHtml(sec.heading)}</a></li>`)
    .join('');

  const sectionsHtml = guide.sections
    .map(
      (sec) => `<section class="guide-section" id="${esc(sec.id)}">
  <h2>${renderInlineHtml(sec.heading)}</h2>
  ${sec.blocks.map(renderBlockHtml).join('\n  ')}
</section>`,
    )
    .join('\n\n');

  const relatedGuides = (guide.related || []).map(getGuideBySlug).filter(Boolean);
  const allGuidesHref =
    guide.app === 'photos' ? '/photos/guides/' : guide.app === 'study' ? '/study/guides/' : '/guides/';
  const allGuidesLabel =
    guide.app === 'photos'
      ? `${brandApp('photos')} guides`
      : guide.app === 'study'
        ? `${brandApp('study')} guides`
        : 'guides';
  const faqHref =
    guide.app === 'photos' ? '/photos/faq/' : guide.app === 'study' ? '/study/faq/' : '/faq/';
  const faqLabel =
    guide.app === 'photos'
      ? `${brandApp('photos')} FAQ`
      : guide.app === 'study'
        ? `${brandApp('study')} FAQ`
        : 'General FAQ';

  const relatedHtml = relatedGuides.length
    ? `<section class="section" aria-label="Related guides">
  <div class="section-head">
    <h2>Related guides</h2>
  </div>
  <div class="guide-grid guide-grid-related">
    ${relatedGuides.map(renderGuideCardHtml).join('\n    ')}
  </div>
  <div class="section-links">
    <a class="text-link" href="${allGuidesHref}">&#8592; All ${allGuidesLabel}</a>
    <a class="text-link" href="${faqHref}">${faqLabel} &#8594;</a>
    <a class="text-link" href="${esc(guide.markdownPath)}">Plain Markdown (.md) &#8594;</a>
  </div>
</section>`
    : '';

  const appPillClass =
    guide.app === 'photos' ? 'pill pill-photos' : guide.app === 'study' ? 'pill pill-study' : 'pill';

  return layout({
    title: guide.pageTitle,
    description: guide.description,
    current: '/guides/',
    canonicalPath: guide.path,
    markdownPath: guide.markdownPath,
    ogType: 'article',
    ogTitle: guide.title,
    ogDescription: guide.description,
    ogImage: guide.ogImage,
    ogImageAlt: guide.ogImageAlt,
    jsonLd: [
      jsonLdTechArticle({
        title: guide.title,
        description: guide.description,
        path: guide.path,
        dateModified: releases?.publishedAt,
        section: guide.category,
      }),
      jsonLdBreadcrumbs(crumbs),
    ],
    body: `
<article class="guide-article">
  <header class="hero hero-guide">
    ${renderBreadcrumbsHtml(crumbs)}
    <div class="pills">
      <span class="${appPillClass}"><span class="pill-dot" aria-hidden="true"></span>${brandApp(guide.app)}</span>
      <span class="pill"><span class="pill-dot" aria-hidden="true"></span>${esc(guide.category)}</span>
    </div>
    <h1>${renderInlineHtml(guide.title)}</h1>
    <p class="lede">${renderInlineHtml(guide.summary)}</p>
  </header>

  <div class="guide-layout">
    <aside class="guide-toc-wrap" aria-label="Table of contents">
      <nav class="guide-toc" aria-label="On this page">
        <div class="guide-toc-title">On this page</div>
        <ol>${tocItems}</ol>
        <div class="guide-toc-meta">
          <a href="${esc(guide.markdownPath)}">View as Markdown</a>
        </div>
      </nav>
    </aside>

    <div class="guide-body">
      ${sectionsHtml}
    </div>
  </div>
</article>

${relatedHtml}
`,
  });
}

export function renderGuideMd(guide) {
  const lines = [
    `# ${renderInlineMd(guide.title)}`,
    '',
    `> ${renderInlineMd(guide.summary)}`,
    '',
  ];

  for (const sec of guide.sections) {
    lines.push(`## ${renderInlineMd(sec.heading)}`, '');
    for (const block of sec.blocks) {
      lines.push(renderBlockMd(block), '');
    }
  }

  const relatedGuides = (guide.related || []).map(getGuideBySlug).filter(Boolean);
  if (relatedGuides.length) {
    lines.push('## Related Guides', '');
    for (const r of relatedGuides) {
      lines.push(`- [${r.title}](${SITE_ORIGIN}${r.path}) ([Markdown](${SITE_ORIGIN}${r.markdownPath}))`);
    }
    lines.push('');
  }

  return lines.join('\n');
}

// ---------------------------------------------------------------------------
// 4. FAQ Pages (/faq/ & /photos/faq/)
// ---------------------------------------------------------------------------

export function pageFaq(faq) {
  const isPhotos = faq.id === 'photos';
  const isStudy = faq.id === 'study';
  const crumbs = isPhotos
    ? [
        { label: 'Overview', href: '/' },
        { label: 'minnex.photos', htmlLabel: brandApp('photos'), href: '/photos/' },
        { label: 'FAQ', href: '/photos/faq/' },
      ]
    : isStudy
      ? [
          { label: 'Overview', href: '/' },
          { label: 'minnex.study', htmlLabel: brandApp('study'), href: '/study/' },
          { label: 'FAQ', href: '/study/faq/' },
        ]
      : [
          { label: 'Overview', href: '/' },
          { label: 'FAQ', href: '/faq/' },
        ];

  const jumpLinks =
    faq.categories.length > 1
      ? `<nav class="faq-jumps" aria-label="FAQ topics">${faq.categories
          .map((cat) => `<a class="faq-jump-pill" href="#${esc(cat.id)}">${renderInlineHtml(cat.heading)}</a>`)
          .join('')}</nav>`
      : '';

  const sectionsHtml = faq.categories
    .map((cat) => {
      const itemsHtml = cat.items
        .map(
          (item) => `<article class="faq-item">
      <h3>${renderInlineHtml(item.question)}</h3>
      <div class="faq-answer">
        ${item.paragraphs.map((p) => `<p>${renderInlineHtml(p)}</p>`).join('\n        ')}
      </div>
    </article>`,
        )
        .join('\n    ');

      return `<section class="section section-tight faq-group" id="${esc(cat.id)}">
  <div class="section-head">
    <h2>${renderInlineHtml(cat.heading)}</h2>
  </div>
  <div class="faq-list">
    ${itemsHtml}
  </div>
</section>`;
    })
    .join('\n\n');

  // Strict 1:1 visible Question/Answer text for Schema.org FAQPage JSON-LD
  const flatQa = faq.categories.flatMap((cat) =>
    cat.items.map((item) => ({
      question: renderInlinePlain(item.question),
      answerPlain: item.paragraphs.map(renderInlinePlain).join(' '),
    })),
  );

  const pillClass = isPhotos ? 'pill pill-photos' : isStudy ? 'pill pill-study' : 'pill';
  const pillLabel = isPhotos ? brandApp('photos') : isStudy ? `${brandApp('study')} &#183; Beta` : 'Minnex Suite';
  const headingHtml = isPhotos
    ? `${brandApp('photos')} FAQ`
    : isStudy
      ? `${brandApp('study')} FAQ`
      : esc(faq.title);
  const footerBand = isStudy
    ? `<section class="section">
  <div class="guide-future-band">
    <div>
      <h2>Want deeper feature guides for ${brandApp('study')}?</h2>
      <p>Browse all four guides covering the 12,000-year historical atlas, Reign Mode and royal lineages, parallel reading across scripts with literary journeys, and verified packs with plain local notes.</p>
    </div>
    <div class="section-links" style="margin-top:0;">
      <a class="text-link" href="/study/guides/">${brandApp('study')} guides &#8594;</a>
      <a class="text-link" href="/study/">Explore ${brandApp('study')} &#8594;</a>
      <a class="text-link" href="/faq/">General Minnex FAQ &#8594;</a>
      <a class="text-link" href="${esc(faq.markdownPath)}">Plain Markdown (.md) &#8594;</a>
    </div>
  </div>
</section>`
    : `<section class="section">
  <div class="guide-future-band">
    <div>
      <h2>Looking for step-by-step setup guides?</h2>
      <p>Browse standalone guides for syncing phones, exporting Apple Photos, archiving GPS routes and workouts, sharing over Tailscale, and running headless Linux servers.</p>
    </div>
    <div class="section-links" style="margin-top:0;">
      <a class="text-link" href="${isPhotos ? '/photos/guides/' : '/guides/'}">Browse guides &#8594;</a>
      <a class="text-link" href="${isPhotos ? '/faq/' : '/photos/faq/'}">${isPhotos ? 'General Minnex FAQ' : `${brandApp('photos')} FAQ`} &#8594;</a>
      <a class="text-link" href="${esc(faq.markdownPath)}">Plain Markdown (.md) &#8594;</a>
    </div>
  </div>
</section>`;

  return layout({
    title: faq.pageTitle,
    description: faq.description,
    current: isPhotos ? '/photos/' : isStudy ? '/study/' : '/guides/',
    canonicalPath: faq.path,
    markdownPath: faq.markdownPath,
    ogTitle: faq.pageTitle,
    ogDescription: faq.description,
    ogImage: faq.ogImage,
    ogImageAlt: faq.ogImageAlt,
    jsonLd: [
      jsonLdFaqPage({
        title: faq.title,
        description: faq.description,
        path: faq.path,
        items: flatQa,
      }),
      jsonLdBreadcrumbs(crumbs),
    ],
    body: `
<section class="hero hero-guide">
  ${renderBreadcrumbsHtml(crumbs)}
  <div class="pills">
    <span class="${pillClass}"><span class="pill-dot" aria-hidden="true"></span>${pillLabel}</span>
    <span class="pill"><span class="pill-dot" aria-hidden="true"></span>${flatQa.length} answers</span>
  </div>
  <h1>${headingHtml}</h1>
  <p class="lede">${renderInlineHtml(faq.lede)}</p>
  ${jumpLinks}
</section>

${sectionsHtml}

${footerBand}
`,
  });
}

export function renderFaqMd(faq) {
  const lines = [`# ${faq.title}`, '', renderInlineMd(faq.lede), ''];

  for (const cat of faq.categories) {
    lines.push(`## ${renderInlineMd(cat.heading)}`, '');
    for (const item of cat.items) {
      lines.push(`### ${renderInlineMd(item.question)}`, '');
      for (const p of item.paragraphs) {
        lines.push(renderInlineMd(p), '');
      }
    }
  }

  return lines.join('\n');
}

export { HUBS, GUIDES, FAQS, GUIDE_APPS, getGuidesForApp };
