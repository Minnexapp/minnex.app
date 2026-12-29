// Clean, accessible Windows SmartScreen pre-download modal for Minnex Photos and Minnex Node (.exe installers).
// Progressive enhancement: without JS, download links behave as ordinary links.
import { esc } from './layout.mjs';

function assetHref(appId, asset) {
  return asset?.filename ? `/dl/${appId}/${encodeURIComponent(asset.filename)}` : asset?.url || '#';
}

function getWindowsExeAssets(releases, appId, productName) {
  const winPlat = (releases?.platforms || []).find((p) => p.id === 'windows');
  const assets = (winPlat?.assets || []).filter((a) => a.format === 'exe');
  const x64 = assets.find((a) => a.arch === 'x64') || assets[0] || null;
  const arm64 = assets.find((a) => a.arch === 'arm64') || null;
  const fallbackRepo =
    appId === 'node'
      ? 'ZarK/minnex.node'
      : appId === 'study'
        ? 'ZarK/minnex.study'
        : 'ZarK/minnex.photos';
  const checksumsUrl = releases?.checksumsUrl || `https://github.com/${fallbackRepo}/releases`;
  const releaseUrl = releases?.releaseUrl || `https://github.com/${fallbackRepo}/releases`;
  const toEntry = (a) =>
    a
      ? {
          appId,
          productName,
          arch: a.arch,
          label: a.label,
          filename: a.filename,
          sizeLabel: a.sizeLabel || '',
          dlUrl: assetHref(appId, a),
          checksumsUrl,
          releaseUrl,
        }
      : null;
  return {
    x64: toEntry(x64),
    arm64: toEntry(arm64),
    all: assets.map(toEntry),
  };
}

export function getWindowsPhotosAssets(releases) {
  return getWindowsExeAssets(releases, 'photos', 'Minnex Photos');
}

export function getWindowsNodeAssets(nodeReleases) {
  return getWindowsExeAssets(nodeReleases, 'node', 'Minnex Node');
}

export function getWindowsStudyAssets(studyReleases) {
  return getWindowsExeAssets(studyReleases, 'study', 'Minnex Study');
}

const WIN_SHIELD_SVG = `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M8 1.2 2.4 3.4v4.3c0 3.4 2.3 6.2 5.6 7.1 3.3-.9 5.6-3.7 5.6-7.1V3.4L8 1.2z" fill="currentColor" opacity="0.22"/><path d="M8 1.8 3 3.8v3.9c0 3.1 2.1 5.6 5 6.4 2.9-.8 5-3.3 5-6.4V3.8L8 1.8z" fill="none" stroke="currentColor" stroke-width="1.25"/><path d="M8 1.8v12.3M3 7.6h10" stroke="currentColor" stroke-width="1" opacity="0.65"/></svg>`;

const WIN_INFO_SVG = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M12 11v5.5"/><circle cx="12" cy="7.75" r="0.9" fill="currentColor" stroke="none"/></svg>`;

