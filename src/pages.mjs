// Page generators for the hybrid Minnex website (minnex.app).
// Core static pages: /, /photos/, /node/, /privacy/, /download/, /formats/, /notices/.
import { layout, esc, brandApp } from './layout.mjs';
import {
  jsonLdOrganization,
  jsonLdWebSite,
  jsonLdSoftwareApp,
  jsonLdNodeSoftwareApp,
  jsonLdBreadcrumbs,
} from './seo.mjs';
import {
  minnexPhotosTile,
  siblingTilesHtml,
  annotatedMarkDiagram,
} from './icons.mjs';
import {
  mockDayHops,
  mockTripView,
  mockWhyHere,
  mockFamilyTree,
  mockSocialCircles,
  mockFacetsBar,
  mockMetadataSources,
  mockHomesTimeline,
  mockFaceNaming,
} from './showcases.mjs';

const B_PHOTOS = brandApp('photos');
const B_NODE = brandApp('node');
const B_USER = brandApp('user');
const B_CORE = brandApp('core');

function formatReleaseDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
}

// Interactive vintage print stack + synced Rough Sort UI card (starts at Ingrid · 5 yrs · Around 1958).
function renderRoughSort1958Stage() {
  return `<div class="feature-visual prints-stage" data-rough-sort-demo>
  <div class="archival-print">
    <div class="archival-stack">
      <div class="archival-stack-back" aria-hidden="true"></div>
      <figure>
        <img
          src="/img/print.webp"
          width="560"
          height="660"
          decoding="async"
          alt="Vintage black and white photograph of a young child in a knitted sweater labeled Around 1958"
        >
        <figcaption data-rs-caption>Around 1958</figcaption>
      </figure>
    </div>
    <div class="archival-meta">Shoebox scan &#183; 1 of 14</div>
  </div>
  <div class="rs-card" role="region" aria-label="Interactive Minnex Photos Rough sort age dating demo for Ingrid, born 1953">
    <div class="rs-seg">
      <span class="rs-seg-item is-on">By person&#8217;s age</span>
      <span class="rs-seg-item">By date</span>
    </div>
    <div class="rs-chips">
      <span class="rs-chip">Ingrid <span>(1953)</span></span>
      <span class="rs-add">+ Add person</span>
      <span class="rs-try-pill" aria-hidden="true">Try it</span>
    </div>
    <div class="rs-box">
      <div class="rs-box-head">
        <span class="rs-lbl">Age in photo</span>
        <div class="rs-mini-seg" role="group" aria-label="Age scale">
          <button type="button" data-rs-unit="months" aria-pressed="false">Baby (0&#8211;23 mo)</button>
          <button type="button" class="is-on" data-rs-unit="years" aria-pressed="true">Years (2+)</button>
        </div>
      </div>
      <div class="rs-slider-row">
        <button type="button" class="rs-step" data-rs-step="-1" aria-label="Decrease age">&#8722;</button>
        <div class="rs-track">
          <div class="rs-track-fill" data-rs-fill style="width:16.7%"></div>
          <div class="rs-track-thumb" data-rs-thumb style="left:16.7%"></div>
          <input class="rs-range" type="range" min="2" max="20" value="5" data-rs-range aria-label="Ingrid's apparent age">
        </div>
        <button type="button" class="rs-step" data-rs-step="1" aria-label="Increase age">+</button>
        <span class="rs-val" data-rs-val>5 yrs</span>
      </div>
      <div class="rs-readout" data-rs-readout><strong>Ingrid</strong> at 5 yrs &#8594; <strong>1958</strong></div>
    </div>
    <div class="rs-lbl">How exact to save</div>
    <div class="rs-exact-grid" role="group" aria-label="Date precision">
      <button type="button" class="rs-exact-btn" data-rs-exact="exact" aria-pressed="false">1958</button>
      <button type="button" class="rs-exact-btn is-on" data-rs-exact="roughly" aria-pressed="true">Roughly 1958</button>
      <button type="button" class="rs-exact-btn" data-rs-exact="summer" aria-pressed="false">Summer 1958</button>
      <button type="button" class="rs-exact-btn" data-rs-exact="range" aria-pressed="false">1957&#8211;1959</button>
    </div>
    <div class="rs-clue" data-rs-clue><strong>Clue:</strong> Ingrid looks ~5 yrs (&#177;1 yr) &#8594; Roughly 1958</div>
    <button type="button" class="rs-save" data-rs-save>Save Roughly 1958</button>
  </div>
</div>`;
}

function roughSortScript() {
  return `<script>
(function(){
  document.querySelectorAll('[data-rough-sort-demo]').forEach(function(root){
    var born = 1953;
    var unit = 'years';
    var yearsVal = 5;
    var monthsVal = 9;
    var exact = 'roughly';
    var saved = false;

    var caption = root.querySelector('[data-rs-caption]');
    var fill = root.querySelector('[data-rs-fill]');
    var thumb = root.querySelector('[data-rs-thumb]');
    var range = root.querySelector('[data-rs-range]');
    var valEl = root.querySelector('[data-rs-val]');
    var readout = root.querySelector('[data-rs-readout]');
    var clue = root.querySelector('[data-rs-clue]');
    var saveBtn = root.querySelector('[data-rs-save]');
    var unitBtns = root.querySelectorAll('[data-rs-unit]');
    var exactBtns = root.querySelectorAll('[data-rs-exact]');

    function computeLabels(yr){
      return {
        exact: String(yr),
        roughly: 'Roughly ' + yr,
        summer: 'Summer ' + yr,
        range: (yr - 1) + '\\u2013' + (yr + 1)
      };
    }

    function update(){
      var min = unit === 'months' ? 0 : 2;
      var max = unit === 'months' ? 23 : 20;
      var cur = unit === 'months' ? monthsVal : yearsVal;
      var pct = ((cur - min) / (max - min)) * 100;
      var yr = unit === 'months' ? born + Math.floor(cur / 12) : born + cur;
      var ageText = unit === 'months' ? (cur + ' mo') : (cur + ' yrs');
      var labels = computeLabels(yr);
      var chosen = labels[exact] || labels.roughly;

      range.min = String(min);
      range.max = String(max);
      range.value = String(cur);
      fill.style.width = pct.toFixed(1) + '%';
      thumb.style.left = pct.toFixed(1) + '%';
      valEl.textContent = ageText;
      readout.innerHTML = '<strong>Ingrid</strong> at ' + ageText + ' \\u2192 <strong>' + yr + '</strong>';
      clue.innerHTML = '<strong>Clue:</strong> Ingrid looks ~' + ageText + ' (' + (unit === 'months' ? '\\u00b12 mo' : '\\u00b11 yr') + ') \\u2192 ' + chosen;
      caption.textContent = exact === 'roughly' ? ('Around ' + yr) : chosen;

      exactBtns.forEach(function(b){
        var k = b.getAttribute('data-rs-exact');
        b.textContent = labels[k];
        var on = k === exact;
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      unitBtns.forEach(function(b){
        var on = b.getAttribute('data-rs-unit') === unit;
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      if(saved){
        saveBtn.textContent = 'Saved \\u00b7 ' + chosen + ' (click to reset)';
        saveBtn.classList.add('is-saved');
      }else{
        saveBtn.textContent = 'Save ' + chosen;
        saveBtn.classList.remove('is-saved');
      }
    }

    root.querySelectorAll('[data-rs-step]').forEach(function(btn){
      btn.addEventListener('click', function(){
        var delta = Number(btn.getAttribute('data-rs-step') || 0);
        if(unit === 'months'){ monthsVal = Math.max(0, Math.min(23, monthsVal + delta)); }
        else { yearsVal = Math.max(2, Math.min(20, yearsVal + delta)); }
        saved = false;
        update();
      });
    });
    range.addEventListener('input', function(){
      var v = Number(range.value);
      if(unit === 'months') monthsVal = v;
      else yearsVal = v;
      saved = false;
      update();
    });
    unitBtns.forEach(function(btn){
      btn.addEventListener('click', function(){
        unit = btn.getAttribute('data-rs-unit');
        saved = false;
        update();
      });
    });
    exactBtns.forEach(function(btn){
      btn.addEventListener('click', function(){
        exact = btn.getAttribute('data-rs-exact');
        saved = false;
        update();
      });
    });
    saveBtn.addEventListener('click', function(){
      if(saved){
        unit = 'years'; yearsVal = 5; monthsVal = 9; exact = 'roughly'; saved = false;
      }else{
        saved = true;
      }
      update();
    });
    update();
  });
})();
</script>`;
}

// Minimal monochrome icons for editorial HTML/CSS schematics.
const ICON_LAPTOP = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M2 20h20"/></svg>`;
const ICON_SERVER = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="3" width="16" height="7" rx="2"/><rect x="4" y="14" width="16" height="7" rx="2"/><circle cx="8" cy="6.5" r="0.8" fill="currentColor"/><circle cx="8" cy="17.5" r="0.8" fill="currentColor"/></svg>`;
const ICON_LOCK = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>`;
const ICON_SWITCH = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="7" width="20" height="10" rx="5"/><circle cx="16" cy="12" r="3"/></svg>`;

function renderDuplicateDemoStage() {
  const copies = [
    {
      label: 'Phone (best)',
      kind: 'Sharpest original',
      path: '~/Photos/2019/IMG_4821.HEIC',
      spec: '4032 × 3024 · 4.2 MB',
      cls: 'is-best',
    },
    {
      label: 'Camera RAW',
      kind: 'Companion RAW',
      path: 'NAS/Trips/DSCF2104.RAF',
      spec: '6240 × 4160 · 31.8 MB',
      cls: '',
    },
    {
      label: 'Old laptop',
      kind: 'Exact copy',
      path: 'Old-MacBook/Pictures/IMG_4821.jpg',
      spec: '4032 × 3024 · 3.8 MB',
      cls: 'is-faded',
    },
    {
      label: 'Backup drive',
      kind: 'Exact copy',
      path: 'USB-Backup-2021/IMG_4821.jpg',
      spec: '4032 × 3024 · 3.8 MB',
      cls: '',
    },
    {
      label: 'From a chat',
      kind: 'Resized copy',
      path: 'Downloads/WA0014.jpg',
      spec: '1280 × 960 · 210 KB',
      cls: 'is-blur',
    },
    {
      label: 'Google Takeout',
      kind: 'Cloud export',
      path: 'Takeout/2019/IMG_4821 (1).jpg',
      spec: '4032 × 3024 · 3.8 MB',
      cls: '',
    },
  ];

  const cardsHtml = copies
    .map(
      (c, i) => `<figure class="dedup-tile ${c.cls}" data-dedup-idx="${i}">
        <div class="dedup-img-wrap">
          <img src="/img/friends-1100.webp" width="1100" height="733" alt="" loading="lazy">
          ${i === 0 ? '<span class="dedup-stack-badge" aria-hidden="true">&#215;6</span>' : ''}
        </div>
        <figcaption>
          <strong>${esc(c.label)}</strong>
          <span>${esc(c.kind)}</span>
        </figcaption>
      </figure>`,
    )
    .join('');

  const ledgerHtml = copies
    .map(
      (c, i) => `<li class="dedup-ledger-row${i === 0 ? ' is-primary' : ''}">
        <div class="dedup-ledger-main">
          <code>${esc(c.path)}</code>
          <span>${esc(c.spec)} &#183; ${esc(c.kind)}</span>
        </div>
        <span class="dedup-ledger-tag">${i === 0 ? 'Shown · Untouched' : 'Untouched'}</span>
      </li>`,
    )
    .join('');

  return `<div class="feature-visual dedup-stage" data-dedup-demo data-state="scattered">
  <div class="dedup-head">
    <div class="dedup-seg" role="group" aria-label="Duplicate resolution view">
      <button type="button" class="is-on" data-dedup-mode="scattered" aria-pressed="true">6 scattered copies</button>
      <button type="button" data-dedup-mode="grouped" aria-pressed="false">1 clean memory</button>
    </div>
    <span class="rs-try-pill" aria-hidden="true">Try it</span>
  </div>

  <div class="dedup-grid" data-dedup-grid>
    ${cardsHtml}
  </div>

  <div class="dedup-summary" data-dedup-summary hidden>
    <div class="dedup-summary-head">
      <strong>1 memory in your timeline</strong>
      <span class="dedup-safe-pill">All 6 originals untouched &#183; 0 deleted</span>
    </div>
    <ul class="dedup-ledger">${ledgerHtml}</ul>
  </div>

  <div class="dedup-foot">
    <span class="dedup-status" data-dedup-status>6 copies found across 5 folders &amp; drives</span>
    <button type="button" class="dedup-action" data-dedup-toggle>Group 6 copies into 1 memory</button>
  </div>
