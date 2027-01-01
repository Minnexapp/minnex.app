#!/usr/bin/env node
// Generates 1200x630 Open Graph / social share PNG cards and PNG favicon/touch icon
// assets for minnex.app using headless Chromium and the site's own self-hosted
// Literata + Inter woff2 fonts and canonical SVG marks.
//
// Usage:
//   node scripts/generate-og-cards.mjs
//
// Zero runtime dependencies in package.json: resolves Playwright from local/global
// node_modules or the local npx cache.
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { minnexMarkInline, minnexPhotosTile, minnexStudyTile } from '../src/icons.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const PUBLIC_DIR = path.join(ROOT, 'public');
const OG_OUT_DIR = path.join(PUBLIC_DIR, 'img', 'og');
const BRAND_OUT_DIR = path.join(PUBLIC_DIR, 'img', 'brand');
const RELEASES_PATH = path.join(ROOT, 'data', 'releases.json');
const FORMATS_PATH = path.join(ROOT, 'data', 'formats.json');

const releases = JSON.parse(fs.readFileSync(RELEASES_PATH, 'utf8'));
const formats = fs.existsSync(FORMATS_PATH)
  ? JSON.parse(fs.readFileSync(FORMATS_PATH, 'utf8'))
  : { totalCount: 168 };

const CHANNEL_LABEL = releases.prerelease || releases.channel === 'beta' ? 'Beta' : 'Release';
const FORMAT_COUNT = formats.totalCount || 168;

const MIME_TYPES = {
  '.woff2': 'font/woff2',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.css': 'text/css; charset=utf-8',
};

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function loadPlaywright() {
  for (const mod of ['playwright', 'playwright-core']) {
    try {
      return await import(mod);
    } catch {
      // try next
    }
  }
  const npxDir = path.join(os.homedir(), '.npm', '_npx');
  if (fs.existsSync(npxDir)) {
    const candidates = fs
      .readdirSync(npxDir, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => path.join(npxDir, d.name, 'node_modules', 'playwright'))
      .filter((p) => fs.existsSync(path.join(p, 'package.json')))
      .sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs);

    const req = createRequire(import.meta.url);
    for (const candidate of candidates) {
      try {
        return await import(pathToFileURL(path.join(candidate, 'index.mjs')).href);
      } catch {
        try {
          return req(candidate);
        } catch {
          // continue
        }
      }
    }
  }
  throw new Error(
    'Playwright not found. Install it or run via npx (e.g. npx -y playwright --version) to populate the cache.',
  );
}

// Shared editorial brand wordmarks (exact live site.css proportions & pigment dots)
function lockupMinnex(size = 42) {
  return `<div class="lockup">
    ${minnexMarkInline(size)}
    <span class="wordmark">minnex<span class="dot dot-terracotta"></span></span>
  </div>`;
}

function lockupMinnexApp(app, { tileHtml = '', markSize = 40, badge = '' } = {}) {
  const key = app.toLowerCase();
  const dotClass =
    key === 'photos'
      ? 'dot-photos'
      : key === 'user'
        ? 'dot-user'
        : 'dot-terracotta';
  const leftMark = tileHtml || minnexMarkInline(markSize);
  const badgeCls = key === 'study' ? 'beta-pill beta-pill-study' : 'beta-pill';
  const pillDotCls = key === 'study' ? 'pill-dot pill-dot-terracotta' : 'pill-dot pill-dot-photos';
  const badgeHtml = badge
    ? `<span class="${badgeCls}"><span class="${pillDotCls}"></span>${esc(badge)}</span>`
    : '';
  return `<div class="lockup">
    ${leftMark}
    <div class="lockup-meta">
      <span class="wordmark">minnex<span class="dot-inline ${dotClass}"></span>${esc(key)}</span>
      ${badgeHtml}
    </div>
  </div>`;
}

function brandInlineWord(app) {
  const key = app.toLowerCase();
  const dotClass =
    key === 'photos' ? 'dot-photos' : key === 'user' ? 'dot-user' : 'dot-terracotta';
  return `<span class="word-inline">minnex<span class="dot-inline ${dotClass}"></span>${esc(key)}</span>`;
}

// Minimal crisp monochrome vector icons (matching src/pages.mjs)
const ICON_LAPTOP = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M2 20h20"/></svg>`;
const ICON_SERVER = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="7" rx="2"/><rect x="4" y="14" width="16" height="7" rx="2"/><circle cx="8" cy="6.5" r="0.9" fill="currentColor"/><circle cx="8" cy="17.5" r="0.9" fill="currentColor"/></svg>`;
const ICON_APPLE = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="13" rx="2.2"/><path d="M8 21h8M12 17v4"/></svg>`;
const ICON_WINDOWS = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="3.5" width="7" height="7" rx="1"/><rect x="13.5" y="3.5" width="7" height="7" rx="1"/><rect x="3.5" y="13.5" width="7" height="7" rx="1"/><rect x="13.5" y="13.5" width="7" height="7" rx="1"/></svg>`;
const ICON_LINUX = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M7.5 10l3 2.5-3 2.5M12.5 15h4"/></svg>`;