export function renderWindowsDownloadModal(releases) {
  const win = getWindowsPhotosAssets(releases);
  const primary = win.x64 || win.arm64;
  if (!primary) return '';

  const checksumsUrl = primary.checksumsUrl;
  const releaseUrl = primary.releaseUrl;
  const defaultMeta = [primary.filename, primary.sizeLabel].filter(Boolean).join(' · ');

  return `
<div class="win-modal-backdrop" id="win-dl-modal" hidden>
  <div class="win-modal" role="dialog" aria-modal="true" aria-labelledby="win-dl-modal-title" aria-describedby="win-dl-modal-cert win-dl-modal-desc" tabindex="-1">
    <div class="win-modal-head">
      <div>
        <div class="win-modal-eyebrow">Windows installer</div>
        <h2 id="win-dl-modal-title">Why Windows shows a warning &#8212; and how to install</h2>
      </div>
      <button type="button" class="win-modal-close" data-win-modal-close aria-label="Close dialog">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
      </button>
    </div>

    <div class="win-modal-note" id="win-dl-modal-cert">
      <span class="win-modal-note-icon" aria-hidden="true">${WIN_INFO_SVG}</span>
      <div class="win-modal-note-body">
        <div class="win-modal-note-title">No Windows code-signing certificate yet</div>
        <p><span data-win-modal-product>Minnex Photos</span> is a free open-source beta without a paid signing certificate yet, so Windows flags it as unrecognized. Verify downloads via <a href="${esc(checksumsUrl)}" data-win-modal-checksums rel="noopener">SHA-256 checksums</a> on <a href="${esc(releaseUrl)}" data-win-modal-release rel="noopener">GitHub</a>.</p>
      </div>
    </div>

    <p class="win-modal-lead" id="win-dl-modal-desc">Because of that, Windows Defender SmartScreen shows a blue popup when you open the installer. Two quick clicks start the install:</p>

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
        <p class="win-ss-caption">Click <strong>Run anyway</strong> to open the <span data-win-modal-product>Minnex Photos</span> installer.</p>
      </div>
    </div>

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

export function windowsDownloadModalScript(
  releases,
  { enhanceHomeCta = false, nodeReleases = null, studyReleases = null } = {},
) {
  const win = getWindowsPhotosAssets(releases);
  const nodeWin = nodeReleases ? getWindowsNodeAssets(nodeReleases) : { all: [] };
  const studyWin = studyReleases ? getWindowsStudyAssets(studyReleases) : { all: [] };
  if (!win.x64 && !win.arm64 && !nodeWin.all.length && !studyWin.all.length) return '';

  const byFile = Object.fromEntries(
    [...win.all, ...nodeWin.all, ...studyWin.all].map((a) => [`${a.appId}/${a.filename}`, a]),
  );

  const payload = JSON.stringify({
    enhanceHomeCta: Boolean(enhanceHomeCta),
    x64: win.x64,
    arm64: win.arm64,
    byFile,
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
  var productEls = Array.prototype.slice.call(backdrop.querySelectorAll('[data-win-modal-product]'));
  var checksumsEl = backdrop.querySelector('[data-win-modal-checksums]');
  var releaseEl = backdrop.querySelector('[data-win-modal-release]');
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

  function openModal(url, triggerEl, appId, filename) {
    var info = (cfg.byFile && cfg.byFile[appId + '/' + filename]) || null;
    var productName =
      (info && info.productName) ||
      (appId === 'node' ? 'Minnex Node' : appId === 'study' ? 'Minnex Study' : 'Minnex Photos');
    var displayFile =
      (info && info.filename) ||
      filename ||
      (appId === 'node'
        ? 'Minnex.Node-windows.exe'
        : appId === 'study'
          ? 'Minnex.Study-windows.exe'
          : 'Minnex.Photos-windows.exe');
    var metaText = info && info.sizeLabel ? (displayFile + ' · ' + info.sizeLabel) : displayFile;

    confirmBtn.href = url;
    if (fileMetaEl) fileMetaEl.textContent = metaText;
    if (appNameEl) appNameEl.textContent = displayFile;
    for (var i = 0; i < productEls.length; i++) productEls[i].textContent = productName;
    if (checksumsEl && info && info.checksumsUrl) checksumsEl.href = info.checksumsUrl;
    if (releaseEl && info && info.releaseUrl) releaseEl.href = info.releaseUrl;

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

    var pathname = '';
    try {
      var parsed = new URL(link.href, window.location.origin);
      if (parsed.origin !== window.location.origin) return;
      pathname = decodeURIComponent(parsed.pathname);
    } catch (e) {
      return;
    }

    var match = pathname.match(/^\\/dl\\/(photos|node|study)\\/([^/]+\\.exe)$/i);
    if (!match) return;
    ev.preventDefault();
    openModal(link.href, link, match[1].toLowerCase(), match[2]);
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