</div>`;
}

function duplicateDemoScript() {
  return `<script>
(function(){
  document.querySelectorAll('[data-dedup-demo]').forEach(function(root){
    var state = 'scattered';
    var modeBtns = root.querySelectorAll('[data-dedup-mode]');
    var toggleBtn = root.querySelector('[data-dedup-toggle]');
    var summary = root.querySelector('[data-dedup-summary]');
    var status = root.querySelector('[data-dedup-status]');

    function render(){
      var grouped = state === 'grouped';
      root.setAttribute('data-state', state);
      summary.hidden = !grouped;
      modeBtns.forEach(function(b){
        var on = b.getAttribute('data-dedup-mode') === state;
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      if(grouped){
        status.textContent = 'Showing sharpest version (Phone · 4032 × 3024)';
        toggleBtn.textContent = 'Show all 6 scattered copies';
      }else{
        status.textContent = '6 copies found across 5 folders & drives';
        toggleBtn.textContent = 'Group 6 copies into 1 memory';
      }
    }

    modeBtns.forEach(function(b){
      b.addEventListener('click', function(){
        state = b.getAttribute('data-dedup-mode') || 'scattered';
        render();
      });
    });
    toggleBtn.addEventListener('click', function(){
      state = state === 'grouped' ? 'scattered' : 'grouped';
      render();
    });
    render();
  });
})();
</script>`;
}

function renderStackSliderStage() {
  const frames = [
    {
      id: 'castle-1',
      src: '/img/scotland/02-edinburgh-castle.webp',
      title: 'Edinburgh Castle',
      time: '14:12:01',
      minHideLevel: 99,
      cls: '',
      badges: { 1: 3, 2: 3, 3: 3, 4: 7 },
      notes: { 0: 'Frame 1 of 3', 1: '3 in a burst', 2: '3 in a burst', 3: '3 in a burst', 4: '7 of one scene' },
    },
    {
      id: 'castle-2',
      src: '/img/scotland/02-edinburgh-castle.webp',
      title: 'Castle (burst 2)',
      time: '14:12:02',
      minHideLevel: 1,
      cls: 'is-crop-a',
      badges: {},
      notes: { 0: 'Frame 2 of 3' },
    },
    {
      id: 'castle-3',
      src: '/img/scotland/02-edinburgh-castle.webp',
      title: 'Castle (burst 3)',
      time: '14:12:03',
      minHideLevel: 1,
      cls: 'is-crop-b',
      badges: {},
      notes: { 0: 'Frame 3 of 3' },
    },
    {
      id: 'couple-1',
      src: '/img/scotland/02b-edinburgh-travelers.webp',
      title: 'Jonas & Ida',
      time: '14:34:10',
      minHideLevel: 4,
      cls: '',
      badges: { 2: 2, 3: 2 },
      notes: { 0: 'Take 1 · sharp', 1: 'Take 1 · sharp', 2: '2 in same moment', 3: '2 in same moment' },
    },
    {
      id: 'couple-2',
      src: '/img/scotland/02b-edinburgh-travelers.webp',
      title: 'Jonas & Ida (take 2)',
      time: '14:34:14',
      minHideLevel: 2,
      cls: 'is-crop-c',
      badges: {},
      notes: { 0: '4 sec later', 1: '4 sec later' },
    },
    {
      id: 'mile-1',
      src: '/img/scotland/03-royal-mile.webp',
      title: 'Royal Mile',
      time: '14:49:20',
      minHideLevel: 4,
      cls: '',
      badges: { 3: 2 },
      notes: { 0: 'Street view', 1: 'Street view', 2: 'Street view', 3: '2 look-alikes' },
    },
    {
      id: 'mile-2',
      src: '/img/scotland/12-edinburgh-park.webp',
      title: 'Old Town angle',
      time: '14:52:08',
      minHideLevel: 3,
      cls: '',
      badges: {},
      notes: { 0: 'Similar angle', 1: 'Similar angle', 2: 'Similar angle' },
    },
    {
      id: 'dinner',
      src: '/img/scotland/04-fish-chips.webp',
      title: 'Fish & chips',
      time: '18:15:40',
      minHideLevel: 99,
      cls: '',
      badges: {},
      notes: { 0: 'Separate scene', 1: 'Separate scene', 2: 'Separate scene', 3: 'Separate scene', 4: 'Separate scene' },
    },
  ];

  const tilesHtml = frames
    .map(
      (f) => `<figure class="stack-tile ${f.cls}" data-stack-tile data-hide-at="${f.minHideLevel}" data-badges='${JSON.stringify(f.badges)}' data-notes='${JSON.stringify(f.notes)}'>
        <div class="stack-img-wrap">
          <img src="${f.src}" width="720" height="480" alt="" loading="lazy">
          <span class="stack-count-badge" data-stack-badge hidden></span>
        </div>
        <figcaption>
          <strong>${esc(f.title)}</strong>
          <span data-stack-note>${esc(f.notes[2] || f.time)}</span>
        </figcaption>
      </figure>`,
    )
    .join('');

  return `<div class="feature-visual stack-stage" data-stack-demo>
  <div class="stack-head">
    <div>
      <div class="stack-title-row">
        <strong>Stack slider</strong>
        <span class="stack-level-pill" data-stack-pill>Moments &#183; Default</span>
      </div>
      <p class="stack-tip" data-stack-tip>Near-simultaneous frames of one moment shown as one tile.</p>
    </div>
    <span class="rs-try-pill" aria-hidden="true">Try it</span>
  </div>

  <div class="stack-slider-wrap">
    <div class="stack-track">
      <div class="stack-track-fill" data-stack-fill style="width:50%"></div>
      <div class="stack-track-thumb" data-stack-thumb style="left:50%"></div>
      <input class="stack-range" type="range" min="0" max="4" step="1" value="2" data-stack-range aria-label="Similarity stack level">
    </div>
    <div class="stack-steps" role="group" aria-label="Stack level steps">
      <button type="button" data-stack-step="0" aria-pressed="false">Photos</button>
      <button type="button" data-stack-step="1" aria-pressed="false">Bursts</button>
      <button type="button" class="is-on" data-stack-step="2" aria-pressed="true">Moments</button>
      <button type="button" data-stack-step="3" aria-pressed="false">Look-alikes</button>
      <button type="button" data-stack-step="4" aria-pressed="false">Scenes</button>
    </div>
  </div>

  <div class="stack-grid" data-stack-grid>
    ${tilesHtml}
  </div>

  <div class="stack-foot">
    <span data-stack-summary><strong>5 tiles</strong> shown for <strong>8 distinct photos</strong></span>
    <span>Live view control &#183; 0 files merged or deleted</span>
  </div>
</div>`;
}

function stackSliderScript() {
  return `<script>
(function(){
  var LEVELS = [
    { label: 'Photos', pill: 'Photos · Unstacked', tip: 'Every photo shown on its own (unstacked).' },
    { label: 'Bursts', pill: 'Bursts', tip: 'Camera bursts shown as one tile.' },
    { label: 'Moments', pill: 'Moments · Default', tip: 'Near-simultaneous frames of one moment shown as one tile.' },
    { label: 'Look-alikes', pill: 'Look-alikes', tip: 'Visually similar reframes and exposures shown as one tile.' },
    { label: 'Scenes', pill: 'Scenes', tip: 'Broader related scenes shown as one tile.' }
  ];

  document.querySelectorAll('[data-stack-demo]').forEach(function(root){
    var level = 2;
    var range = root.querySelector('[data-stack-range]');
    var fill = root.querySelector('[data-stack-fill]');
    var thumb = root.querySelector('[data-stack-thumb]');
    var pill = root.querySelector('[data-stack-pill]');
    var tip = root.querySelector('[data-stack-tip]');
    var summary = root.querySelector('[data-stack-summary]');
    var stepBtns = root.querySelectorAll('[data-stack-step]');
    var tiles = root.querySelectorAll('[data-stack-tile]');

    function render(){
      var meta = LEVELS[level] || LEVELS[2];
      var pct = (level / 4) * 100;
      range.value = String(level);
      fill.style.width = pct + '%';
      thumb.style.left = pct + '%';
      pill.textContent = meta.pill;
      tip.textContent = meta.tip;

      stepBtns.forEach(function(b){
        var idx = Number(b.getAttribute('data-stack-step'));
        var on = idx === level;
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });

      var shown = 0;
      tiles.forEach(function(tile){
        var hideAt = Number(tile.getAttribute('data-hide-at'));
        var hidden = level >= hideAt;
        tile.hidden = hidden;
        if(!hidden){
          shown++;
          var badges = JSON.parse(tile.getAttribute('data-badges') || '{}');
          var notes = JSON.parse(tile.getAttribute('data-notes') || '{}');
          var cnt = badges[String(level)] || 0;
          var badgeEl = tile.querySelector('[data-stack-badge]');
          var noteEl = tile.querySelector('[data-stack-note]');
          if(cnt > 1){
            badgeEl.textContent = '\\u00d7' + cnt;
            badgeEl.hidden = false;
            tile.classList.add('is-stacked');
          }else{
            badgeEl.hidden = true;
            tile.classList.remove('is-stacked');
          }
          if(noteEl && notes[String(level)]){
            noteEl.textContent = notes[String(level)];
          }
        }
      });

      summary.innerHTML = '<strong>' + shown + (shown === 1 ? ' tile' : ' tiles') + '</strong> shown for <strong>8 distinct photos</strong>';
    }

    range.addEventListener('input', function(){
      level = Number(range.value);
      render();
    });
    stepBtns.forEach(function(b){
      b.addEventListener('click', function(){
        level = Number(b.getAttribute('data-stack-step'));
        render();
      });
    });
    render();
  });
})();
</script>`;
}

// ---------------------------------------------------------------------------
// PAGE 1: / (Overview — Photo Story & Emotional Connection First)
// ---------------------------------------------------------------------------
export function pageHome(releases) {
  const versionTag = esc(releases.tag);
  const channelLabel = releases.prerelease || releases.channel === 'beta' ? 'Beta' : 'Release';

  return layout({
    title: 'Minnex — A lifetime of photos, finally together',
    description:
      'Old hard drives, forgotten phones, cloud exports, and boxes of family prints. Minnex Photos brings them into one private timeline on your own computers without modifying a single original.',
    current: '/',
    canonicalPath: '/',
    ogTitle: 'Minnex — A lifetime of photos, finally together',
    ogDescription:
      'Old drives, forgotten phones, cloud exports, and boxes of family prints. Organized locally on your own computers without changing a single original file.',
    ogImage: 'og-home.png',
    ogImageAlt:
      'Minnex wordmark and local app suite preview showing minnex.photos alongside upcoming private apps on warm parchment.',
    jsonLd: [jsonLdOrganization(), jsonLdWebSite()],
    extraScripts: `${roughSortScript()}${duplicateDemoScript()}${stackSliderScript()}`,
    body: `
<section class="hero hero-home">
  <div class="pills">
    <span class="pill pill-photos"><span class="pill-dot" aria-hidden="true"></span><span>${B_PHOTOS} &#183; ${channelLabel} ${versionTag}</span></span>
    <span class="pill"><span class="pill-dot" aria-hidden="true"></span><span>macOS &#183; Windows &#183; Linux</span></span>
  </div>
  <h1>A lifetime of photos. Finally together.</h1>
  <p class="lede">Old hard drives, forgotten phones, cloud exports, and a shoebox of prints from your parents. ${B_PHOTOS} brings them into one fast, private timeline on your own computers&#8212;without moving or changing a single original file.</p>
  <div class="actions">
    <a class="btn btn-primary" href="/download/"><span>Download ${B_PHOTOS} ${versionTag}</span></a>
    <a class="btn btn-secondary" href="/photos/"><span>Explore ${B_PHOTOS}</span></a>
  </div>
  <p class="hero-trust-line">Free &amp; open source &#183; No account required &#183; No subscriptions &#183; No tracking</p>
</section>

<section class="mess-band mess-band-lead" aria-label="Why we built Minnex Photos">
  <figure class="mess-band-photo">
    <img
      src="/img/prints.webp"
      width="1500"
      height="993"
      decoding="async"
      alt="Two hands holding an old black and white print of a child above a table covered in family photographs"
    >
  </figure>
  <div class="mess-band-copy">
    <h2>Our photos were a mess</h2>
    <p>Old phones, external drives, a NAS, cloud exports from Google Photos or Dropbox, and a shoebox of prints from our parents. The same photo sat in five folders and we did not dare delete any of them. One camera had the wrong clock for a whole summer, and nobody wrote down who was in the old scans.</p>
    <p>Do you have the same mess yourself? That is why we built ${B_PHOTOS}: point it at your existing folders and drives, and your library appears in the right order while every original file stays untouched.</p>
  </div>
</section>

<section class="section" id="what-it-does">
  <div class="section-head">
    <h2>What ${B_PHOTOS} does for you</h2>
    <p>Practical tools for real archives, turning decades of scattered files into memories you can actually revisit.</p>
  </div>

  <div class="showcase-list">
    <article class="feature-pair feature-pair-flip">
      ${renderRoughSort1958Stage()}
      <div class="feature-copy">
        <h3>Old prints &amp; scans get a date</h3>
        <p>Scan the box of paper prints or import undated family photos. In Rough sort, tell Minnex who is in the picture and roughly how old they look (in months for babies, or years for children and adults), and Minnex calculates the year from their birthday.</p>
        <p>&#8220;Around 1958&#8221; is an honest date when that is all you know, and local age clues help catch wrong file dates automatically. Try adjusting Ingrid&#8217;s age right in the card.</p>
      </div>
    </article>

    <article class="feature-stacked">
      <div class="feature-copy" style="margin-bottom:22px;">
        <h3>Context beyond time and GPS</h3>
        <p>A camera only saves a timestamp and maybe a pin on a map. Minnex traces how you moved from place to place, links who was there, records the weather of the day, and turns scattered folders into chapters you remember.</p>
      </div>
      ${mockDayHops()}
    </article>

    <article class="feature-pair feature-pair-even">
      ${renderDuplicateDemoStage()}
      <div class="feature-copy">
        <h3>One clean memory, not six scattered copies</h3>
        <p>First, copy deduplication handles <em>copies of the exact same photo</em>&#8212;exact duplicates, companion RAW+JPEG pairs, Live Photo clips, cloud exports, and resized chat copies&#8212;showing the sharpest file while keeping all originals untouched on disk.</p>
        <p>Click <strong>Group 6 copies into 1 memory</strong> to see all six paths stay safe with zero files deleted.</p>
      </div>
    </article>

    <article class="feature-stacked" id="stack-slider-demo">
      <div class="feature-copy" style="margin-bottom:22px;">
        <h3>Distinct shots stay separate&#8212;unless you fold them with the Stack slider</h3>
        <p>Similar photos, camera bursts, and multiple takes are <em>not</em> treated as duplicates. A live <strong>Stack slider</strong> lets you choose how tightly to fold your view&#8212;from every single photo on its own, to bursts, moments, look-alikes, or whole scenes&#8212;with the sharpest open-eyed frame automatically on top.</p>
      </div>
      ${renderStackSliderStage()}
    </article>

    <article class="feature-stacked">
      <div class="feature-copy" style="margin-bottom:22px;">
        <h3>People, families &amp; homes across decades</h3>
        <p>Map your family across generations, follow how social circles overlap through different seasons of your life, and record where you have lived so everyday photos at home stay separate from trips and excursions.</p>
      </div>
      <div class="dual-screens dual-screens-balanced">
        ${mockFamilyTree()}
        ${mockHomesTimeline()}
      </div>
      <div style="margin-top:18px;">
        ${mockSocialCircles()}
      </div>
    </article>
  </div>
</section>

<section class="section" id="built-for-a-lifetime">
  <div class="section-head">
    <h2>Built to hold a lifetime on your own computers</h2>
  </div>
  <div class="pillar-grid">
    <article class="pillar-card">
      <h3>Local, zero cloud, untouched originals</h3>
      <p>No accounts, no cloud sync, no tracking, and zero changes to your original photo folders.</p>
    </article>
    <article class="pillar-card">
      <h3>Every format you have shot</h3>
      <p>Supports every photo, RAW, and video format you have heard of, plus over a hundred more including 1,200+ camera RAW models. <a href="/formats/">Browse the full format list &#8594;</a></p>
    </article>
    <article class="pillar-card">
      <h3>Offline street &amp; trail maps</h3>
      <p>Explore places, trips, and routes on detailed Protomaps and Nordic trail maps with zero online tile tracking.</p>
    </article>
    <article class="pillar-card">
      <h3>Practical imports from day one</h3>
      <p>Bring in Apple Photos exports (via osxphotos), Google Takeout, external drives, NAS shares, PhotoSync, Syncthing, and GPX workout tracks.</p>
    </article>
    <article class="pillar-card">
      <h3>Fast at any archive size</h3>
      <p>Scrub smoothly across tens of thousands or over one million files, with pause and resume at any moment.</p>
    </article>
    <article class="pillar-card">
      <h3>Uses hardware you already own</h3>
      <p>Runs well on one laptop CPU, and optionally pairs a home desktop or GPU over LAN whenever you want extra speed.</p>
    </article>
  </div>
  <div class="section-links">
    <a class="text-link" href="/photos/">Explore ${B_PHOTOS} &#8594;</a>
    <a class="text-link" href="/download/">Download ${versionTag} &#8594;</a>
    <a class="text-link" href="/guides/">Guides &amp; workflows &#8594;</a>
    <a class="text-link" href="/faq/">FAQ &#8594;</a>
    <a class="text-link" href="/privacy/">Privacy &amp; Data &#8594;</a>
  </div>
</section>

<section class="section" id="distance-and-node">
  <div class="section-head">
    <h2>Smart without the cloud</h2>
    <p>Two local engines work together behind ${B_PHOTOS}, both running entirely on your own hardware.</p>
  </div>
  <div class="concept-split">
    <article class="concept-panel">
      <h3>Minnex Brain</h3>
      <p>Most photo apps only compare pixels, so they miss the photo taken ten seconds later from across the table or on a friend&#8217;s phone. Minnex learns nearness across time, place, faces, weather, trips, and relationships.</p>
      <p>Related photos group naturally, making face suggestions sharper, placing untagged photos accurately, and surfacing related moments from the same day.</p>
      <a class="text-link" href="/photos/">See how ${B_PHOTOS} works &#8594;</a>
    </article>
    <article class="concept-panel">
      <h3>${B_NODE}</h3>
      <p>${B_NODE} is the local AI engine that powers face recognition, age clues, visual search, text reading (OCR), and meal tagging on your own machine with zero uploads and zero monthly fees.</p>
      <p>It runs automatically inside ${B_PHOTOS} on a single laptop. When importing a large archive, you can optionally pair a faster desktop or GPU computer on your home network to finish indexing faster.</p>
      <a class="text-link" href="/node/">Explore ${B_NODE} &amp; local AI &#8594;</a>
    </article>
  </div>
</section>

<section class="section" id="the-minnex-suite">
  <div class="section-head">
    <h2>Minnex is your digital self</h2>
    <p>${B_PHOTOS} is the first app in a growing suite of private, local-first tools built around your own files and open SQLite schemas.</p>
  </div>

  <div class="suite-showcase" aria-label="The Minnex Suite">
    <svg class="suite-route-svg" viewBox="0 0 1160 36" preserveAspectRatio="none" aria-hidden="true">
      <path class="suite-route-path" pathLength="1" d="M 48 26 C 240 6, 420 30, 580 18 C 740 6, 920 28, 1112 18"/>
    </svg>
    <div class="suite-grid">
      <article class="suite-featured">
        <div>
          <div class="suite-featured-head">
            ${minnexPhotosTile(72, 'app-tile-svg app-tile-lg')}
            <div>
              <h3>${B_PHOTOS}</h3>
              <span class="pill pill-photos"><span class="pill-dot" aria-hidden="true"></span>${channelLabel} &#183; ${versionTag}</span>
            </div>
          </div>
          <p class="suite-featured-copy">Available now for macOS, Windows, and Linux&#8212;built for personal photo and video libraries of any size, reading your drives right where they sit.</p>
        </div>
        <div class="suite-links">
          <a class="text-link" href="/photos/">Explore ${B_PHOTOS} &#8594;</a>
          <a class="text-link" href="/download/">Download ${versionTag} &#8594;</a>
        </div>
      </article>

      <aside class="suite-companions">
        <h3>More coming&#8230;</h3>
        <div class="suite-dock" role="group" aria-label="Upcoming Minnex apps">
          ${siblingTilesHtml()}
        </div>
        <p class="suite-caption">Every Minnex app works on its own. Install more than one on your computer and they share local context to improve search and suggestions, still completely private with zero cloud accounts.</p>
      </aside>
    </div>
  </div>
</section>

<section class="section" id="name-and-lineage">
  <div class="origin-card">
    <div class="origin-visual">
      ${annotatedMarkDiagram()}
    </div>
    <div>
      <h2>Minnex <span class="pronounce">[&#712;m&#618;n.n&#603;ks]</span></h2>
      <p><strong>Minnex</strong> joins Norwegian <strong><em lang="no">minne</em></strong> (memory, double <em>n</em>) with Vannevar Bush&#8217;s 1945 <strong><em>memex</em></strong>, his vision in <em>As We May Think</em> of a personal desk machine holding a lifetime of records linked by associative trails instead of folders.</p>
      <p>That idea shapes the software and its mark: private tools on your own machines, tracing one line from a file through an associative loop as a memory.</p>
    </div>
  </div>
</section>
`,
  });
}

// ---------------------------------------------------------------------------
// PAGE 2: /photos/ (minnex.photos — Clean Human-First Feature Showcase)
// ---------------------------------------------------------------------------
export function pagePhotos(releases) {
  const versionTag = esc(releases.tag);
  const channelLabel = releases.prerelease || releases.channel === 'beta' ? 'Beta' : 'Release';

  return layout({
    title: `Minnex Photos (${channelLabel}) | Minnex`,
    description:
      'Organize decades of photos, scans, duplicates, people, trips, and offline maps on your own computers without ever modifying your original files.',
    current: '/photos/',
    canonicalPath: '/photos/',
    ogTitle: `minnex.photos (${channelLabel}) | Local photo and video library`,
    ogDescription:
      'Reads your folders strictly read-only. Offline maps, local AI, people, trips, and over one million items on your own computer.',
    ogImage: 'og-photos.png',
    ogImageAlt:
      'minnex.photos card reading Every photo, place, and person. Organized locally. Beside framed vintage prints and Scottish travel photographs.',
    jsonLd: [
      jsonLdSoftwareApp(releases, '/photos/'),
      jsonLdBreadcrumbs([
        { label: 'Overview', href: '/' },
        { label: 'minnex.photos', href: '/photos/' },
      ]),
    ],
    extraScripts: roughSortScript(),
    body: `
<section class="hero">
  <div class="hero-app">
    ${minnexPhotosTile(72, 'app-tile-svg app-tile-lg')}
    <div class="hero-app-meta">
      <span class="hero-app-name">${B_PHOTOS}</span>
      <span class="pill pill-photos"><span class="pill-dot" aria-hidden="true"></span>${channelLabel} &#183; ${versionTag}</span>
    </div>
  </div>
  <h1>Every photo, copy, place, and person, organized without touching your files.</h1>
  <p class="lede">Point ${B_PHOTOS} at your drives, NAS shares, or exports. It brings decades of memories into one fast, private timeline on your own computer.</p>
  <div class="actions">
    <a class="btn btn-primary" href="/download/">Download ${versionTag}</a>
    <a class="btn btn-secondary" href="/photos/guides/">Guides</a>
    <a class="btn btn-secondary" href="/photos/faq/">FAQ</a>
  </div>
  <p class="hero-trust-line">Free &amp; open source &#183; No account required &#183; No subscriptions &#183; No tracking</p>
</section>

<section class="section" id="workflows">
  <div class="section-head">
    <h2>Six ways ${B_PHOTOS} brings order to a lifetime of photos</h2>
    <p>Source drives remain strictly read-only. Every date fix, name, or cleanup can be undone in a single click.</p>
  </div>

  <div class="showcase-list">
    <article class="feature-stacked" id="workflow-facets">
      <div class="feature-copy" style="margin-bottom:22px;">
        <span class="workflow-step">01 / BROWSE &amp; SLICE IN MILLISECONDS</span>
        <h3>Explore all your photos and videos by year, person, place, color, weather, or lens</h3>
        <p>Built for libraries with over one million items. Keep your existing folder structure on external drives and NAS shares, or bring in Apple Photos exports (via <code>osxphotos</code>), Google Takeout, PhotoSync, Syncthing, and GPX workout tracks. ${B_PHOTOS} supports every photo, RAW, and video format you have heard of, plus over a hundred more including 1,200+ camera RAW models (<a href="/formats/">see full format list</a>), while visual facets narrow decades down to a single afternoon in two clicks.</p>
      </div>
      ${mockFacetsBar()}
    </article>

    <article class="feature-stacked" id="workflow-trips">
      <div class="feature-copy" style="margin-bottom:22px;">
        <span class="workflow-step">02 / TRIPS, DAY HOPS &amp; OFFLINE MAPS</span>
        <h3>Trips appear automatically, complete with route maps and daily chapters</h3>
        <p>Tell Minnex where you have lived over the years. Everyday photos taken at home stay grouped as ordinary days, while time away becomes a trip with distance travelled, weather, daily travel hops, and detailed offline maps.</p>
      </div>
      ${mockTripView()}
      <div class="dual-screens dual-screens-balanced" style="margin-top:18px;">
        ${mockHomesTimeline()}
        <figure class="app-frame">
          <img
            src="/img/app-map.webp"
            width="957"
            height="572"
            loading="lazy"
            alt="Offline map view in Minnex Photos showing clustered photos across Iceland, Norway, Sweden, and Svalbard"
          >
          <figcaption>Offline maps built on Protomaps, OpenStreetMap, and Kartverket with zero online tile tracking.</figcaption>
        </figure>
      </div>
    </article>

    <article class="feature-stacked" id="workflow-places">
      <div class="feature-copy" style="margin-bottom:22px;">
        <span class="workflow-step">03 / SMART PLACE MATCHING &amp; FULL PROOF</span>
        <h3>Lost places found with clear evidence, and every conflicting date inspectable</h3>
        <p>Old cameras rarely had GPS, and copied files often disagree on timestamps. Minnex combines photos taken minutes before, visual similarity, and same-day context to suggest exact places and show <em>why</em> each spot fits, while <em>Metadata sources</em> lets you inspect every conflicting file date alongside apparent ages.</p>
      </div>
      ${mockWhyHere()}
      <div style="margin-top:18px;">
        ${mockMetadataSources()}
      </div>
    </article>

    <article class="feature-stacked" id="workflow-people">
      <div class="feature-copy" style="margin-bottom:22px;">
        <span class="workflow-step">04 / PEOPLE, FAMILY TREE &amp; SOCIAL CIRCLES</span>
        <h3>Name only people you know, then explore family generations and circles</h3>
        <p>Smart suggestions rank likely matches using trip context, co-occurrence, family, and circles, while strangers in the background can be ignored in a single click. Connect parents, partners, and children into a four-generation family tree and see how social circles overlap over time.</p>
      </div>
      <div class="dual-screens dual-screens-balanced">
        ${mockFaceNaming()}
        ${mockFamilyTree()}
      </div>
      <div style="margin-top:18px;">
        ${mockSocialCircles()}
      </div>
    </article>

    <article class="feature-pair feature-pair-flip" id="workflow-rough-sort">
      ${renderRoughSort1958Stage()}
      <div class="feature-copy">
        <span class="workflow-step">05 / ROUGH SORT</span>
        <h3>Date shoebox prints &amp; shared scans in Rough sort</h3>
        <p>Undated scans and social media saves appear in Rough sort, grouped by scan batch so you can date a whole stack at once.</p>
        <p>Pick a person and slide their apparent age (in months for babies, or years for children and adults) and save as exact or approximate as you know: <em>1958</em>, <em>Roughly 1958</em>, or <em>1957&#8211;1959</em>.</p>
      </div>
    </article>

    <article class="feature-pair" id="workflow-node">
      <figure class="feature-visual app-frame">
        <img
          src="/img/app-ai-models.png"
          width="1554"
          height="1196"
          loading="lazy"
          alt="Settings AI and models screen in Minnex Photos showing optional local packs for visual search, face and pet recognition, high-precision face age, offline maps, OCR, and food recognition"
        >
        <figcaption>Optional local AI and map features: install only what you want, and remove anytime while keeping your catalog.</figcaption>
      </figure>
      <div class="feature-copy">
        <span class="workflow-step">06 / LOCAL AI WITH MINNEX NODE</span>
        <h3>Automatic on one laptop, faster across your home LAN</h3>
        <p>${B_NODE} comes bundled inside ${B_PHOTOS} and handles visual search, face and pet grouping, face age clues, text search (OCR), and meal tagging right on your own computer.</p>
        <p>Need to index a huge archive faster? Pair a desktop computer or GPU on your home Wi-Fi or Ethernet to process batches over encrypted local LAN and stop immediately when you click Pause.</p>
        <div class="section-links" style="margin-top:16px;">
          <a class="text-link" href="/node/">Explore ${B_NODE} &#8594;</a>
          <a class="text-link" href="/node/guides/compute-pool/">Compute Pool guide &#8594;</a>
          <a class="text-link" href="/download/">Download ${versionTag} &#8594;</a>
        </div>
      </div>
    </article>
  </div>
</section>

<section class="section">
  <div class="guide-future-band">
    <div>
      <h2>Practical guides &amp; common questions</h2>
      <p>Sync iPhones and Android phones to your own drives, export Apple Photos with <code>osxphotos</code>, archive Strava or Garmin routes, share over Tailscale, or run headless on Linux.</p>
    </div>
    <div class="section-links" style="margin-top:0;">
      <a class="text-link" href="/photos/guides/">${B_PHOTOS} guides &#8594;</a>
      <a class="text-link" href="/photos/faq/">${B_PHOTOS} FAQ &#8594;</a>
      <a class="text-link" href="/formats/">Supported formats &#8594;</a>
    </div>
  </div>
</section>
`,
  });
}

// ---------------------------------------------------------------------------
// PAGE 3: /node/ (minnex.node & Local AI — Capability-Focused, Editorial Schematic)
// ---------------------------------------------------------------------------
export function pageNode(releases, nodeReleases = null) {
  const nodeTag = nodeReleases?.tag ? esc(nodeReleases.tag) : '';
  const nodeJsonLd = jsonLdNodeSoftwareApp(nodeReleases, '/node/');
  return layout({
    title: 'Minnex Node & Local AI | Minnex',
    description:
      'Minnex Node runs local AI features and offline vector maps on your own computers, with optional encrypted home LAN acceleration and standalone installers for GPU workstations and Linux servers.',
    current: '/node/',
    canonicalPath: '/node/',
    ogTitle: 'minnex.node | Local AI, offline maps, and home network speed',
    ogDescription:
      'Visual search, faces, age clues, OCR, and offline vector maps on your own hardware, with standalone installers for GPU workstations and Linux servers.',
    ogImage: 'og-node.png',
    ogImageAlt:
      'minnex.node card showing local AI and offline vector maps with an encrypted LAN diagram connecting a laptop and a home GPU or server.',
    jsonLd: [
      ...(nodeJsonLd ? [nodeJsonLd] : []),
      jsonLdBreadcrumbs([
        { label: 'Overview', href: '/' },
        { label: 'minnex.node', href: '/node/' },
      ]),
    ],
    body: `
<section class="hero">
  <div class="pills">
    <span class="pill"><span class="pill-dot" aria-hidden="true"></span>100% Local AI</span>
    <span class="pill"><span class="pill-dot" aria-hidden="true"></span>Offline vector maps</span>
    <span class="pill"><span class="pill-dot" aria-hidden="true"></span>Optional LAN boost</span>
  </div>
  <h1>Local AI, offline maps, and home network speed.</h1>
  <p class="lede">${B_NODE} is the local engine that runs visual search, face and pet grouping, age clues, text reading, and offline maps on your own hardware. It comes bundled inside ${B_PHOTOS} and is also available as a lightweight standalone service for dedicated GPU workstations or Linux servers.</p>
  <div class="actions">
    <a class="btn btn-primary" href="/download/#minnex-node"><span>Download standalone ${B_NODE}${nodeTag ? ` ${nodeTag}` : ''}</span></a>
    <a class="btn btn-secondary" href="/node/guides/compute-pool/">Compute Pool guide</a>
  </div>
</section>

<section class="section" id="how-node-works">
  <div class="feature-pair">
    <figure class="feature-visual app-frame">
      <img
        src="/img/app-ai-models.png"
        width="1554"
        height="1196"
        loading="lazy"
        alt="Minnex Photos AI and models settings listing optional local AI features and regional offline maps"
      >
      <figcaption>Turn individual local AI features and map regions on or off directly inside ${B_PHOTOS}.</figcaption>
    </figure>
    <div class="feature-copy">
      <h2>Automatic on one machine. Faster across your home LAN.</h2>
      <p>You never have to set up a server to use Minnex. Every desktop install of ${B_PHOTOS} includes a local ${B_NODE} runtime built to run smoothly on everyday laptop CPUs and Apple Silicon.</p>
      <p>When importing decades of archives, you can optionally install standalone ${B_NODE} (without desktop apps) on a second desktop, GPU workstation, or Linux server, or pair another computer that already has ${B_PHOTOS}. ${B_NODE} sends only encrypted thumbnail batches over your LAN or Tailscale and stops immediately whenever you pause.</p>
      <div class="section-links" style="margin-top:16px;">
        <a class="text-link" href="/download/#minnex-node">Download standalone ${B_NODE} &#8594;</a>
        <a class="text-link" href="/node/guides/compute-pool/">Compute Pool setup guide &#8594;</a>
        <a class="text-link" href="https://github.com/ZarK/minnex.node" rel="noopener">${B_NODE} on GitHub &#8594;</a>
        <a class="text-link" href="https://github.com/Minnexapp/model-packs" rel="noopener">Model &amp; map packs &#8594;</a>
      </div>
    </div>
  </div>
</section>

<section class="section" id="compute-setup">
  <div class="section-head">
    <h2>One computer standalone, or paired across your home network</h2>
    <p>Start on a single laptop with zero configuration. Add another machine on your local network only if you want extra speed for large imports.</p>
  </div>

  <div class="schematic" aria-label="Comparison of standalone computer mode and optional home LAN compute helper">
    <div class="schematic-flow">
      <article class="schematic-node">
        <div class="schematic-node-head">
          <div class="schematic-icon">${ICON_LAPTOP}</div>
          <div>
            <div class="schematic-eyebrow">Works standalone</div>
            <h3>Your primary computer</h3>
          </div>
        </div>
        <p>Runs ${B_PHOTOS} and its bundled ${B_NODE} locally on CPU or Apple Silicon.</p>
        <ul class="schematic-list">
          <li>Reads your drives and NAS folders strictly read-only</li>
          <li>Stores your catalog and edits locally in <code>~/Minnex</code></li>
          <li>Handles everyday browsing, search, faces, and offline maps on its own</li>
        </ul>
      </article>

      <div class="schematic-bridge" aria-label="Encrypted home LAN bridge">
        <span class="schematic-bridge-tag">Encrypted LAN &#183; TLS 1.3</span>
        <div class="schematic-bridge-line" aria-hidden="true"></div>
        <span class="schematic-bridge-sub">QR or pairing code &#183; zero cloud relay</span>
      </div>

      <article class="schematic-node">
        <div class="schematic-node-head">
          <div class="schematic-icon">${ICON_SERVER}</div>
          <div>
            <div class="schematic-eyebrow">Optional LAN helper</div>
            <h3>Desktop GPU or home server</h3>
          </div>
        </div>
        <p>Run standalone ${B_NODE} (no desktop app required) or ${B_PHOTOS} over home Wi-Fi, Ethernet, or Tailscale to speed up large imports.</p>
        <ul class="schematic-list">
          <li>Receives resized preview batches only, never copies source folders</li>
          <li>Accelerates heavy visual, face, age, and text passes on GPU or desktop CPU</li>
          <li>Stops and releases hardware the instant you click Pause</li>
        </ul>
      </article>
    </div>
  </div>
</section>

<section class="section" id="local-capabilities">
  <div class="section-head">
    <h2>Choose only the local capabilities you want</h2>
    <p>Every local AI feature and offline map region is optional. Choose <strong>Minimal (0 MB)</strong> for pure file and metadata browsing, <strong>Recommended</strong> for everyday search, people, and world maps, or <strong>Full</strong> for complete regional street and trail detail. Removing any feature keeps all existing tags, faces, and places in your catalog.</p>
  </div>

  <div class="capability-grid">
    <article class="capability-card">
      <h3>Visual search &amp; duplicates</h3>
      <p>Search your archive in plain language by scene, object, or season, find visually similar shots, collapse resized chat copies into one entry, and keep sensitive photos out of casual browsing.</p>
    </article>
    <article class="capability-card">
      <h3>People, pets &amp; age clues</h3>
      <p>Group recurring faces and pets privately on your computer, pick sharp open-eyed frames as stack covers, and estimate apparent ages to help date vintage scans and spot wrong camera clocks.</p>
    </article>
    <article class="capability-card">
      <h3>Text inside photos (OCR) &amp; meals</h3>
      <p>Search and copy readable text from signs, receipts, documents, and handwritten notes, detect rotated scans automatically, and tag meals locally.</p>
    </article>
    <article class="capability-card">
      <h3>Offline maps &amp; trails</h3>
      <p>Render smooth vector maps, place titles, time zones, addresses, peaks, cabins, and regional street and trail detail completely offline with zero map server tracking.</p>
    </article>
  </div>
</section>

<section class="section" id="cli-mcp">
  <div class="section-head">
    <h2>Built-in CLI, HTTP API, and local MCP access</h2>
    <p>Both ${B_PHOTOS} and ${B_USER} include command line tools, a local JSON HTTP API, and Model Context Protocol (MCP) servers bound strictly to loopback (<code>127.0.0.1</code>) with per-session tokens.</p>
  </div>
  <div class="api-grid">
    <article class="concept-panel">
      <h3>Terminal CLI</h3>
      <p>Query your local photo catalog, trips, places, and life facts from shell scripts without exporting your archive to an external platform.</p>
      <pre><code>minnex-photos search "cawdor"
minnex-user facts list</code></pre>
    </article>
    <article class="concept-panel">
      <h3>Local HTTP API</h3>
      <p>Integrate personal tools, shortcuts, or dashboards against documented local JSON endpoints with bearer token authentication.</p>
      <pre><code>GET /api/items?q=edinburgh
GET /api/trips</code></pre>
    </article>
    <article class="concept-panel">
      <h3>Local MCP assistants</h3>
      <p>Connect desktop or coding MCP clients directly to your local SQLite catalogs over authenticated loopback, read-only by default.</p>
      <pre><code>minnex-photos mcp
minnex-user mcp</code></pre>
      <a class="text-link" href="https://github.com/ZarK/minnex.core" rel="noopener">${B_CORE} schemas &amp; contracts &#8594;</a>
    </article>
  </div>
</section>
`,
  });
}

// ---------------------------------------------------------------------------
// PAGE 4: /privacy/ (Privacy & Local Data)
// ---------------------------------------------------------------------------
export function pagePrivacy() {
  return layout({
    title: 'Privacy & Local Data | Minnex',
    description:
      'Minnex runs locally with zero cloud accounts, zero telemetry, read-only source folders, and clear uninstall instructions.',
    current: '/privacy/',
    canonicalPath: '/privacy/',
    ogTitle: 'Privacy & Local Data | Minnex',
    ogDescription:
      'Your files stay in place. Your data stays on your hardware. Read-only originals, zero telemetry, and open SQLite and JSON schemas.',
    ogImage: 'og-privacy.png',
    ogImageAlt:
      'Minnex privacy card stating Your files stay in place. Your data stays on your hardware. With pills for Read-only originals, Zero telemetry, and Open SQLite & JSON.',
    jsonLd: jsonLdBreadcrumbs([
      { label: 'Overview', href: '/' },
      { label: 'Privacy & Data', href: '/privacy/' },
    ]),
    body: `
<section class="hero">
  <div class="pills">
    <span class="pill"><span class="pill-dot" aria-hidden="true"></span>Zero cloud</span>
    <span class="pill"><span class="pill-dot" aria-hidden="true"></span>No telemetry</span>
    <span class="pill"><span class="pill-dot" aria-hidden="true"></span>Untouched originals</span>
  </div>
  <h1>Your files stay in place. Your data stays on your hardware.</h1>
  <p class="lede">Minnex has no user accounts, no cloud servers, no telemetry, and no analytics. Even this website serves self-hosted fonts and zero tracking scripts.</p>
</section>

<section class="section" id="guarantees">
  <div class="section-head">
    <h2>How Minnex handles your data</h2>
  </div>
  <div class="guarantee-grid">
    <article class="guarantee-card">
      <h3>Read-only original files</h3>
      <p>Minnex never writes EXIF or XMP back into your original files, never renames files, and never rearranges your folders. Whenever you want copies with updated dates, places, names, or edits written into files, you can export them to a separate folder while originals remain untouched.</p>
    </article>
    <article class="guarantee-card">
      <h3>No telemetry or crash reporting</h3>
      <p>Minnex collects no usage analytics, uploads no crash dumps, and opens no background tracking connections. Diagnostic logs remain strictly inside your local OS log folder.</p>
    </article>
    <article class="guarantee-card">
      <h3>Local connections only</h3>
      <p>Local HTTP and MCP endpoints bind strictly to loopback with per-session bearer tokens. Optional LAN pairing uses authenticated key exchange and pinned TLS certificates.</p>
    </article>
    <article class="guarantee-card">
      <h3>Plain SQLite and open schemas</h3>
      <p>Your catalog, people, homes, albums, and facts are stored in standard SQLite databases documented by open schemas at <a href="/schemas/">/schemas/</a>. Inspect or export your data anytime.</p>
    </article>
  </div>
</section>

<section class="section" id="network-boundary">
  <div class="section-head">
    <h2>Always local vs. optional features</h2>
    <p>Out of the box, Minnex makes zero outbound network requests. External connections happen only when you explicitly turn on or trigger an optional feature.</p>
  </div>

  <div class="schematic" aria-label="Comparison of what always stays local versus optional user-initiated network features">
    <div class="boundary-grid">
      <div class="boundary-col">
        <div class="schematic-node-head">
          <div class="schematic-icon">${ICON_LOCK}</div>
          <div>
            <div class="schematic-eyebrow">Default &#183; Zero network</div>
            <h3>Always on your computer</h3>
          </div>
        </div>
        <p>Everything personal stays inside your hardware and home network.</p>
        <div class="boundary-items">
          <div class="boundary-row">
            <strong>Original photos, videos &amp; imports</strong>
            <span>Indexed read-only across local drives, NAS shares, Apple Photos exports (via <code>osxphotos</code>), Google Takeout, and GPX tracks.</span>
          </div>
          <div class="boundary-row">
            <strong>People, faces, homes &amp; edits</strong>
            <span>All face grouping, age estimates, home timelines, albums, and reversible edits are computed locally and stored in plain SQLite.</span>
          </div>
          <div class="boundary-row">
            <strong>Offline vector maps &amp; place search</strong>
            <span>Map rendering and reverse geocoding run locally from installed map packs with zero tile server requests.</span>
          </div>
        </div>
      </div>

      <div class="boundary-col">
        <div class="schematic-node-head">
          <div class="schematic-icon">${ICON_SWITCH}</div>
          <div>
            <div class="schematic-eyebrow">Off unless requested</div>
            <h3>Optional online features</h3>
          </div>
        </div>
        <p>No accounts or keys; turn off anytime for zero outbound traffic.</p>
        <div class="boundary-items">
          <div class="boundary-row">
            <strong>Optional local AI &amp; map packs</strong>
            <span>Downloaded only when you pick or install features in Setup or Settings from <a href="https://github.com/Minnexapp/model-packs" rel="noopener">Minnexapp/model-packs</a>.</span>
          </div>
          <div class="boundary-row">
            <strong>Optional historical weather (Open-Meteo)</strong>
            <span>Off by default. Coarsens locations to a <code>0.05&#176; &#215; 0.05&#176;</code> grid (~5.5 km) and widens dates into 14&#8211;31 day windows so exact places and timestamps never leave your machine.</span>
          </div>
          <div class="boundary-row">
            <strong>Optional update checks</strong>
            <span>Checks public GitHub Releases metadata only when requested or enabled, sending zero library or device identifiers.</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>

<section class="section" id="folder-layout">
  <div class="section-head">
    <h2>Where Minnex stores data on your computer</h2>
    <p>Back up only your small <code>~/Minnex</code> folder alongside your existing photo folders. Downloaded model packs and preview caches are disposable and rebuildable.</p>
  </div>
  <div class="table-wrap">
    <table>
      <thead>
        <tr>
          <th>Storage Class</th>
          <th>Windows</th>
          <th>macOS</th>
          <th>Linux</th>
          <th>Backup Policy</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>Your Catalog &amp; Profile</strong><br>SQLite catalog, people, homes, trips, albums</td>
          <td><code>%USERPROFILE%\\Minnex</code></td>
          <td><code>~/Minnex</code></td>
          <td><code>~/Minnex</code></td>
          <td><strong>Back this up.</strong> Small, irreplaceable user state.</td>
        </tr>
        <tr>
          <td><strong>Downloaded Packs</strong><br>Local AI models &amp; offline map packs</td>
          <td><code>%LOCALAPPDATA%\\Minnex\\Packs</code></td>
          <td><code>~/Library/Application Support/Minnex/Packs</code></td>
          <td><code>~/.local/share/minnex/packs</code></td>
          <td><strong>Skip backup.</strong> Downloadable again anytime.</td>
        </tr>
        <tr>
          <td><strong>Previews &amp; Caches</strong><br>Generated thumbnails &amp; temporary files</td>
          <td><code>%LOCALAPPDATA%\\Minnex\\Cache</code></td>
          <td><code>~/Library/Caches/Minnex</code></td>
          <td><code>~/.cache/minnex</code></td>
          <td><strong>Disposable.</strong> Rebuilt automatically on demand.</td>
        </tr>
      </tbody>
    </table>
  </div>
</section>

<section class="section" id="uninstalling">
  <div class="section-head">
    <h2>Uninstalling</h2>
    <p>Removing ${B_PHOTOS} never touches your original photo folders. Uninstall the app using your operating system&#8217;s standard method. To also discard your Photos catalog and caches, remove only the <code>Photos</code> folders below (remove the parent <code>Minnex</code> folders only if no other Minnex apps are installed).</p>
  </div>
  <div class="uninstall-grid">
    <article class="uninstall-card">
      <h3>Windows</h3>
      <p>Open <strong>Settings &#8594; Apps &#8594; Installed apps</strong>, select ${B_PHOTOS}, and click <strong>Uninstall</strong>. To also discard ${B_PHOTOS} data, delete <code>%LOCALAPPDATA%\\Minnex\\Photos</code> and <code>%USERPROFILE%\\Minnex\\Photos</code> (delete the parent <code>Minnex</code> folders only if no other Minnex apps are installed).</p>
    </article>
    <article class="uninstall-card">
      <h3>macOS</h3>
      <p>Quit ${B_PHOTOS} and drag it from <code>/Applications</code> to the Trash. To also discard ${B_PHOTOS} data, remove <code>~/Library/Application Support/Minnex/Photos</code>, <code>~/Library/Caches/Minnex/Photos</code>, and <code>~/Minnex/Photos</code> (remove the parent <code>Minnex</code> folders only if no other Minnex apps are installed).</p>
    </article>
    <article class="uninstall-card">
      <h3>Linux</h3>
      <p>Uninstall via your package manager (<code>sudo apt remove minnex-photos</code>, <code>sudo dnf remove minnex-photos</code>, or <code>sudo pacman -R minnex-photos</code>), or delete the <code>.AppImage</code> file. To also discard ${B_PHOTOS} data, remove <code>~/.local/share/minnex/photos</code>, <code>~/.cache/minnex/photos</code>, and <code>~/Minnex/Photos</code> (remove the parent <code>minnex</code> / <code>Minnex</code> folders only if no other Minnex apps are installed).</p>
    </article>
  </div>
</section>

<section class="section" id="licensing">
  <div class="editorial-prose">
    <h2>Licensing</h2>
    <p>${B_PHOTOS}, ${B_NODE}, and ${B_USER} are open source under <strong>AGPL-3.0-or-later</strong>. ${B_CORE} and the shared client libraries are licensed under <strong>MIT</strong>. Optional first-party trained AI models (such as the high-precision face age model) are published under <strong>CC-BY-NC-4.0</strong> for personal and non-commercial use.</p>
    <p>Need Minnex for an organization that cannot use AGPL-3.0, or commercial licensing for Minnex-trained models? Contact <a href="mailto:licensing@minnex.app">licensing@minnex.app</a>.</p>
  </div>
</section>
`,
  });
}

// ---------------------------------------------------------------------------
// PAGE 5: /download/ (Auto-Updated GitHub Releases Download Page)
// ---------------------------------------------------------------------------
function renderAssetButtons(items) {
  return (items || [])
    .map((a) => {
      const cls = a.primary ? 'asset-btn asset-btn-primary' : 'asset-btn';
      const meta = [a.arch, a.sizeLabel].filter(Boolean).join(' · ');
      return `<a class="${cls}" href="${esc(a.url)}" rel="noopener"><span>${esc(a.label)}</span><span class="asset-meta">${esc(meta)}</span></a>`;
    })
    .join('');
}

function renderPlatformCards(platforms, { showDetectedTag = true } = {}) {
  return (platforms || [])
    .map((plat) => {
      const allAssets = plat.assets || [];
      let visibleAssets = allAssets;
      let extraAssets = [];
      if (plat.id === 'linux' && allAssets.length > 4) {
        visibleAssets = allAssets.slice(0, 4);
        extraAssets = allAssets.slice(4);
      }

      const assetsHtml = renderAssetButtons(visibleAssets);
      const extraFormatsHtml =
        extraAssets.length > 0
          ? `<details class="dl-disclosure">
              <summary>More Linux formats (${extraAssets.length})</summary>
              <div class="asset-list">${renderAssetButtons(extraAssets)}</div>
            </details>`
          : '';

      const serverHtml =
        plat.serverAssets && plat.serverAssets.length
          ? `<details class="dl-disclosure">
              <summary>Headless Server / NAS (${plat.serverAssets.length})</summary>
              <div class="asset-list">${renderAssetButtons(plat.serverAssets)}</div>
            </details>`
          : '';

      const windowsNoteHtml =
        plat.id === 'windows'
          ? `<p class="platform-card-note"><strong>First install on Windows:</strong> Windows may show &ldquo;Windows protected your PC.&rdquo; Click <strong>More info &rarr; Run anyway</strong> to install.</p>`
          : '';

      return `<article class="platform-card" data-platform="${esc(plat.id)}">
        <div class="platform-card-head">
          <h3>${esc(plat.name)}</h3>
          ${showDetectedTag ? '<span class="detected-tag">This computer</span>' : ''}
        </div>
        <p>${esc(plat.summary)}</p>
        <div class="asset-list">${assetsHtml}</div>
        ${windowsNoteHtml}
        ${extraFormatsHtml}
        ${serverHtml}
      </article>`;
    })
    .join('');
}

export function pageDownload(releases, nodeReleases = null) {
  const versionTag = esc(releases.tag);
  const channelLabel = releases.prerelease || releases.channel === 'beta' ? 'Beta' : 'Stable';
  const pubDate = esc(formatReleaseDate(releases.publishedAt));
  const repoSlug = esc(releases.repo || 'ZarK/minnex.photos');

  const platformCardsHtml = renderPlatformCards(releases.platforms, { showDetectedTag: true });

  const nodeSectionHtml =
    nodeReleases && Array.isArray(nodeReleases.platforms) && nodeReleases.platforms.length
      ? (() => {
          const nodeTag = esc(nodeReleases.tag);
          const nodePubDate = esc(formatReleaseDate(nodeReleases.publishedAt));
          const nodeRepoSlug = esc(nodeReleases.repo || 'ZarK/minnex.node');
          const nodeCardsHtml = renderPlatformCards(nodeReleases.platforms, { showDetectedTag: false });
          return `
<section class="section" id="minnex-node">
  <div class="section-head">
    <div class="pills" style="margin-bottom:14px;">
      <span class="pill"><span class="pill-dot" aria-hidden="true"></span>Optional &#183; ${nodeTag}</span>
      <span class="pill"><span class="pill-dot" aria-hidden="true"></span>Standalone compute service</span>
    </div>
    <h2>Standalone ${B_NODE}</h2>
    <p>${B_PHOTOS} already bundles ${B_NODE}&#8212;you do not need this on your main computer. Install standalone ${B_NODE} on a second desktop, GPU workstation, or Linux server that only needs to share local AI compute over your home network or Tailscale.</p>
  </div>

  <div class="platform-grid" id="node-platforms">
    ${nodeCardsHtml}
  </div>

  <div class="download-quiet-meta">
    <div class="download-quiet-links">
      <span>${B_NODE} ${nodeTag} (${nodePubDate})</span>
      <a href="${esc(nodeReleases.releaseUrl)}" rel="noopener">Release notes</a>
      <a href="${esc(nodeReleases.checksumsUrl)}" rel="noopener">Checksums (SHA256SUMS.txt)</a>
      <a href="https://github.com/${nodeRepoSlug}/releases" rel="noopener">GitHub Releases</a>
      <a href="/node/guides/compute-pool/">Compute Pool guide</a>
      <a href="/node/">About ${B_NODE}</a>
    </div>
    <p class="download-quiet-note">Lightweight local AI service with zero desktop UI dependencies. Coexists cleanly with ${B_PHOTOS} if installed later.</p>
  </div>
</section>`;
        })()
      : '';

  const detectPayload = JSON.stringify({
    tag: releases.tag,
    platforms: (releases.platforms || []).map((p) => ({
      id: p.id,
      name: p.name,
      primary: (p.assets || []).find((a) => a.primary) || (p.assets || [])[0] || null,
    })),
  }).replace(/</g, '\\u003c');

  const detectScript = `<script>
(function(){
  var data = ${detectPayload};
  var ua = (navigator.userAgent || '').toLowerCase();
  var plat = (navigator.userAgentData && navigator.userAgentData.platform ? navigator.userAgentData.platform : navigator.platform || '').toLowerCase();
  var isMobile = /iphone|ipad|ipod|android/.test(ua) || (plat === 'macintel' && navigator.maxTouchPoints > 1);
  if (isMobile) return;
  var os = 'macos';
  if (plat.indexOf('win') !== -1 || ua.indexOf('windows') !== -1) os = 'windows';
  else if (plat.indexOf('mac') !== -1 || ua.indexOf('mac os') !== -1) os = 'macos';
  else if (plat.indexOf('linux') !== -1 || ua.indexOf('linux') !== -1) os = 'linux';

  var match = data.platforms.find(function(p){ return p.id === os; });
  var card = document.querySelector('#photos-platforms .platform-card[data-platform="' + os + '"]');
  if (card) card.classList.add('is-detected');

  var cta = document.getElementById('detected-download-cta');
  var heading = document.getElementById('detected-os-heading');
  var sub = document.getElementById('detected-os-sub');
  if (match && match.primary && cta && heading && sub) {
    heading.textContent = 'Recommended for ' + match.name + ' (' + data.tag + ')';
    sub.textContent = match.primary.filename + (match.primary.sizeLabel ? ' · ' + match.primary.sizeLabel : '') + '. Bundles Minnex Photos, Minnex Node, and Minnex User.';
    cta.href = match.primary.url;
    cta.textContent = 'Download ' + match.primary.label;
  }
})();
</script>`;

  const firstPrimary = releases.platforms?.[0]?.assets?.[0];
  const nodeJsonLd = jsonLdNodeSoftwareApp(nodeReleases, '/download/#minnex-node');

  return layout({
    title: `Download Minnex Photos ${versionTag} | Minnex`,
    description: `Download Minnex Photos ${versionTag} (${channelLabel}) and standalone Minnex Node for macOS, Windows, and Linux directly from GitHub Releases.`,
    current: '/download/',
    canonicalPath: '/download/',
    ogTitle: `Download minnex.photos ${versionTag} | macOS, Windows & Linux`,
    ogDescription: `Free and open source, local-only photo library for macOS, Windows, and Linux. Bundles minnex.node and minnex.user with SHA256 verified installers.`,
    ogImage: 'og-download.png',
    ogImageAlt:
      'Download minnex.photos card for macOS, Windows, and Linux, free and open source, local-only.',
    jsonLd: [
      jsonLdSoftwareApp(releases, '/download/'),
      ...(nodeJsonLd ? [nodeJsonLd] : []),
      jsonLdBreadcrumbs([
        { label: 'Overview', href: '/' },
        { label: 'Download', href: '/download/' },
      ]),
    ],
    extraScripts: detectScript,
    body: `
<section class="hero">
  <div class="pills">
    <span class="pill pill-photos"><span class="pill-dot" aria-hidden="true"></span>${channelLabel} &#183; ${versionTag}</span>
    <span class="pill"><span class="pill-dot" aria-hidden="true"></span>macOS &#183; Windows &#183; Linux</span>
  </div>
  <h1>Download ${B_PHOTOS}</h1>
  <p class="lede">Every desktop installer bundles ${B_PHOTOS}, ${B_NODE}, ${B_USER}, and self-contained media tools. Nothing extra to install, and your photo folders stay strictly read-only.</p>
  <p class="hero-trust-line">Free &amp; open source &#183; No account required &#183; No subscriptions &#183; No tracking</p>
</section>

<section class="section section-tight">
  <div class="os-detect-banner">
    <div>
      <h2 id="detected-os-heading">${B_PHOTOS} ${versionTag} (${channelLabel})</h2>
      <p id="detected-os-sub">Published ${pubDate} from <code>${repoSlug}</code>. Choose your platform below.</p>
    </div>
    <div class="actions" style="margin-top:0;">
      ${
        firstPrimary
          ? `<a class="btn btn-primary" id="detected-download-cta" href="${esc(firstPrimary.url)}" rel="noopener">Download ${esc(firstPrimary.label)}</a>`
          : ''
      }
      <a class="btn btn-secondary" href="${esc(releases.releaseUrl)}" rel="noopener">Release notes</a>
    </div>
  </div>

  <div class="platform-grid" id="photos-platforms">
    ${platformCardsHtml}
  </div>

  <div class="download-quiet-meta">
    <div class="download-quiet-links">
      <span>${B_PHOTOS} ${versionTag} (${pubDate})</span>
      <a href="${esc(releases.releaseUrl)}" rel="noopener">Release notes</a>
      <a href="${esc(releases.checksumsUrl)}" rel="noopener">Checksums (SHA256SUMS.txt)</a>
      <a href="https://github.com/${repoSlug}/releases" rel="noopener">GitHub Releases</a>
      <a href="${esc(releases.lgplSourcesUrl)}" rel="noopener">LGPL source</a>
      <a href="/photos/guides/">Guides</a>
      <a href="/photos/guides/headless-server/">Headless server guide</a>
      <a href="/photos/faq/">FAQ</a>
      <a href="/privacy/#uninstalling">Uninstalling</a>
    </div>
    <p class="download-quiet-note">Remove ${B_PHOTOS} anytime via your OS settings without touching your photo folders.</p>
  </div>

  <details class="dl-disclosure dl-disclosure-panel" id="install-verify">
    <summary>Linux install commands &amp; SHA-256 verification</summary>
    <div class="dl-cmd-grid">
      <div class="dl-cmd-card">
        <h4>Install on Linux</h4>
        <pre><code># Debian / Ubuntu
sudo apt install ./Minnex.Photos-${esc(releases.version)}-linux-x64.deb

# Fedora / RHEL
sudo dnf install ./Minnex.Photos-${esc(releases.version)}-linux-x64.rpm</code></pre>
      </div>
      <div class="dl-cmd-card">
        <h4>Verify download checksums</h4>
        <pre><code># Linux (download SHA256SUMS.txt beside the installer)
sha256sum -c SHA256SUMS.txt --ignore-missing

# macOS
shasum -a 256 -c SHA256SUMS.txt --ignore-missing</code></pre>
      </div>
    </div>
  </details>
</section>

<section class="section" id="system-requirements">
  <div class="section-head">
    <h2>System requirements &amp; storage planning</h2>
    <p>Original photo folders stay untouched in place. Only your local SQLite catalog, preview thumbnails, and optional AI/map packs use space on the machine running ${B_PHOTOS}.</p>
  </div>
  <div class="sysreq-grid">
    <article class="sysreq-card">
      <h3>Operating system</h3>
      <p><strong>macOS 13 (Ventura)</strong> or newer (Apple Silicon &amp; Intel), <strong>Windows 10/11</strong> (x64 &amp; ARM64), or <strong>64-bit Linux</strong> (x64 &amp; ARM64, Wayland or X11; headless server needs no desktop environment).</p>
    </article>
    <article class="sysreq-card">
      <h3>Memory (RAM)</h3>
      <p><strong>8 GB</strong> minimum for browsing and standard imports. <strong>16 GB or more</strong> is recommended for libraries above 100,000 items or running local AI indexing smoothly alongside other apps.</p>
    </article>
    <article class="sysreq-card">
      <h3>Local catalog &amp; pack storage</h3>
      <p>Plan roughly <strong>1&#8211;2 GB per 100,000 photos</strong> for the SQLite catalog and preview thumbnails, plus <strong>0 MB (Minimal)</strong> up to <strong>~4 GB (Full)</strong> for optional local AI models and regional offline maps.</p>
    </article>
    <article class="sysreq-card">
      <h3>CPU &amp; optional GPU</h3>
      <p>Runs reliably on any modern laptop CPU or Apple Silicon. Local AI indexing can optionally use Apple Silicon, Windows/Linux GPUs, or a paired desktop running standalone ${B_NODE}.</p>
    </article>
  </div>
</section>
${nodeSectionHtml}
`,
  });
}

// ---------------------------------------------------------------------------
// PAGE 6: /formats/ (Complete Supported Media Formats from data/formats.json)
// ---------------------------------------------------------------------------
export function pageFormats(formatGroups = []) {
  const FORMAT_GROUPS = Array.isArray(formatGroups) ? formatGroups : [];
  const totalCount = FORMAT_GROUPS.reduce((acc, g) => acc + g.extensions.length, 0);

  const groupsHtml = FORMAT_GROUPS.map((g) => {
    const chips = g.extensions
      .map((ext) => `<code class="fmt-chip" data-ext="${esc(ext.slice(1))}">${esc(ext)}</code>`)
      .join('');
    const note = g.note ? `<p class="fmt-note">${esc(g.note)}</p>` : '';
    return `<article class="fmt-group" data-group="${esc(g.id)}">
      <div class="fmt-group-head">
        <h2>${esc(g.title)}</h2>
        <span class="fmt-count">${g.extensions.length} formats</span>
      </div>
      <p class="fmt-summary">${esc(g.summary)}</p>
      <div class="fmt-chips">${chips}</div>
      ${note}
    </article>`;
  }).join('');

  const filterScript = `<script>
(function(){
  var input = document.getElementById('fmt-filter');
  var status = document.getElementById('fmt-status');
  if (!input || !status) return;
  var groups = Array.from(document.querySelectorAll('.fmt-group'));
  var allChips = Array.from(document.querySelectorAll('.fmt-chip'));
  input.addEventListener('input', function(){
    var q = (input.value || '').trim().toLowerCase().replace(/^\\./, '');
    var shown = 0;
    groups.forEach(function(g){
      var chips = Array.from(g.querySelectorAll('.fmt-chip'));
      var groupHits = 0;
      chips.forEach(function(ch){
        var ext = ch.getAttribute('data-ext') || '';
        var match = !q || ext.indexOf(q) !== -1;
        ch.hidden = !match;
        if (match) { groupHits++; shown++; }
      });
      g.hidden = groupHits === 0;
    });
    status.textContent = q
      ? shown + (shown === 1 ? ' format matches ".' + q + '"' : ' formats match ".' + q + '"')
      : 'Showing all ' + allChips.length + ' supported extensions';
  });
})();
</script>`;

  return layout({
    title: 'Supported Media Formats | Minnex Photos',
    description: `Complete list of ${totalCount} photo, camera RAW, video, editor, vector, and sidecar formats supported locally by Minnex Photos.`,
    current: '/photos/',
    canonicalPath: '/formats/',
    ogTitle: `${totalCount}+ Supported Photo, RAW & Video Formats | minnex.photos`,
    ogDescription: `Supports ${totalCount}+ file extensions and 1,200+ camera RAW models locally, including .cr3, .nef, .arw, .dng, .heic, .jxl, .avif, .psd, .mov, and .gpx.`,
    ogImage: 'og-formats.png',
    ogImageAlt:
      'minnex.photos supported formats card highlighting 144+ photo, RAW, and video formats including .cr3, .nef, .arw, .dng, .heic, .jxl, .avif, .psd, .mov, and .gpx.',
    jsonLd: jsonLdBreadcrumbs([
      { label: 'Overview', href: '/' },
      { label: 'Supported Formats', href: '/formats/' },
    ]),
    extraScripts: filterScript,
    body: `
<section class="hero">
  <div class="pills">
    <span class="pill pill-photos"><span class="pill-dot" aria-hidden="true"></span>${totalCount} extensions</span>
    <span class="pill"><span class="pill-dot" aria-hidden="true"></span>1,200+ camera RAW models</span>
  </div>
  <h1>Supported formats in ${B_PHOTOS}</h1>
  <p class="lede">${B_PHOTOS} verifies file signatures directly so misnamed files are still recognized, pairs RAW+JPEG and Live Photo clips automatically, and never modifies your originals.</p>
  <div class="fmt-search-row">
    <input id="fmt-filter" class="fmt-search" type="search" placeholder="Filter extensions, e.g. cr3, heic, mov, psd&#8230;" aria-label="Filter supported file extensions">
    <span id="fmt-status" class="fmt-status">Showing all ${totalCount} supported extensions</span>
  </div>
</section>

<section class="section section-tight">
  <div class="fmt-list">
    ${groupsHtml}
  </div>
  <div class="section-links" style="margin-top:32px;">
    <a class="text-link" href="/photos/">&#8592; Back to ${B_PHOTOS}</a>
    <a class="text-link" href="/download/">Download ${B_PHOTOS} &#8594;</a>
  </div>
</section>
`,
  });
}

// ---------------------------------------------------------------------------
// PAGE 7: /notices/ (Open-Source, Model Licenses & Photo Credits)
// ---------------------------------------------------------------------------
export function pageNotices(releases) {
  return layout({
    title: 'Open-Source Notices & Credits | Minnex',
    description:
      'Open-source software licenses, AI model weight licenses, offline map dataset attributions, and photography credits for Minnex and minnex.app.',
    current: '/notices/',
    canonicalPath: '/notices/',
    ogTitle: 'Open-Source Notices & Credits | Minnex',
    ogDescription:
      'Open-source software licenses, AI model weight notices, offline map dataset attributions, and photography credits for Minnex.',
    ogImage: 'og-home.png',
    ogImageAlt:
      'Minnex wordmark and local app suite preview showing minnex.photos alongside upcoming private apps on warm parchment.',
    jsonLd: jsonLdBreadcrumbs([
      { label: 'Overview', href: '/' },
      { label: 'Open-Source Notices', href: '/notices/' },
    ]),
    body: `
<section class="hero">
  <div class="pills">
    <span class="pill"><span class="pill-dot" aria-hidden="true"></span>Licensing &amp; Attributions</span>
  </div>
  <h1>Open-Source Notices &amp; Credits</h1>
  <p class="lede">Minnex builds on open-source code, dynamically linked LGPL media tools, open-weight machine learning models, open map datasets, and self-hosted open fonts. Full license texts ship inside every release package.</p>
</section>

<section class="section section-tight">
  <div class="section-head">
    <h2>Minnex Repositories &amp; First-Party Weights</h2>
  </div>
  <div class="table-wrap">
    <table>
      <thead>
        <tr>
          <th>Component</th>
          <th>License</th>
          <th>Source &amp; Notes</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>${B_PHOTOS}</td>
          <td><code>AGPL-3.0-only</code></td>
          <td>Desktop &amp; server photo library application: <a href="https://github.com/ZarK/minnex.photos" rel="noopener">github.com/ZarK/minnex.photos</a>.</td>
        </tr>
        <tr>
          <td>${B_NODE}</td>
          <td><code>AGPL-3.0-only</code></td>
          <td>Local inference runtime, pack manager, and optional LAN compute worker: <a href="https://github.com/ZarK/minnex.node" rel="noopener">github.com/ZarK/minnex.node</a>.</td>
        </tr>
        <tr>
          <td>${B_CORE}</td>
          <td><code>MIT</code></td>
          <td>Shared data contracts, open schemas, and core utilities: <a href="https://github.com/ZarK/minnex.core" rel="noopener">github.com/ZarK/minnex.core</a>.</td>
        </tr>
        <tr>
          <td><strong>Minnex Face Age v2 Weights</strong><br>First-party age packs</td>
          <td><code>CC-BY-NC-4.0</code></td>
          <td>Distributed optionally via <a href="https://github.com/Minnexapp/model-packs" rel="noopener">github.com/Minnexapp/model-packs</a>. Personal non-commercial use is free; for commercial licensing inquiries contact the maintainer via <a href="https://github.com/ZarK" rel="noopener">github.com/ZarK</a>.</td>
        </tr>
      </tbody>
    </table>
  </div>
</section>

<section class="section">
  <div class="section-head">
    <h2>Third-Party Libraries, Models, Maps &amp; Fonts</h2>
  </div>
  <div class="table-wrap">
    <table>
      <thead>
        <tr>
          <th>Component / Dataset</th>
          <th>License</th>
          <th>Distribution &amp; Compliance Note</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>FFmpeg &amp; libvips</strong></td>
          <td><code>LGPL-2.1+</code> / <code>LGPL-3.0</code></td>
          <td>Built in LGPL configuration and linked dynamically as replaceable shared libraries. Matching source archives are published alongside each release (<a href="${esc(releases.lgplSourcesUrl)}" rel="noopener">release archive</a>).</td>
        </tr>
        <tr>
          <td><strong>Core Runtimes &amp; Media Tools</strong><br>SQLite, .NET Runtime, Electron, ONNX Runtime, ExifTool, ImageMagick</td>
          <td><code>Public Domain</code>, <code>MIT</code>, <code>Apache-2.0</code>, <code>Artistic-1.0</code></td>
          <td>Used under their respective licenses. Complete third-party notice bundles ship inside every application install directory.</td>
        </tr>
        <tr>
          <td><strong>Optional Third-Party Model Packs</strong></td>
          <td><code>Apache-2.0</code> / <code>MIT</code></td>
          <td>Optional local AI packs are distributed via <a href="https://github.com/Minnexapp/model-packs" rel="noopener">Minnexapp/model-packs</a>, each accompanied by its upstream model card, notice, and license text.</td>
        </tr>
        <tr>
          <td><strong>Offline Map &amp; Gazetteer Packs</strong><br>OpenStreetMap / Protomaps, Mapterhorn, Natural Earth, Geonorge</td>
          <td><code>ODbL-1.0</code> / <code>CC-BY-4.0</code> / <code>Public Domain</code></td>
          <td>Map data &#169; OpenStreetMap contributors (ODbL-1.0). Norwegian place names, addresses, and trails &#169; Kartverket / Geonorge (CC-BY-4.0). Attribution appears directly on map views inside ${B_PHOTOS}.</td>
        </tr>
        <tr>
          <td><strong>Literata &amp; Inter Variable Fonts</strong></td>
          <td><code>OFL-1.1</code></td>
          <td>Self-hosted locally in Minnex apps and on this website with zero third-party font requests. License texts: <a href="/fonts/Literata-OFL.txt">Literata-OFL.txt</a> and <a href="/fonts/Inter-OFL.txt">Inter-OFL.txt</a>.</td>
        </tr>
      </tbody>
    </table>
  </div>
</section>

<section class="section" id="photo-credits">
  <div class="section-head">
    <h2>Photography &amp; Screenshot Credits</h2>
  </div>
  <div class="table-wrap">
    <table>
      <thead>
        <tr>
          <th>Visual</th>
          <th>Photographer / Source</th>
          <th>License</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>Hands holding vintage B&amp;W child print</strong> (<code>prints.webp</code> &amp; <code>print.webp</code>)</td>
          <td>Michal Jarmoluk (via Pixabay / StockSnap)</td>
          <td><code>CC0-1.0</code> (Public Domain)</td>
        </tr>
        <tr>
          <td><strong>Three friends laughing in the rain</strong> (<code>friends-1100.webp</code>)</td>
          <td>Omar Lopez (via Unsplash)</td>
          <td>Unsplash License</td>
        </tr>
        <tr>
          <td><strong>SAS Airbus A320 (<code>01-arlanda-plane.webp</code>)</strong></td>
          <td>Bene Riob&#243; via <a href="https://commons.wikimedia.org/wiki/File:OY-KAT_A320_SAS_CPH.jpg" rel="noopener">Wikimedia Commons</a></td>
          <td><code>CC BY-SA 4.0</code></td>
        </tr>
        <tr>
          <td><strong>Edinburgh Castle from the North (<code>02-edinburgh-castle.webp</code>)</strong></td>
          <td>Kim Traynor via <a href="https://commons.wikimedia.org/wiki/File:Edinburgh_Castle_from_the_North.JPG" rel="noopener">Wikimedia Commons</a></td>
          <td><code>CC BY-SA 3.0</code></td>
        </tr>
        <tr>
          <td><strong>The Royal Mile, Edinburgh (<code>03-royal-mile.webp</code>)</strong></td>
          <td>Farwestern Photo by Gregg M. Erickson via <a href="https://commons.wikimedia.org/wiki/File:The_Royal_Mile,_Edinburgh_-_High_Resoultion.jpg" rel="noopener">Wikimedia Commons</a></td>
          <td><code>CC BY 3.0</code></td>
        </tr>
        <tr>
          <td><strong>Fish and chips (<code>04-fish-chips.webp</code>)</strong></td>
          <td>Matthias Meckel via <a href="https://commons.wikimedia.org/wiki/File:Fish_and_chips_blackpool.jpg" rel="noopener">Wikimedia Commons</a></td>
          <td><code>CC BY-SA 4.0</code></td>
        </tr>
        <tr>
          <td><strong>Cairngorms National Park, Scotland (<code>05-cairngorms-road.webp</code>)</strong></td>
          <td>Thomas Andy Branson via <a href="https://commons.wikimedia.org/wiki/File:Cairngorms_National_Park,_Scotland.jpg" rel="noopener">Wikimedia Commons</a></td>
          <td><code>CC BY-SA 4.0</code></td>
        </tr>
        <tr>
          <td><strong>Cawdor Castle (<code>07-cawdor-castle.webp</code>)</strong></td>
          <td>LeCardinal via <a href="https://commons.wikimedia.org/wiki/File:Ecosse2009127.JPG" rel="noopener">Wikimedia Commons</a></td>
          <td><code>CC BY-SA 3.0</code></td>
        </tr>
        <tr>
          <td><strong>Slioch from Loch Maree (<code>09-highland-loch.webp</code>)</strong></td>
          <td>Mick Knapton via <a href="https://commons.wikimedia.org/wiki/File:Slioch_from_Loch_Maree.jpg" rel="noopener">Wikimedia Commons</a></td>
          <td><code>CC BY-SA 3.0</code></td>
        </tr>
        <tr>
          <td><strong>The Lost Close Whisky Tasting (<code>10-whisky.webp</code>)</strong></td>
          <td>Emi1824 via <a href="https://commons.wikimedia.org/wiki/File:The_Lost_Close_-_Whisky_Tasting.jpg" rel="noopener">Wikimedia Commons</a></td>
          <td><code>CC BY-SA 4.0</code></td>
        </tr>
        <tr>
          <td><strong>Beach at Nairn (<code>11-forres-coast.webp</code>)</strong></td>
          <td>Peter Bond via <a href="https://commons.wikimedia.org/wiki/File:Beach_at_Nairn_-_geograph.org.uk_-_2282747.jpg" rel="noopener">Wikimedia Commons</a></td>
          <td><code>CC BY-SA 2.0</code></td>
        </tr>
        <tr>
          <td><strong>Ross Bandstand, Princes Street Gardens (<code>12-edinburgh-park.webp</code>)</strong></td>
          <td>Kim Traynor via <a href="https://commons.wikimedia.org/wiki/File:Ross_Bandstand,_Princes_Street_Gardens,_Edinburgh.JPG" rel="noopener">Wikimedia Commons</a></td>
          <td><code>CC BY-SA 3.0</code></td>
        </tr>
        <tr>
          <td><strong>${B_PHOTOS} application views &amp; synthetic companion photos</strong> (<code>app-map.webp</code>, <code>app-ai-models.png</code>, fictional travelers &amp; Scottish inn scenes)</td>
          <td>Minnex project synthetic sample assets</td>
          <td>Project assets</td>
        </tr>
      </tbody>
    </table>
  </div>
</section>
`,
  });
}
