// Clean, accessible Windows SmartScreen pre-download modal for Minnex Photos (.exe installers only).
// Progressive enhancement: without JS, download links behave as ordinary links.
import { esc } from './layout.mjs';

function assetHref(appId, asset) {
  return asset?.filename ? `/dl/${appId}/${encodeURIComponent(asset.filename)}` : asset?.url || '#';
}

export function getWindowsPhotosAssets(releases) {
  const winPlat = (releases?.platforms || []).find((p) => p.id === 'windows');
  const assets = (winPlat?.assets || []).filter((a) => a.format === 'exe');
  const x64 = assets.find((a) => a.arch === 'x64') || assets[0] || null;
  const arm64 = assets.find((a) => a.arch === 'arm64') || null;
  const toEntry = (a) =>
    a
      ? {
          arch: a.arch,
          label: a.label,
          filename: a.filename,
          sizeLabel: a.sizeLabel || '',
          dlUrl: assetHref('photos', a),
        }
      : null;
  return {
    x64: toEntry(x64),
    arm64: toEntry(arm64),
    all: assets.map(toEntry),
  };
}

const WIN_SHIELD_SVG = `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M8 1.2 2.4 3.4v4.3c0 3.4 2.3 6.2 5.6 7.1 3.3-.9 5.6-3.7 5.6-7.1V3.4L8 1.2z" fill="currentColor" opacity="0.22"/><path d="M8 1.8 3 3.8v3.9c0 3.1 2.1 5.6 5 6.4 2.9-.8 5-3.3 5-6.4V3.8L8 1.8z" fill="none" stroke="currentColor" stroke-width="1.25"/><path d="M8 1.8v12.3M3 7.6h10" stroke="currentColor" stroke-width="1" opacity="0.65"/></svg>`;

