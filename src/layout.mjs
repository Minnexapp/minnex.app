// Shared page layout and redirect generator for Minnex (minnex.app).
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { minnexMarkInline } from './icons.mjs';
import { SITE_ORIGIN, normalizePath } from './seo.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SITE_CSS_PATH = path.resolve(HERE, '..', 'public', 'site.css');
const OG_DIR = path.resolve(HERE, '..', 'public', 'img', 'og');

function siteCssHref() {
  try {
    const hash = crypto
      .createHash('sha256')
      .update(fs.readFileSync(SITE_CSS_PATH))
      .digest('hex')
      .slice(0, 10);
    return `/site.css?v=${hash}`;
  } catch {
    return '/site.css';
  }
}

function ogImageHref(ogImage) {
  if (ogImage.startsWith('http')) return ogImage;
  const file = ogImage.replace(/^\/+/, '');
  try {
    const hash = crypto
      .createHash('sha256')
      .update(fs.readFileSync(path.join(OG_DIR, file)))
      .digest('hex')
      .slice(0, 10);
    return `${SITE_ORIGIN}/img/og/${file}?v=${hash}`;
  } catch {
    return `${SITE_ORIGIN}/img/og/${file}`;
  }
}

export const esc = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

export function brandApp(app) {
  const key = String(app).toLowerCase();
  return `<span class="brand-app">minnex<span class="brand-app-dot brand-app-dot-${key}">.</span>${key}</span>`;
}

const NAV_ITEMS = [
  { href: '/', label: 'Overview' },
  { href: '/photos/', label: 'Photos', badge: 'Beta' },
  { href: '/study/', label: 'Study', badge: 'Beta', badgeTone: 'study' },
  { href: '/node/', label: 'Node & AI' },
  { href: '/guides/', label: 'Guides' },
  { href: '/privacy/', label: 'Privacy & Data' },
  { href: '/download/', label: 'Download' },
];

function serializeJsonLd(jsonLd) {
  if (!jsonLd) return '';
  const blocks = Array.isArray(jsonLd) ? jsonLd.filter(Boolean) : [jsonLd];
  return blocks
    .map(
      (obj) =>
        `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`,
    )
    .join('\n');
}

export function layout({
  title,
  description,
  current = '/',
  canonicalPath,
  markdownPath = '',
  ogType = 'website',
  ogTitle,
  ogDescription,
  ogImage = 'og-home.png',
  ogImageAlt = 'Minnex card reading A lifetime of photos. Finally together. Beside framed family prints, laughing friends, and Scottish Highland photographs on warm parchment.',
  jsonLd = null,
  body,
  extraScripts = '',
}) {
  const navHtml = NAV_ITEMS.map((item) => {
    const cur = current === item.href ? ' aria-current="page"' : '';
    const badgeCls = item.badgeTone ? `nav-badge nav-badge-${item.badgeTone}` : 'nav-badge';
    const badge = item.badge ? `<span class="${badgeCls}">${item.badge}</span>` : '';
    return `<a href="${item.href}"${cur}><span>${item.label}</span>${badge}</a>`;
  }).join('');

  const pagePath = normalizePath(canonicalPath ?? current);
  const canonicalUrl = `${SITE_ORIGIN}${pagePath}`;
  const socialTitle = ogTitle || title;
  const socialDesc = ogDescription || description;
  const socialImageUrl = ogImageHref(ogImage);
  const markdownAlternateTag = markdownPath
    ? `\n<link rel="alternate" type="text/markdown" href="${esc(`${SITE_ORIGIN}${markdownPath}`)}">`
    : '';
  const jsonLdHtml = serializeJsonLd(jsonLd);
  const jsonLdBlock = jsonLdHtml ? `\n${jsonLdHtml}` : '';

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(canonicalUrl)}">
<link rel="sitemap" type="application/xml" href="${SITE_ORIGIN}/sitemap.xml">${markdownAlternateTag}
<link rel="icon" type="image/svg+xml" href="/img/brand/favicon.svg">
<link rel="icon" type="image/png" sizes="32x32" href="/img/brand/favicon-32.png">
<link rel="apple-touch-icon" sizes="180x180" href="/img/brand/apple-touch-icon.png">
<meta name="theme-color" content="#f2ebdb" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#15120f" media="(prefers-color-scheme: dark)">
<meta property="og:type" content="${esc(ogType)}">
<meta property="og:site_name" content="Minnex">
<meta property="og:url" content="${esc(canonicalUrl)}">
<meta property="og:title" content="${esc(socialTitle)}">
<meta property="og:description" content="${esc(socialDesc)}">
<meta property="og:image" content="${esc(socialImageUrl)}">
<meta property="og:image:type" content="image/png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(ogImageAlt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(socialTitle)}">
<meta name="twitter:description" content="${esc(socialDesc)}">
<meta name="twitter:image" content="${esc(socialImageUrl)}">
<meta name="twitter:image:alt" content="${esc(ogImageAlt)}">
<link rel="stylesheet" href="${siteCssHref()}">${jsonLdBlock}
<script>
(function(){try{var t=localStorage.getItem('minnex-theme');if(t==='light'||t==='dark'){document.documentElement.setAttribute('data-theme',t);}}catch(e){}})();
</script>
</head>
<body>
<div class="top-wrap">
  <header class="top">
    <a class="brand" href="/">
      ${minnexMarkInline(26)}
      <span class="brand-word">minnex<span class="brand-dot" aria-hidden="true"></span></span>
    </a>
    <div class="top-controls">
      <button type="button" class="theme-btn" id="theme-toggle" aria-label="Toggle light and dark theme">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="4.5"/>
          <path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/>
        </svg>
        <span id="theme-label">Theme</span>
      </button>
      <button type="button" class="nav-toggle" id="nav-toggle" aria-expanded="false" aria-controls="site-nav" aria-label="Toggle navigation menu">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
        <span>Menu</span>
      </button>
    </div>
    <div class="top-right" id="site-nav">
      <nav aria-label="Main">${navHtml}</nav>
    </div>
  </header>