// Shared base CSS matching public/site.css tokens pixel-for-pixel
const SHARED_CSS = `
@font-face {
  font-family: 'Literata';
  font-style: normal;
  font-weight: 200 900;
  src: url(/fonts/literata-latin-opsz-normal.woff2) format('woff2-variations');
}
@font-face {
  font-family: 'Literata';
  font-style: italic;
  font-weight: 200 900;
  src: url(/fonts/literata-latin-opsz-italic.woff2) format('woff2-variations');
}
@font-face {
  font-family: 'Inter';
  font-style: normal;
  font-weight: 100 900;
  src: url(/fonts/inter-latin-wght-normal.woff2) format('woff2-variations');
}

:root {
  --canvas: #f2ebdb;
  --surface: #eae2d0;
  --card: #fbf8ef;
  --tile-bg: #f7f2e4;
  --tile-stroke: rgba(42, 33, 24, 0.14);
  --ink: #2a2118;
  --text: #463a2c;
  --muted: #6b5e4c;
  --line: rgba(42, 33, 24, 0.12);
  --line-strong: rgba(42, 33, 24, 0.22);
  --accent: #95421d;
  --accent-soft: rgba(149, 66, 29, 0.11);
  --photos: #a9761b;
  --photos-ink: #7d5610;
  --photos-soft: rgba(169, 118, 27, 0.14);
  --user: #1f5b73;
  --serif: 'Literata', Georgia, serif;
  --sans: 'Inter', system-ui, -apple-system, sans-serif;
  --mono: 'SFMono-Regular', Menlo, ui-monospace, monospace;
}

* { box-sizing: border-box; margin: 0; padding: 0; }
html, body {
  width: 1200px;
  height: 630px;
  overflow: hidden;
  background: var(--canvas);
  color: var(--text);
  font-family: var(--sans);
  font-feature-settings: 'cv02', 'cv03', 'cv04', 'cv11';
  -webkit-font-smoothing: antialiased;
}

.card-shell {
  position: relative;
  width: 1200px;
  height: 630px;
  background: var(--canvas);
  padding: 50px 58px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

/* Subtle architectural inset frame & drafting registration corners */
.frame-border {
  position: absolute;
  inset: 18px;
  border: 1px solid rgba(42, 33, 24, 0.10);
  border-radius: 18px;
  pointer-events: none;
}
.reg-mark {
  position: absolute;
  width: 14px;
  height: 14px;
  pointer-events: none;
  border-color: rgba(42, 33, 24, 0.24);
  border-style: solid;
  border-width: 0;
}
.reg-tl { top: 18px; left: 18px; border-top-width: 1.5px; border-left-width: 1.5px; border-top-left-radius: 18px; }
.reg-tr { top: 18px; right: 18px; border-top-width: 1.5px; border-right-width: 1.5px; border-top-right-radius: 18px; }
.reg-bl { bottom: 18px; left: 18px; border-bottom-width: 1.5px; border-left-width: 1.5px; border-bottom-left-radius: 18px; }
.reg-br { bottom: 18px; right: 18px; border-bottom-width: 1.5px; border-right-width: 1.5px; border-bottom-right-radius: 18px; }

.split {
  position: relative;
  z-index: 2;
  display: grid;
  height: 100%;
  gap: 42px;
  align-items: stretch;
}
.split-home { grid-template-columns: 1.09fr 1.01fr; gap: 42px; }
.split-photos { grid-template-columns: 1.14fr 0.96fr; gap: 38px; }
.split-node { grid-template-columns: 1.10fr 1.00fr; gap: 40px; }
.split-formats { grid-template-columns: 1.06fr 1.04fr; gap: 40px; }

/* Balanced 3-zone editorial column: top lockup, middle headline+subline, bottom pills */
.col-copy {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 6px 0;
}
.copy-center {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.lockup {
  display: inline-flex;
  align-items: center;
  gap: 14px;
}
.lockup svg { display: block; flex-shrink: 0; }
.lockup-meta {
  display: inline-flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
}
.wordmark {
  display: inline-flex;
  align-items: baseline;
  font: 500 36px/1 var(--serif);
  color: var(--ink);
  letter-spacing: -0.02em;
}
.word-inline {
  display: inline-flex;
  align-items: baseline;
  white-space: nowrap;
}
.dot {
  display: inline-block;
  width: 9.5px;
  height: 9.5px;
  border-radius: 50%;
  margin-left: 3.5px;
  transform: translateY(-2px);
  flex-shrink: 0;
}
.dot-inline {
  display: inline-block;
  width: 0.25em;
  height: 0.25em;
  border-radius: 50%;
  margin: 0 0.085em;
  transform: translateY(-0.04em);
  flex-shrink: 0;
}
.dot-terracotta { background: var(--accent); }
.dot-photos { background: var(--photos); }
.dot-user { background: var(--user); }

.beta-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 14px;
  border-radius: 999px;
  background: var(--photos-soft);
  border: 1px solid rgba(169, 118, 27, 0.30);
  color: var(--photos-ink);
  font: 600 17px/1 var(--sans);
  letter-spacing: 0.01em;
}
.beta-pill-study {
  background: var(--accent-soft);
  border-color: rgba(149, 66, 29, 0.32);
  color: #7a3313;
}

h1 {
  font-family: var(--serif);
  font-weight: 500;
  color: var(--ink);
  letter-spacing: -0.025em;
  font-optical-sizing: auto;
}
.h1-xl { font-size: 78px; line-height: 1.03; }
.h1-home { font-size: 56px; line-height: 1.07; letter-spacing: -0.028em; }
.h1-lg { font-size: 64px; line-height: 1.06; }
.h1-privacy { font-size: 52px; line-height: 1.10; letter-spacing: -0.024em; }
.h1-md { font-size: 56px; line-height: 1.08; }
.h1-sm { font-size: 54px; line-height: 1.08; }

.subline {
  font-family: var(--sans);
  font-size: 24px;
  line-height: 1.44;
  color: var(--text);
  font-weight: 400;
  max-width: 34ch;
}
.subline-home {
  font-size: 22px;
  line-height: 1.46;
  max-width: 39ch;
}
.subline-wide { max-width: 48ch; }

.foot-row {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
.url-pill {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  padding: 10px 18px;
  border-radius: 999px;
  background: var(--card);
  border: 1px solid var(--line-strong);
  color: var(--ink);
  font: 600 18px/1 var(--sans);
  letter-spacing: -0.01em;
  box-shadow: 0 1px 2px rgba(42, 33, 24, 0.05);
}
.meta-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  border-radius: 999px;
  background: var(--surface);
  border: 1px solid var(--line);
  color: var(--muted);
  font: 500 17px/1 var(--sans);
}
.pill-dot {
  width: 8.5px;
  height: 8.5px;
  border-radius: 50%;
  flex-shrink: 0;
}
.pill-dot-terracotta { background: var(--accent); }
.pill-dot-photos { background: var(--photos); }
.pill-dot-user { background: var(--user); }

.app-tile-svg {
  display: block;
  filter: drop-shadow(0 2px 4px rgba(42, 33, 24, 0.10)) drop-shadow(0 6px 14px rgba(42, 33, 24, 0.08));
}

/* ---------- Card 1: Home Personal Archival Photo Stage ---------- */
.home-lockup-row {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: nowrap;
}
.home-lockup-row .lockup {
  gap: 11px;
}
.home-lockup-row .wordmark {
  font-size: 34px;
}
.home-lockup-row .dot {
  width: 9px;
  height: 9px;
}
.home-beta-badge {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 6px 13px;
  border-radius: 999px;
  background: var(--photos-soft);
  border: 1px solid rgba(169, 118, 27, 0.30);
  color: var(--photos-ink);
  font: 600 15px/1 var(--sans);
  letter-spacing: -0.005em;
  white-space: nowrap;
  transform: translateY(1px);
}
.home-stage {
  position: relative;
  width: 100%;
  height: 100%;
}
.home-stage-glow {
  position: absolute;
  inset: -12px -18px;
  border-radius: 36px;
  background: radial-gradient(
    ellipse 82% 76% at 50% 52%,
    rgba(222, 208, 180, 0.76) 0%,
    rgba(234, 226, 208, 0.30) 62%,
    rgba(242, 235, 219, 0) 100%
  );
  pointer-events: none;
}
.home-stage-trail {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 0;
}
.home-print {
  position: absolute;
  background: #fbf8ef;
  padding: 8px 8px 0;
  border-radius: 7px;
  border: 1px solid rgba(42, 33, 24, 0.14);
  box-shadow: 0 16px 34px -14px rgba(28, 20, 12, 0.34), 0 3px 8px rgba(28, 20, 12, 0.12);
}
.home-print img {
  display: block;
  width: 100%;
  object-fit: cover;
  border-radius: 3px;
}
.home-print figcaption {
  padding: 7px 4px 9px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font: 500 13.5px/1.15 var(--sans);
  color: var(--text);
}
.home-print figcaption .cap-tag {
  font: 500 11.5px/1 var(--mono);
  color: var(--muted);
  white-space: nowrap;
}
.home-print figcaption .cap-tag-accent {
  color: var(--accent);
  font-weight: 600;
}
.hp-friends-wrap {
  position: absolute;
  top: 4px;
  left: 4px;
  width: 252px;
  transform: rotate(-2.5deg);
  z-index: 2;
  isolation: isolate;
}
.hp-friends-wrap::before,
.hp-friends-wrap::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 7px;
  background: #f6f0e2;
  border: 1px solid rgba(42, 33, 24, 0.13);
  pointer-events: none;
}
.hp-friends-wrap::before {
  transform: translate(-5px, 4px) rotate(-3.4deg);
  z-index: -2;
  box-shadow: 0 8px 18px -10px rgba(28, 20, 12, 0.22);
}
.hp-friends-wrap::after {
  transform: translate(5px, 3px) rotate(2.8deg);
  z-index: -1;
  box-shadow: 0 10px 22px -12px rgba(28, 20, 12, 0.24);
}
.hp-friends {
  position: relative;
  width: 100%;
}
.hp-friends img {
  height: 156px;
  object-position: 56% 24%;
}
.hp-cairngorms {
  top: 14px;
  right: 0px;
  width: 234px;
  transform: rotate(2.3deg);
  z-index: 1;
}
.hp-cairngorms img {
  height: 148px;
  object-position: 62% 45%;
}
.hp-prints {
  left: 12px;
  right: 10px;
  bottom: 2px;
  padding: 10px 10px 0;
  border-radius: 8px;
  transform: rotate(-0.85deg);
  z-index: 3;
  box-shadow: 0 22px 44px -14px rgba(28, 20, 12, 0.38), 0 4px 10px rgba(28, 20, 12, 0.14);
}
.hp-prints img {
  height: 250px;
  object-position: 52% 44%;
}
.hp-prints figcaption {
  padding: 9px 6px 11px;
}
.hp-prints .cap-serif {
  font: italic 500 17px/1.1 var(--serif);
  color: var(--ink);
  letter-spacing: -0.01em;
}
.hp-prints .cap-tag-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 999px;
  background: var(--surface);
  border: 1px solid var(--line);
  font: 600 11.5px/1 var(--mono);
  color: var(--muted);
}
.hp-prints .cap-dot {
  width: 6.5px;
  height: 6.5px;
  border-radius: 50%;
  background: var(--accent);
}

/* ---------- Shared Panel Styles (Node & Formats) ---------- */
.panel {
  background: var(--card);
  border: 1px solid var(--line-strong);
  border-radius: 22px;
  padding: 26px 28px;
  box-shadow: 0 2px 6px rgba(42, 33, 24, 0.05), 0 18px 38px -22px rgba(42, 33, 24, 0.22);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  position: relative;
  overflow: hidden;
}
.panel-dotted {
  background-color: var(--card);
  background-image: radial-gradient(rgba(42, 33, 24, 0.075) 1px, transparent 1px);
  background-size: 18px 18px;
}
.panel-foot {
  text-align: center;
  font: 500 15.5px/1.3 var(--sans);
  color: var(--muted);
  padding-top: 14px;
  border-top: 1px solid var(--line);
}

/* ---------- Card 2: Photos Archival Collage ---------- */
.collage-stage {
  position: relative;
  border-radius: 22px;
  background: var(--surface);
  border: 1px solid var(--line-strong);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.45), 0 18px 38px -22px rgba(42, 33, 24, 0.20);
  overflow: hidden;
}
.collage-stage::before {
  content: '';
  position: absolute;
  inset: 0;
  background-image: radial-gradient(rgba(42, 33, 24, 0.09) 1px, transparent 1px);
  background-size: 18px 18px;
}
.photo-card {
  position: absolute;
  background: #fbf8ef;
  padding: 9px 9px 0;
  border-radius: 6px;
  border: 1px solid rgba(42, 33, 24, 0.14);
  box-shadow: 0 14px 30px -12px rgba(24, 18, 12, 0.36), 0 2px 6px rgba(24, 18, 12, 0.12);
}
.photo-card img {
  display: block;
  width: 100%;
  object-fit: cover;
  border-radius: 2px;
}
.photo-card figcaption {
  padding: 7px 4px 9px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font: 500 14px/1.15 var(--sans);
  color: #463a2c;
}
.photo-card figcaption .cap-tag {
  font: 500 12px/1 var(--mono);
  color: #6b5e4c;
}
.pc-highland {
  top: 20px;
  left: 18px;
  width: 234px;
  transform: rotate(-2.8deg);
  z-index: 1;
}
.pc-highland img { height: 152px; }
.pc-edinburgh {
  top: 28px;
  right: 18px;
  width: 234px;
  transform: rotate(2.6deg);
  z-index: 2;
}
.pc-edinburgh img { height: 152px; }
.pc-prints {
  left: 26px;
  right: 26px;
  bottom: 20px;
  transform: rotate(-1.0deg);
  z-index: 3;
}
.pc-prints img { height: 232px; object-position: 54% 46%; }

/* ---------- Card 2b: Study Collage ---------- */
.sc-lineage {
  top: 20px;
  left: 18px;
  width: 234px;
  transform: rotate(-2.5deg);
  z-index: 1;
}
.sc-lineage img { height: 152px; object-position: 40% 58%; }
.sc-odyssey {
  top: 26px;
  right: 18px;
  width: 234px;
  transform: rotate(2.4deg);
  z-index: 2;
}
.sc-odyssey img { height: 152px; object-position: 44% 16%; }
.sc-atlas {
  left: 22px;
  right: 22px;
  bottom: 20px;
  transform: rotate(-0.85deg);
  z-index: 3;
}
.sc-atlas img { height: 236px; object-position: 50% 16%; }

/* ---------- Card 3: Node Architecture Schematic ---------- */
.node-panel {
  justify-content: space-between;
  padding: 26px 28px;
}
.node-stack {
  display: flex;
  flex-direction: column;
  flex: 1;
  justify-content: center;
}
.arch-card {
  background: var(--tile-bg);
  border: 1px solid var(--line-strong);
  border-radius: 16px;
  padding: 22px 24px;
  display: flex;
  align-items: center;
  gap: 18px;
  box-shadow: 0 2px 6px -3px rgba(42, 33, 24, 0.10);
}
.arch-icon {
  width: 56px;
  height: 56px;
  border-radius: 14px;
  background: var(--card);
  border: 1px solid var(--line-strong);
  display: grid;
  place-items: center;
  color: var(--ink);
  flex-shrink: 0;
}
.arch-icon svg { width: 28px; height: 28px; }
.arch-eyebrow {
  font: 600 12.5px/1 var(--mono);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--muted);
  margin-bottom: 6px;
}
.arch-title {
  font: 500 26px/1.15 var(--serif);
  color: var(--ink);
  margin-bottom: 5px;
}
.arch-sub {
  font: 400 16.5px/1.35 var(--sans);
  color: var(--text);
}
.arch-bridge {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 6px 0;
}
.arch-bridge-stem {
  width: 1.5px;
  height: 22px;
  background: var(--line-strong);
  position: relative;
}
.arch-bridge-stem-top::before {
  content: '';
  position: absolute;
  top: -3.5px;
  left: 50%;
  transform: translateX(-50%);
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--ink);
}
.arch-bridge-stem-bot::after {
  content: '';
  position: absolute;
  bottom: -3.5px;
  left: 50%;
  transform: translateX(-50%);
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--accent);
}
.arch-bridge-pill {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 10px 20px;
  border-radius: 999px;
  background: var(--card);
  border: 1.5px solid rgba(149, 66, 29, 0.34);
  color: var(--ink);
  font: 600 16px/1 var(--mono);
  box-shadow: 0 2px 8px -4px rgba(42, 33, 24, 0.14);
}

/* ---------- Card 4: Privacy Manifesto ---------- */
.privacy-wrap {
  position: relative;
  z-index: 2;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 6px 0;
}
.top-header-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.eyebrow-tag {
  font: 600 15px/1 var(--mono);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--muted);
  padding: 8px 14px;
  border-radius: 999px;
  border: 1px solid var(--line);
  background: var(--surface);
}
.privacy-center {
  display: flex;
  flex-direction: column;
  gap: 22px;
  max-width: 890px;
}
.fact-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  margin-top: 6px;
}
.fact-pill {
  display: inline-flex;
  align-items: center;
  gap: 11px;
  padding: 14px 22px;
  border-radius: 14px;
  background: var(--card);
  border: 1.5px solid var(--line-strong);
  color: var(--ink);
  font: 600 20.5px/1.1 var(--sans);
  box-shadow: 0 2px 8px -4px rgba(42, 33, 24, 0.14);
}
.privacy-emblem {
  position: absolute;
  right: 2px;
  top: 52%;
  transform: translateY(-50%);
  width: 228px;
  height: 228px;
  pointer-events: none;
}

/* ---------- Card 5: Download ---------- */
.download-wrap {
  position: relative;
  z-index: 2;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 6px 0;
}
.download-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.download-hero {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.download-tagline {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font: 500 25px/1.3 var(--sans);
  color: var(--text);
}
.os-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 18px;
}
.os-card {
  background: var(--card);
  border: 1px solid var(--line-strong);
  border-radius: 18px;
  padding: 22px 22px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 2px 6px rgba(42, 33, 24, 0.05), 0 12px 24px -16px rgba(42, 33, 24, 0.18);
}
.os-icon {
  width: 52px;
  height: 52px;
  border-radius: 13px;
  background: var(--tile-bg);
  border: 1px solid var(--line);
  display: grid;
  place-items: center;
  color: var(--ink);
  flex-shrink: 0;
}
.os-icon svg { width: 26px; height: 26px; }
.os-name {
  font: 500 28px/1.1 var(--serif);
  color: var(--ink);
  margin-bottom: 5px;
}
.os-ext {
  font: 500 14.5px/1.2 var(--mono);
  color: var(--muted);
  white-space: nowrap;
}

/* ---------- Card 6: Formats Chip Wall ---------- */
.chips-panel {
  padding: 26px 26px 22px;
  justify-content: space-between;
}
.chips-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
}
.ext-chip {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 70px;
  border-radius: 13px;
  background: var(--tile-bg);
  border: 1px solid var(--line-strong);
  font: 600 22px/1 var(--mono);
  color: var(--ink);
  letter-spacing: -0.02em;
}
.ext-chip-gold {
  background: var(--photos-soft);
  border-color: rgba(169, 118, 27, 0.36);
  color: var(--photos-ink);
}
.chips-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 14px;
  border-top: 1px solid var(--line);
  font: 500 16px/1.2 var(--sans);
  color: var(--muted);
}
.chips-footer strong {
  color: var(--ink);
  font-weight: 600;
}
`;