export function renderWindowsDownloadModal(releases) {
  const win = getWindowsPhotosAssets(releases);
  const primary = win.x64 || win.arm64;
  if (!primary) return '';

  const checksumsUrl = releases?.checksumsUrl || 'https://github.com/ZarK/minnex.photos/releases';
  const releaseUrl = releases?.releaseUrl || 'https://github.com/ZarK/minnex.photos/releases';
  const defaultMeta = [primary.filename, primary.sizeLabel].filter(Boolean).join(' · ');

  return `
<div class="win-modal-backdrop" id="win-dl-modal" hidden>
  <div class="win-modal" role="dialog" aria-modal="true" aria-labelledby="win-dl-modal-title" aria-describedby="win-dl-modal-desc" tabindex="-1">
    <div class="win-modal-head">
      <div>
        <div class="win-modal-eyebrow">Windows installer</div>
        <h2 id="win-dl-modal-title">One quick Windows step after downloading</h2>
      </div>
      <button type="button" class="win-modal-close" data-win-modal-close aria-label="Close dialog">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
      </button>
    </div>

    <p class="win-modal-lead" id="win-dl-modal-desc">When you open the installer, Windows Defender SmartScreen shows a blue popup. Two quick clicks start the install:</p>

    <div class="win-ss-grid">
      <div class="win-ss-step">
        <div class="win-ss-step-head">
          <span class="win-step-num">Step 1</span>
          <span>Click <strong>More info</strong> on the left</span>
        </div>
        <div class="win-ss-box" role="img" aria-label="Windows Defender SmartScreen popup showing Windows protected your PC with the underlined More info link highlighted on the left and Don't run muted on the right">
          <div class="win-ss-bar">
            <span class="win-ss-bar-title">${WIN_SHIELD_SVG}<span>Windows Defender SmartScreen</span></span>
            <span class="win-ss-x" aria-hidden="true">&#215;</span>
          </div>
          <div class="win-ss-body">
            <div class="win-ss-h">Windows protected your PC</div>
            <p class="win-ss-p">Microsoft Defender SmartScreen prevented an unrecognized app from starting. Running this app might put your PC at risk.</p>
            <div class="win-ss-more-row">
              <span class="win-ss-spotlight">
                <span class="win-ss-link">More info</span>
              </span>
              <span class="win-ss-pill">1 &#183; Click here</span>
            </div>
          </div>
          <div class="win-ss-foot">
            <span class="win-ss-btn win-ss-btn-muted">Don&#8217;t run</span>
          </div>
        </div>
        <p class="win-ss-caption">Skip <em>Don&#8217;t run</em> &#8212; click the underlined <strong>More info</strong> link on the left.</p>
      </div>

      <div class="win-ss-step">
        <div class="win-ss-step-head">
          <span class="win-step-num">Step 2</span>
          <span>Click <strong>Run anyway</strong> once it appears</span>
        </div>
        <div class="win-ss-box" role="img" aria-label="Expanded Windows Defender SmartScreen popup showing App and Unknown publisher details with the Run anyway button highlighted on the left and Don't run muted on the right">
          <div class="win-ss-bar">
            <span class="win-ss-bar-title">${WIN_SHIELD_SVG}<span>Windows Defender SmartScreen</span></span>
            <span class="win-ss-x" aria-hidden="true">&#215;</span>
          </div>
          <div class="win-ss-body">
            <div class="win-ss-h">Windows protected your PC</div>
            <div class="win-ss-meta">
              <div><span>App:</span> <strong data-win-modal-appname>${esc(primary.filename)}</strong></div>
              <div><span>Publisher:</span> Unknown publisher</div>
            </div>
          </div>
          <div class="win-ss-foot win-ss-foot-two">
            <span class="win-ss-pill">2 &#183; Click here</span>
            <div class="win-ss-btn-pair">
              <span class="win-ss-spotlight">
                <span class="win-ss-btn win-ss-btn-run">Run anyway</span>
              </span>
              <span class="win-ss-btn win-ss-btn-muted">Don&#8217;t run</span>
            </div>
          </div>
        </div>
        <p class="win-ss-caption">Click <strong>Run anyway</strong> to open the Minnex Photos installer.</p>
      </div>
    </div>

    <p class="win-modal-note">Minnex Photos is a free open-source beta without a paid Windows signing certificate yet. Verify downloads anytime via <a href="${esc(checksumsUrl)}" rel="noopener">SHA-256 checksums</a> on <a href="${esc(releaseUrl)}" rel="noopener">GitHub</a>.</p>

    <div class="win-modal-foot">
      <span class="win-modal-file" id="win-dl-file-meta">${esc(defaultMeta)}</span>
      <div class="win-modal-actions">
        <button type="button" class="btn btn-secondary" data-win-modal-close>Cancel</button>
        <a class="btn btn-primary" id="win-dl-confirm" data-win-dl-direct="1" href="${esc(primary.dlUrl)}">OK, start download</a>
      </div>
    </div>
  </div>
</div>`;
}