</div>
<main>
${body}
</main>
<footer class="foot">
  <div class="foot-inner">
    <div class="foot-brand">
      <a class="brand" href="/">
        ${minnexMarkInline(22)}
        <span class="brand-word">minnex<span class="brand-dot" aria-hidden="true"></span></span>
      </a>
      <p class="foot-note">Minnex is local-first software built in Norway. Zero accounts, zero cloud, zero tracking.</p>
    </div>
    <nav aria-label="Footer">
      <a href="/">Overview</a>
      <a href="/photos/">${brandApp('photos')}</a>
      <a href="/study/">${brandApp('study')}</a>
      <a href="/node/">${brandApp('node')}</a>
      <a href="/guides/">Guides</a>
      <a href="/faq/">FAQ</a>
      <a href="/formats/">Formats</a>
      <a href="/privacy/">Privacy &amp; Data</a>
      <a href="/download/">Download</a>
      <a href="/notices/">Open-Source Notices</a>
      <a href="/sponsor/">Sponsor</a>
      <a href="https://github.com/ZarK/minnex.photos" rel="noopener">GitHub</a>
    </nav>
  </div>
</footer>
<script>
(function(){
  var btn=document.getElementById('theme-toggle');
  var lbl=document.getElementById('theme-label');
  if(!btn||!lbl)return;
  var mq=window.matchMedia('(prefers-color-scheme: dark)');
  function currentMode(){
    var attr=document.documentElement.getAttribute('data-theme');
    if(attr==='light'||attr==='dark')return attr;
    return mq.matches?'dark':'light';
  }
  function render(){
    var m=currentMode();
    lbl.textContent=m==='dark'?'Light':'Dark';
    btn.setAttribute('aria-pressed',m==='dark'?'true':'false');
  }
  btn.addEventListener('click',function(){
    var next=currentMode()==='dark'?'light':'dark';
    document.documentElement.setAttribute('data-theme',next);
    try{localStorage.setItem('minnex-theme',next);}catch(e){}
    render();
  });
  if(mq.addEventListener){mq.addEventListener('change',render);}
  render();
  var navBtn=document.getElementById('nav-toggle');
  var navWrap=document.getElementById('site-nav');
  if(navBtn&&navWrap){
    function setNavOpen(open){
      navWrap.classList.toggle('is-open',open);
      navBtn.setAttribute('aria-expanded',open?'true':'false');
    }
    navBtn.addEventListener('click',function(){
      setNavOpen(!navWrap.classList.contains('is-open'));
    });
    document.addEventListener('keydown',function(ev){
      if(ev.key==='Escape'&&navWrap.classList.contains('is-open')){
        setNavOpen(false);
        navBtn.focus();
      }
    });
    navWrap.addEventListener('click',function(ev){
      if(ev.target&&ev.target.closest('a'))setNavOpen(false);
    });
  }
})();
</script>
${extraScripts}
</body>
</html>
`;
}

export function redirectPage(targetPath, title) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${esc(title)} | Minnex</title>
<meta name="robots" content="noindex, follow">
<meta http-equiv="refresh" content="0; url=${esc(targetPath)}">
<link rel="canonical" href="${esc(`${SITE_ORIGIN}${normalizePath(targetPath)}`)}">
<link rel="stylesheet" href="${siteCssHref()}">
</head>
<body>
<main class="hero">
  <h1>Moved</h1>
  <p class="lede">This page moved to <a href="${esc(targetPath)}">${esc(targetPath)}</a>.</p>
</main>
</body>
</html>
`;
}