function wrapCardHtml(bodyHtml) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<style>${SHARED_CSS}</style>
</head>
<body>
<div class="card-shell">
  <div class="frame-border"></div>
  <div class="reg-mark reg-tl"></div>
  <div class="reg-mark reg-tr"></div>
  <div class="reg-mark reg-bl"></div>
  <div class="reg-mark reg-br"></div>
  ${bodyHtml}
</div>
</body>
</html>`;
}

const CARDS = {
  'og-home': () =>
    wrapCardHtml(`
    <div class="split split-home">
      <div class="col-copy">
        <div class="home-lockup-row">
          ${lockupMinnex(38)}
          <span class="home-beta-badge"><span class="pill-dot pill-dot-photos"></span>minnex.photos · ${esc(CHANNEL_LABEL)}</span>
        </div>
        <div class="copy-center">
          <h1 class="h1-home">A lifetime of&nbsp;photos.<br>Finally together.</h1>
          <p class="subline subline-home">Old drives, forgotten phones, cloud exports, and boxes of family prints &#8212; organized locally without touching a single original.</p>
        </div>
        <div class="foot-row">
          <span class="url-pill"><span class="pill-dot pill-dot-terracotta"></span>minnex.app</span>
          <span class="meta-pill">Free &amp; open source · Local-only</span>
        </div>
      </div>

      <div class="home-stage">
        <div class="home-stage-glow"></div>
        <svg class="home-stage-trail" viewBox="0 0 514 530" fill="none" aria-hidden="true">
          <path d="M 10 222 C 118 202, 224 222, 316 212 C 392 204, 448 188, 504 206" stroke="#95421d" stroke-opacity="0.24" stroke-width="1.5" stroke-dasharray="5 5" stroke-linecap="round"/>
        </svg>

        <div class="hp-friends-wrap">
          <figure class="home-print hp-friends">
            <img src="/img/friends-1100.webp" alt="">
            <figcaption><span>Friends</span><span class="cap-tag cap-tag-accent">4 copies &#8594; 1 memory</span></figcaption>
          </figure>
        </div>

        <figure class="home-print hp-cairngorms">
          <img src="/img/scotland/06-nethy-bridge.webp" alt="">
          <figcaption><span>Cairngorms</span><span class="cap-tag">Aug 2024</span></figcaption>
        </figure>

        <figure class="home-print hp-prints">
          <img src="/img/prints.webp" alt="">
          <figcaption>
            <span class="cap-serif">Around 1958</span>
            <span class="cap-tag-pill"><span class="cap-dot"></span>Read-only originals</span>
          </figcaption>
        </figure>
      </div>
    </div>
  `),

  'og-photos': () =>
    wrapCardHtml(`
    <div class="split split-photos">
      <div class="col-copy">
        ${lockupMinnexApp('photos', {
          tileHtml: minnexPhotosTile(60, 'app-tile-svg'),
          badge: CHANNEL_LABEL,
        })}
        <div class="copy-center">
          <h1 class="h1-sm">Every photo, place,<br>and person.<br>Organized locally.</h1>
          <p class="subline">Reads your folders strictly read-only. Offline maps, local AI, over one million items.</p>
        </div>
        <div class="foot-row">
          <span class="url-pill"><span class="pill-dot pill-dot-photos"></span>minnex.app/photos</span>
          <span class="meta-pill">macOS · Windows · Linux &amp; Server</span>
        </div>
      </div>

      <div class="collage-stage">
        <figure class="photo-card pc-highland">
          <img src="/img/scotland/09-highland-loch.webp" alt="">
          <figcaption><span>Highland Loch</span></figcaption>
        </figure>
        <figure class="photo-card pc-edinburgh">
          <img src="/img/scotland/02-edinburgh-castle.webp" alt="">
          <figcaption><span>Edinburgh Castle</span><span class="cap-tag">Day 1</span></figcaption>
        </figure>
        <figure class="photo-card pc-prints">
          <img src="/img/prints.webp" alt="">
          <figcaption><span>Family archive scans</span><span class="cap-tag">Read-only originals</span></figcaption>
        </figure>
      </div>
    </div>
  `),

  'og-study': () =>
    wrapCardHtml(`
    <div class="split split-photos">
      <div class="col-copy">
        ${lockupMinnexApp('study', {
          tileHtml: minnexStudyTile(60, 'app-tile-svg'),
          badge: 'Beta',
        })}
        <div class="copy-center">
          <h1 class="h1-sm">Historical atlas,<br>royal lineages,<br>and classic works.</h1>
          <p class="subline">Borders from 10,000 BCE to today, ruler reigns, parallel reading across scripts, mapped journeys, and local notes.</p>
        </div>
        <div class="foot-row">
          <span class="url-pill"><span class="pill-dot pill-dot-terracotta"></span>minnex.app/study</span>
          <span class="meta-pill">macOS · Windows · Linux</span>
        </div>
      </div>

      <div class="collage-stage">
        <figure class="photo-card sc-lineage">
          <img src="/img/study/lineage-rulers.webp" alt="">
          <figcaption><span>Royal lineages</span></figcaption>
        </figure>
        <figure class="photo-card sc-odyssey">
          <img src="/img/study/reading-odyssey-light.webp" alt="">
          <figcaption><span>Odyssey</span><span class="cap-tag">Greek &amp; EN</span></figcaption>
        </figure>
        <figure class="photo-card sc-atlas">
          <img src="/img/study/journey-alexander.webp" alt="">
          <figcaption><span>Alexander&#8217;s Journey · 324 BCE</span><span class="cap-tag">13 stops</span></figcaption>
        </figure>
      </div>
    </div>
  `),

  'og-node': () =>
    wrapCardHtml(`
    <div class="split split-node">
      <div class="col-copy">
        ${lockupMinnexApp('node', { markSize: 42 })}
        <div class="copy-center">
          <h1 class="h1-sm">Local AI, offline maps, and home network speed.</h1>
          <p class="subline">Visual search, faces, age clues, and vector maps on your own hardware.</p>
        </div>
        <div class="foot-row">
          <span class="url-pill"><span class="pill-dot pill-dot-terracotta"></span>minnex.app/node</span>
          <span class="meta-pill">100% Local · Optional LAN</span>
        </div>
      </div>

      <div class="panel panel-dotted node-panel">
        <div class="node-stack">
          <div class="arch-card">
            <div class="arch-icon">${ICON_LAPTOP}</div>
            <div>
              <div class="arch-eyebrow">Works standalone</div>
              <div class="arch-title">Your laptop</div>
              <div class="arch-sub">CPU or Apple Silicon · Local catalog</div>
            </div>
          </div>

          <div class="arch-bridge">
            <div class="arch-bridge-stem arch-bridge-stem-top"></div>
            <div class="arch-bridge-pill">
              <span class="pill-dot pill-dot-terracotta"></span>
              Encrypted LAN · TLS 1.3
            </div>
            <div class="arch-bridge-stem arch-bridge-stem-bot"></div>
          </div>

          <div class="arch-card">
            <div class="arch-icon">${ICON_SERVER}</div>
            <div>
              <div class="arch-eyebrow">Optional LAN helper</div>
              <div class="arch-title">Home GPU / Server</div>
              <div class="arch-sub">Encrypted previews · Faster big imports</div>
            </div>
          </div>
        </div>
        <div class="panel-foot">Zero cloud relay · Pause anytime</div>
      </div>
    </div>
  `),

  'og-privacy': () =>
    wrapCardHtml(`
    <div class="privacy-wrap">
      <div class="top-header-row">
        ${lockupMinnex(44)}
        <span class="eyebrow-tag">Privacy &amp; Local Data</span>
      </div>

      <div class="privacy-center">
        <h1 class="h1-privacy">Your files stay in place.<br>Your data stays on your hardware.</h1>
        <p class="subline subline-wide">No accounts, no cloud servers, no analytics, and zero background tracking.</p>
        <div class="fact-pills">
          <span class="fact-pill"><span class="pill-dot pill-dot-terracotta"></span>Read-only originals</span>
          <span class="fact-pill"><span class="pill-dot pill-dot-photos"></span>Zero telemetry</span>
          <span class="fact-pill"><span class="pill-dot pill-dot-user"></span>Open SQLite &amp; JSON</span>
        </div>
      </div>

      <div class="foot-row">
        <span class="url-pill"><span class="pill-dot pill-dot-terracotta"></span>minnex.app/privacy</span>
        <span class="meta-pill">Local-only by default · Inspectable schemas</span>
      </div>

      <svg class="privacy-emblem" viewBox="0 0 248 248" fill="none">
        <circle cx="124" cy="124" r="114" stroke="#2a2118" stroke-opacity="0.13" stroke-width="1.5" stroke-dasharray="6 6"/>
        <circle cx="124" cy="124" r="82" fill="#fbf8ef" fill-opacity="0.65" stroke="#2a2118" stroke-opacity="0.16" stroke-width="1.5"/>
        <line x1="124" y1="0" x2="124" y2="16" stroke="#2a2118" stroke-opacity="0.16" stroke-width="1.2"/>
        <line x1="124" y1="232" x2="124" y2="248" stroke="#2a2118" stroke-opacity="0.16" stroke-width="1.2"/>
        <line x1="0" y1="124" x2="16" y2="124" stroke="#2a2118" stroke-opacity="0.16" stroke-width="1.2"/>
        <line x1="232" y1="124" x2="248" y2="124" stroke="#2a2118" stroke-opacity="0.16" stroke-width="1.2"/>
        <g transform="translate(88 86) scale(3)" fill="none" stroke="#2a2118" stroke-opacity="0.34" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round">
          <rect x="4" y="11" width="16" height="10" rx="2.4"/>
          <path d="M8 11V7a4 4 0 0 1 8 0v4"/>
          <circle cx="12" cy="16" r="1.35" fill="#95421d" fill-opacity="0.82" stroke="none"/>
        </g>
      </svg>
    </div>
  `),

  'og-download': () =>
    wrapCardHtml(`
    <div class="download-wrap">
      <div class="download-head">
        ${lockupMinnexApp('photos', {
          tileHtml: minnexPhotosTile(62, 'app-tile-svg'),
          badge: CHANNEL_LABEL,
        })}
        <span class="eyebrow-tag">GitHub Releases</span>
      </div>

      <div class="download-hero">
        <h1 class="h1-lg">Download ${brandInlineWord('photos')}</h1>
        <div class="download-tagline">Free &amp; open source · Local-only</div>
      </div>

      <div class="os-grid">
        <div class="os-card">
          <div class="os-icon">${ICON_APPLE}</div>
          <div>
            <div class="os-name">macOS</div>
            <div class="os-ext">.dmg · arm64 &amp; x64</div>
          </div>
        </div>
        <div class="os-card">
          <div class="os-icon">${ICON_WINDOWS}</div>
          <div>
            <div class="os-name">Windows</div>
            <div class="os-ext">.exe · x64 &amp; arm64</div>
          </div>
        </div>
        <div class="os-card">
          <div class="os-icon">${ICON_LINUX}</div>
          <div>
            <div class="os-name">Linux</div>
            <div class="os-ext">.deb · .rpm · AppImage</div>
          </div>
        </div>
      </div>

      <div class="foot-row">
        <span class="url-pill"><span class="pill-dot pill-dot-photos"></span>minnex.app/download</span>
        <span class="meta-pill">Bundles ${brandInlineWord('node')} &amp; ${brandInlineWord('user')} · SHA256 verified</span>
      </div>
    </div>
  `),

  'og-formats': () => {
    const chips = [
      { ext: '.cr3', gold: true },
      { ext: '.nef', gold: false },
      { ext: '.arw', gold: false },
      { ext: '.dng', gold: true },
      { ext: '.raf', gold: false },
      { ext: '.orf', gold: false },
      { ext: '.rw2', gold: false },
      { ext: '.3fr', gold: false },
      { ext: '.heic', gold: true },
      { ext: '.jxl', gold: true },
      { ext: '.avif', gold: false },
      { ext: '.webp', gold: false },
      { ext: '.jpg', gold: false },
      { ext: '.png', gold: false },
      { ext: '.tiff', gold: false },
      { ext: '.psd', gold: false },
      { ext: '.mov', gold: false },
      { ext: '.mp4', gold: false },
      { ext: '.mkv', gold: false },
      { ext: '.gpx', gold: false },
    ];
    const chipHtml = chips
      .map((c) => `<span class="ext-chip${c.gold ? ' ext-chip-gold' : ''}">${esc(c.ext)}</span>`)
      .join('');

    return wrapCardHtml(`
    <div class="split split-formats">
      <div class="col-copy">
        ${lockupMinnexApp('photos', { tileHtml: minnexPhotosTile(60, 'app-tile-svg') })}
        <div class="copy-center">
          <h1 class="h1-md">${FORMAT_COUNT}+ photo, RAW, and video formats.</h1>
          <p class="subline">Over 1,200 camera RAW models, modern HDR, editor files, video containers, and GPX tracks.</p>
        </div>
        <div class="foot-row">
          <span class="url-pill"><span class="pill-dot pill-dot-photos"></span>minnex.app/formats</span>
          <span class="meta-pill">1,200+ camera RAW models</span>
        </div>
      </div>

      <div class="panel panel-dotted chips-panel">
        <div class="chips-grid">${chipHtml}</div>
        <div class="chips-footer">
          <span><strong>+${FORMAT_COUNT - chips.length} more</strong> supported extensions</span>
          <span>Verified by signature</span>
        </div>
      </div>
    </div>
  `);
  },
};

// PNG icon render templates
const ICONS = {
  // 180x180 opaque warm parchment tile for iOS home screen (iOS applies its own squircle mask)
  'apple-touch-icon': {
    size: 180,
    omitBackground: false,
    html: `<!doctype html><html><head><style>*{margin:0;padding:0;box-sizing:border-box}html,body{width:180px;height:180px;overflow:hidden;background:#f7f2e4;display:grid;place-items:center}svg{transform:translateY(-3px)}</style></head><body>
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="136" height="136">
        <circle cx="5" cy="19.5" r="0.68" fill="#2a2118"/>
        <path d="M5 19.5 V7.2 C5 5.4 6.2 4.6 7.4 6 L13.6 14 C14.6 15.5 14.05 17 12 17 C9.95 17 9.4 15.5 10.4 14 L16.6 6 C17.8 4.6 19 5.4 19 7.2 V16" fill="none" stroke="#2a2118" stroke-width="1.32" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="19" cy="18.52" r="1.45" fill="#95421d"/>
      </svg>
    </body></html>`,
  },
  // 32x32 crisp rounded tile matching public/img/brand/favicon.svg
  'favicon-32': {
    size: 32,
    omitBackground: true,
    html: `<!doctype html><html><head><style>*{margin:0;padding:0;box-sizing:border-box}html,body{width:32px;height:32px;overflow:hidden;background:transparent}</style></head><body>
      <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 512 512">
        <rect width="512" height="512" rx="116" fill="#f7f2e4"/>
        <rect x="8" y="8" width="496" height="496" rx="110" fill="none" stroke="#2a2118" stroke-opacity="0.14" stroke-width="14"/>
        <g transform="translate(88 88) scale(14)">
          <path d="M5 19.5 V6 L12 14 L19 6 V13.5" fill="none" stroke="#2a2118" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="19" cy="18.55" r="2.55" fill="#95421d"/>
        </g>
      </svg>
    </body></html>`,
  },
};

function readPngDimensions(filePath) {
  const buf = fs.readFileSync(filePath);
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20), bytes: buf.length };
}

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      if (urlPath.startsWith('/card/')) {
        const key = urlPath.slice('/card/'.length);
        if (CARDS[key]) {
          res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
          res.end(CARDS[key]());
          return;
        }
      }
      if (urlPath.startsWith('/icon/')) {
        const key = urlPath.slice('/icon/'.length);
        if (ICONS[key]) {
          res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
          res.end(ICONS[key].html);
          return;
        }
      }
      const rel = urlPath.replace(/^\/+/, '');
      const full = path.resolve(PUBLIC_DIR, rel);
      if (full.startsWith(PUBLIC_DIR) && fs.existsSync(full) && fs.statSync(full).isFile()) {
        const ext = path.extname(full).toLowerCase();
        res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
        fs.createReadStream(full).pipe(res);
        return;
      }
      res.writeHead(404);
      res.end('Not found');
    });
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

async function main() {
  fs.mkdirSync(OG_OUT_DIR, { recursive: true });
  fs.mkdirSync(BRAND_OUT_DIR, { recursive: true });

  const { chromium } = await loadPlaywright();
  const { server, baseUrl } = await startStaticServer();
  const browser = await chromium.launch();

  try {
    const cardPage = await browser.newPage({
      viewport: { width: 1200, height: 630 },
      deviceScaleFactor: 1,
    });

    for (const key of Object.keys(CARDS)) {
      await cardPage.goto(`${baseUrl}/card/${key}`, { waitUntil: 'networkidle' });
      await cardPage.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all(
          Array.from(document.images).map((img) =>
            img.complete ? img.decode().catch(() => {}) : new Promise((r) => { img.onload = r; img.onerror = r; }),
          ),
        );
      });
      const outPath = path.join(OG_OUT_DIR, `${key}.png`);
      await cardPage.screenshot({ path: outPath, type: 'png' });
      const info = readPngDimensions(outPath);
      console.log(`Rendered ${path.relative(ROOT, outPath)} (${info.width}x${info.height}, ${(info.bytes / 1024).toFixed(1)} KB)`);
    }
    await cardPage.close();

    for (const [key, spec] of Object.entries(ICONS)) {
      const iconPage = await browser.newPage({
        viewport: { width: spec.size, height: spec.size },
        deviceScaleFactor: 1,
      });
      await iconPage.goto(`${baseUrl}/icon/${key}`, { waitUntil: 'load' });
      const outPath = path.join(BRAND_OUT_DIR, `${key}.png`);
      await iconPage.screenshot({
        path: outPath,
        type: 'png',
        omitBackground: spec.omitBackground,
      });
      await iconPage.close();
      const info = readPngDimensions(outPath);
      console.log(`Rendered ${path.relative(ROOT, outPath)} (${info.width}x${info.height}, ${(info.bytes / 1024).toFixed(1)} KB)`);
    }
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