export function windowsDownloadModalScript(releases, { enhanceHomeCta = false } = {}) {
  const win = getWindowsPhotosAssets(releases);
  if (!win.x64 && !win.arm64) return '';

  const payload = JSON.stringify({
    enhanceHomeCta: Boolean(enhanceHomeCta),
    x64: win.x64,
    arm64: win.arm64,
    byFile: Object.fromEntries(win.all.map((a) => [a.filename, a])),
  }).replace(/</g, '\\u003c');

  return `<script>
(function(){
  var cfg = ${payload};
  var backdrop = document.getElementById('win-dl-modal');
  if (!backdrop) return;
  var dialog = backdrop.querySelector('.win-modal');
  var confirmBtn = document.getElementById('win-dl-confirm');
  var fileMetaEl = document.getElementById('win-dl-file-meta');
  var appNameEl = backdrop.querySelector('[data-win-modal-appname]');
  if (!dialog || !confirmBtn) return;

  var lastFocused = null;
  var prevOverflow = '';

  if (cfg.enhanceHomeCta) {
    var cta = document.getElementById('home-download-cta');
    var ua = (navigator.userAgent || '').toLowerCase();
    var plat = (navigator.userAgentData && navigator.userAgentData.platform ? navigator.userAgentData.platform : navigator.platform || '').toLowerCase();
    var isMobile = /iphone|ipad|ipod|android/.test(ua) || (plat === 'macintel' && navigator.maxTouchPoints > 1);
    var isWindows = !isMobile && (plat.indexOf('win') !== -1 || ua.indexOf('windows') !== -1);
    if (cta && isWindows && (cfg.x64 || cfg.arm64)) {
      var initial = cfg.x64 || cfg.arm64;
      cta.href = initial.dlUrl;
      if (cfg.arm64 && navigator.userAgentData && typeof navigator.userAgentData.getHighEntropyValues === 'function') {
        try {
          navigator.userAgentData.getHighEntropyValues(['architecture']).then(function(vals){
            if (vals && String(vals.architecture || '').toLowerCase() === 'arm') {
              cta.href = cfg.arm64.dlUrl;
            }
          }).catch(function(){});
        } catch (e) {}
      }
    }
  }

  function getFocusable() {
    return Array.prototype.slice.call(
      dialog.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
    ).filter(function(el){ return !el.hidden && el.offsetParent !== null; });
  }

  function closeModal(restoreFocus) {
    if (backdrop.hidden) return;
    backdrop.hidden = true;
    document.body.style.overflow = prevOverflow;
    if (restoreFocus && lastFocused && typeof lastFocused.focus === 'function') {
      try { lastFocused.focus(); } catch (e) {}
    }
    lastFocused = null;
  }

  function openModal(url, triggerEl) {
    var pathname = '';
    try { pathname = decodeURIComponent(new URL(url, window.location.origin).pathname); } catch (e) {}
    var filename = pathname.split('/').pop() || (cfg.x64 && cfg.x64.filename) || 'Minnex.Photos-windows.exe';
    var info = cfg.byFile && cfg.byFile[filename];
    var metaText = info && info.sizeLabel ? (filename + ' · ' + info.sizeLabel) : filename;

    confirmBtn.href = url;
    if (fileMetaEl) fileMetaEl.textContent = metaText;
    if (appNameEl) appNameEl.textContent = filename;

    lastFocused = triggerEl || document.activeElement;
    prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    backdrop.hidden = false;
    try { confirmBtn.focus(); } catch (e) {}
  }

  document.addEventListener('click', function(ev){
    if (ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
    var link = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null;
    if (!link) return;
    if (link.hasAttribute('data-win-dl-direct')) return;
    if (link.closest('#minnex-node')) return;

    var pathname = '';
    try {
      var parsed = new URL(link.href, window.location.origin);
      if (parsed.origin !== window.location.origin) return;
      pathname = decodeURIComponent(parsed.pathname);
    } catch (e) {
      return;
    }

    if (!/^\\/dl\\/photos\\/[^/]+\\.exe$/i.test(pathname)) return;
    ev.preventDefault();
    openModal(link.href, link);
  });

  backdrop.addEventListener('click', function(ev){
    if (ev.target === backdrop) {
      closeModal(true);
      return;
    }
    if (ev.target && ev.target.closest && ev.target.closest('[data-win-modal-close]')) {
      closeModal(true);
    }
  });

  confirmBtn.addEventListener('click', function(ev){
    if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) {
      closeModal(false);
      return;
    }
    ev.preventDefault();
    var targetHref = confirmBtn.href;
    closeModal(false);
    if (targetHref) window.location.assign(targetHref);
  });

  confirmBtn.addEventListener('keydown', function(ev){
    if (ev.key === ' ') {
      ev.preventDefault();
      confirmBtn.click();
    }
  });

  document.addEventListener('keydown', function(ev){
    if (backdrop.hidden) return;
    if (ev.key === 'Escape') {
      ev.preventDefault();
      closeModal(true);
      return;
    }
    if (ev.key === 'Tab') {
      var focusables = getFocusable();
      if (!focusables.length) return;
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (ev.shiftKey && document.activeElement === first) {
        ev.preventDefault();
        last.focus();
      } else if (!ev.shiftKey && document.activeElement === last) {
        ev.preventDefault();
        first.focus();
      }
    }
  });
})();
</script>`;
}
