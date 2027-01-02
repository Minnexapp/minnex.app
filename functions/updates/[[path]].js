// Open-source Cloudflare Pages Function for https://minnex.app/updates/*
//
// Privacy & Security Invariants (auditable line by line):
// 1. NEVER reads, hashes, logs, or persists CF-Connecting-IP, X-Forwarded-For,
//    True-Client-IP, X-Real-IP, Cookie, Set-Cookie, Referer, Authorization,
//    raw User-Agent, request.cf, install UUIDs, or hardware IDs.
// 2. Writes ONLY strictly validated bounded enums and SemVer strings into
//    integer-only D1 aggregate tables (`daily_active_checks` and
//    `daily_update_transitions`) asynchronously via `context.waitUntil`.
// 3. Serves static signed manifests/timestamps/revocations via `env.ASSETS` with
//    `Cache-Control: public, max-age=60, must-revalidate` (never immutable or stale)
//    and redirects heavy binary/blockmap downloads via `302 Found` to GitHub Releases
//    CDN (preserving HTTP `Range`) with `Cache-Control: public, max-age=300`.
// 4. Gracefully no-ops D1 counters whenever `env.FLEET_DB` is unbound (e.g.,
//    Pages previews and local static builds).

export const ALLOWED_APPS = Object.freeze(
  new Set([
    'photos',
    'study',
    'node',
    'user',
    'finance',
    'health',
    'studio',
    'home',
    'contacts',
    'conversations',
    'calendar',
  ]),
);

export const APP_REPOS = Object.freeze({
  photos: 'ZarK/minnex.photos',
  study: 'ZarK/minnex.study',
  node: 'ZarK/minnex.node',
  user: 'ZarK/minnex.user',
  finance: 'ZarK/minnex.finance',
  health: 'ZarK/minnex.health',
  studio: 'ZarK/minnex.studio',
  home: 'ZarK/minnex.home',
  contacts: 'ZarK/minnex.contacts',
  conversations: 'ZarK/minnex.conversations',
  calendar: 'ZarK/minnex.calendar',
});

export const ALLOWED_BASE_TARGETS = Object.freeze(
  new Set(['win-x64', 'win-arm64', 'osx-arm64', 'osx-x64', 'linux-x64', 'linux-arm64']),
);

export const SEMVER_RE = /^[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}(-[a-z0-9.]{1,16})?$/;
export const MANIFEST_YML_RE = /^(latest|beta|rc)(-(mac|linux)(-arm64)?)?\.yml$/;
export const SAFE_FILENAME_RE = /^[A-Za-z0-9._-]+$/;

export const ALLOWED_DOWNLOAD_EXTENSIONS = Object.freeze([
  '.pkg.tar.zst',
  '.tar.gz',
  '.blockmap',
  '.AppImage',
  '.zip',
  '.exe',
  '.dmg',
  '.deb',
  '.rpm',
]);

export const ACTIVE_CHECK_SQL =
  'INSERT INTO daily_active_checks (day, app, version, target, initial_install, count) ' +
  'VALUES (?, ?, ?, ?, ?, 1) ' +
  'ON CONFLICT (day, app, version, target, initial_install) ' +
  'DO UPDATE SET count = count + 1';

export const UPDATE_TRANSITION_SQL =
  'INSERT INTO daily_update_transitions (day, app, from_version, to_version, target, count) ' +
  'VALUES (?, ?, ?, ?, ?, 1) ' +
  'ON CONFLICT (day, app, from_version, to_version, target) ' +
  'DO UPDATE SET count = count + 1';

export const CACHE_CONTROL_TRUST_METADATA = 'public, max-age=60, must-revalidate';
export const CACHE_CONTROL_DOWNLOAD_REDIRECT = 'public, max-age=300';
const MAX_FILENAME_LENGTH = 200;

export function validateApp(rawApp) {
  if (typeof rawApp !== 'string' || !ALLOWED_APPS.has(rawApp)) return null;
  return rawApp;
}

export function validateSemver(rawVersion) {
  if (typeof rawVersion !== 'string' || !SEMVER_RE.test(rawVersion)) return null;
  return rawVersion;
}

export function validateDownloadVersion(rawVersion) {
  if (typeof rawVersion !== 'string' || rawVersion.length === 0) return null;
  const stripped = rawVersion.startsWith('v') ? rawVersion.slice(1) : rawVersion;
  return validateSemver(stripped);
}

export function validateTarget(rawTarget, app) {
  if (typeof rawTarget !== 'string') return null;
  if (ALLOWED_BASE_TARGETS.has(rawTarget)) return rawTarget;
  if (app === 'node' && rawTarget.endsWith(':standalone')) {
    const base = rawTarget.slice(0, -':standalone'.length);
    if (ALLOWED_BASE_TARGETS.has(base)) return rawTarget;
  }
  return null;
}

export function validateInitial(rawInitial) {
  if (rawInitial === null || rawInitial === undefined) return 0;
  if (rawInitial === '0') return 0;
  if (rawInitial === '1') return 1;
  return null;
}

export function validateManifestFilename(rawFilename) {
  if (typeof rawFilename !== 'string' || !MANIFEST_YML_RE.test(rawFilename)) return null;
  return rawFilename;
}

export function validateDownloadFilename(rawFilename) {
  if (
    typeof rawFilename !== 'string' ||
    rawFilename.length === 0 ||
    rawFilename.length > MAX_FILENAME_LENGTH ||
    rawFilename.startsWith('.') ||
    rawFilename.includes('..') ||
    !SAFE_FILENAME_RE.test(rawFilename)
  ) {
    return null;
  }
  if (rawFilename === 'SHA256SUMS.txt') return rawFilename;
  for (const ext of ALLOWED_DOWNLOAD_EXTENSIONS) {
    if (rawFilename.endsWith(ext) && rawFilename.length > ext.length) {
      return rawFilename;
    }
  }
  return null;
}

function utcDayString(now = new Date()) {
  return now.toISOString().slice(0, 10);
}

function textError(status, message, extraHeaders = {}) {
  return new Response(message, {
    status,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'X-Robots-Tag': 'noindex, nofollow',
      ...extraHeaders,
    },
  });
}

function getStructuredParam(url, headers, queryKey, headerKey) {
  if (url.searchParams.has(queryKey)) {
    return url.searchParams.get(queryKey);
  }
  return headers.get(headerKey);
}

function scheduleWrite(context, promise) {
  const safePromise = Promise.resolve(promise).catch(() => {
    // Counter writes must never fail or block serving update manifests or redirects.
  });
  if (typeof context?.waitUntil === 'function') {
    context.waitUntil(safePromise);
  }
}

async function recordActiveCheck(db, { day, app, version, target, initialInstall }) {
  await db.prepare(ACTIVE_CHECK_SQL).bind(day, app, version, target, initialInstall).run();
}

async function recordUpdateTransition(db, { day, app, fromVersion, toVersion, target }) {
  await db.prepare(UPDATE_TRANSITION_SQL).bind(day, app, fromVersion, toVersion, target).run();
}

function buildDownloadRedirectResponse(context, { url, request, db, now, method, app, toVersion, file }) {
  const repo = APP_REPOS[app];
  const location = `https://github.com/${repo}/releases/download/v${toVersion}/${file}`;

  if (method === 'GET' && db) {
    const fromVersion = validateSemver(getStructuredParam(url, request.headers, 'from', 'x-minnex-from-version'));
    const target = validateTarget(getStructuredParam(url, request.headers, 'target', 'x-minnex-target'), app);

    if (fromVersion !== null && target !== null) {
      scheduleWrite(
        context,
        recordUpdateTransition(db, {
          day: utcDayString(now),
          app,
          fromVersion,
          toVersion,
          target,
        }),
      );
    }
  }

  return new Response(null, {
    status: 302,
    headers: {
      Location: location,
      'Cache-Control': CACHE_CONTROL_DOWNLOAD_REDIRECT,
      'X-Content-Type-Options': 'nosniff',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  });
}

function hasDeclaredBlockmap(entry) {
  if (typeof entry.blockmapSha256 === 'string' && /^[0-9a-f]{64}$/.test(entry.blockmapSha256)) {
    return true;
  }
  if (typeof entry.blockmapUrl === 'string' && /^https?:\/\/\S+$/.test(entry.blockmapUrl)) {
    return true;
  }
  return false;
}

function headDeclaresDownloadFile(head, downloadFile) {
  if (!head || typeof head !== 'object' || Array.isArray(head)) return false;
  const primaryEntries =
    head.artifacts && typeof head.artifacts === 'object' && !Array.isArray(head.artifacts)
      ? Object.values(head.artifacts)
      : [];
  const extraEntries = Array.isArray(head.additionalArtifacts) ? head.additionalArtifacts : [];
  const declaredEntries = [...primaryEntries, ...extraEntries];
  const isBlockmap = downloadFile.endsWith('.blockmap');
  const baseFilename = isBlockmap ? downloadFile.slice(0, -'.blockmap'.length) : null;

  for (const entry of declaredEntries) {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry) || typeof entry.filename !== 'string') {
      continue;
    }
    if (entry.filename === downloadFile) {
      return true;
    }
    if (
      isBlockmap &&
      !entry.filename.endsWith('.blockmap') &&
      entry.filename === baseFilename &&
      hasDeclaredBlockmap(entry)
    ) {
      return true;
    }
  }
  return false;
}

async function resolveDeclaredChannelVersion(env, origin, app, downloadFile) {
  if (!env?.ASSETS || typeof env.ASSETS.fetch !== 'function') {
    return null;
  }

  let feedDoc;
  try {
    const feedUrl = new URL(`/updates/${app}/minnex-update.json`, origin);
    const assetResponse = await env.ASSETS.fetch(new Request(feedUrl.toString(), { method: 'GET' }));
    if (!assetResponse || assetResponse.status !== 200) {
      return null;
    }
    feedDoc = JSON.parse(await assetResponse.text());
  } catch {
    return null;
  }

  if (!feedDoc || typeof feedDoc !== 'object' || Array.isArray(feedDoc)) {
    return null;
  }
  if (Object.hasOwn(feedDoc, 'app') && feedDoc.app !== app) {
    return null;
  }
  const channels = feedDoc.channels;
  if (!channels || typeof channels !== 'object' || Array.isArray(channels)) {
    return null;
  }

  const latestHead = Object.hasOwn(channels, 'latest') ? channels.latest : null;
  const betaHead = Object.hasOwn(channels, 'beta') ? channels.beta : null;
  const activeHeads = [latestHead, betaHead].filter(Boolean);
  const matchedHead = activeHeads.find((head) => headDeclaresDownloadFile(head, downloadFile));
  return matchedHead ? validateDownloadVersion(matchedHead.version) : null;
}

async function serveStaticUpdateAsset(
  env,
  origin,
  assetPath,
  method,
  contentType,
  cacheControl = CACHE_CONTROL_TRUST_METADATA,
) {
  if (!env?.ASSETS || typeof env.ASSETS.fetch !== 'function') {
    return textError(404, 'Not Found');
  }
  const cleanUrl = new URL(assetPath, origin);
  const assetResponse = await env.ASSETS.fetch(new Request(cleanUrl.toString(), { method }));
  if (!assetResponse || assetResponse.status === 404) {
    return textError(404, 'Not Found');
  }
  if (assetResponse.status >= 400) {
    return textError(assetResponse.status, 'Not Found');
  }

  const headers = new Headers({
    'Content-Type': contentType,
    'Cache-Control': cacheControl,
    'X-Content-Type-Options': 'nosniff',
    'X-Robots-Tag': 'noindex, nofollow',
  });
  const etag = assetResponse.headers.get('etag');
  if (etag) headers.set('ETag', etag);

  return new Response(method === 'HEAD' ? null : assetResponse.body, {
    status: assetResponse.status,
    headers,
  });
}

export async function onRequest(context) {
  const { request, env } = context;
  const method = request.method;
  if (method !== 'GET' && method !== 'HEAD') {
    return textError(405, 'Method Not Allowed', { Allow: 'GET, HEAD' });
  }

  // Inspect raw URL path before WHATWG URL normalization collapses dot segments.
  const rawUrlStr = String(request.url || '');
  const schemeEnd = rawUrlStr.indexOf('://');
  const pathStart = schemeEnd !== -1 ? rawUrlStr.indexOf('/', schemeEnd + 3) : rawUrlStr.indexOf('/');
  const rawPathBeforeQuery = pathStart !== -1 ? rawUrlStr.slice(pathStart).split(/[?#]/, 1)[0] : '';
  if (rawPathBeforeQuery.includes('..') || rawPathBeforeQuery.includes('%') || rawPathBeforeQuery.includes('\\')) {
    return textError(400, 'Bad Request');
  }

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return textError(400, 'Bad Request');
  }

  const rawPathname = url.pathname;
  if (!rawPathname.startsWith('/updates/')) {
    return textError(404, 'Not Found');
  }

  // Reject any percent-encoded bytes, backslashes, or dot-dot traversals in the path upfront.
  // Valid update routes use only unreserved ASCII characters (A-Za-z0-9._-/).
  if (rawPathname.includes('%') || rawPathname.includes('\\') || rawPathname.includes('..')) {
    return textError(400, 'Bad Request');
  }

  const relPath = rawPathname.slice('/updates/'.length);
  if (relPath.length === 0 || relPath.endsWith('/') || relPath.includes('//')) {
    return textError(404, 'Not Found');
  }

  const segments = relPath.split('/');
  const now = typeof context?.now === 'function' ? context.now() : new Date();
  const db = env?.FLEET_DB && typeof env.FLEET_DB.prepare === 'function' ? env.FLEET_DB : null;

  // 1. GET /updates/revocations.json
  if (segments.length === 1 && segments[0] === 'revocations.json') {
    return serveStaticUpdateAsset(
      env,
      url.origin,
      '/updates/revocations.json',
      method,
      'application/json; charset=utf-8',
    );
  }

  // 2 & 3. GET /updates/<app>/minnex-update.json(.sig), /updates/<app>/timestamp.json,
  //        /updates/<app>/<manifest>.yml, or 2-segment declared electron-updater artifact / .blockmap
  if (segments.length === 2) {
    const app = validateApp(segments[0]);
    if (!app) {
      return textError(404, 'Not Found');
    }

    const file = segments[1];
    if (file === 'minnex-update.json' || file === 'minnex-update.json.sig' || file === 'timestamp.json') {
      const response = await serveStaticUpdateAsset(
        env,
        url.origin,
        `/updates/${app}/${file}`,
        method,
        'application/json; charset=utf-8',
        CACHE_CONTROL_TRUST_METADATA,
      );

      if (file === 'minnex-update.json' && method === 'GET' && response.status >= 200 && response.status < 300 && db) {
        const version = validateSemver(getStructuredParam(url, request.headers, 'v', 'x-minnex-version'));
        const target = validateTarget(getStructuredParam(url, request.headers, 'target', 'x-minnex-target'), app);
        const initialInstall = validateInitial(getStructuredParam(url, request.headers, 'initial', 'x-minnex-initial'));

        if (version !== null && target !== null && initialInstall !== null) {
          scheduleWrite(
            context,
            recordActiveCheck(db, {
              day: utcDayString(now),
              app,
              version,
              target,
              initialInstall,
            }),
          );
        }
      }

      return response;
    }

    const manifest = validateManifestFilename(file);
    if (manifest) {
      return serveStaticUpdateAsset(
        env,
        url.origin,
        `/updates/${app}/${manifest}`,
        method,
        'text/yaml; charset=utf-8',
      );
    }

    const downloadFile = validateDownloadFilename(file);
    if (downloadFile && downloadFile !== 'SHA256SUMS.txt') {
      const toVersion = await resolveDeclaredChannelVersion(env, url.origin, app, downloadFile);
      if (!toVersion) {
        return textError(404, 'Not Found');
      }
      return buildDownloadRedirectResponse(context, {
        url,
        request,
        db,
        now,
        method,
        app,
        toVersion,
        file: downloadFile,
      });
    }

    return textError(404, 'Not Found');
  }

  // 4. GET /updates/<app>/download/<ver>/<file> -> 302 Found to GitHub Releases CDN (Range-preserving)
  if (segments.length === 4 && segments[1] === 'download') {
    const app = validateApp(segments[0]);
    if (!app) {
      return textError(404, 'Not Found');
    }

    const toVersion = validateDownloadVersion(segments[2]);
    if (!toVersion) {
      return textError(400, 'Bad Request');
    }

    const file = validateDownloadFilename(segments[3]);
    if (!file) {
      return textError(400, 'Bad Request');
    }

    return buildDownloadRedirectResponse(context, {
      url,
      request,
      db,
      now,
      method,
      app,
      toVersion,
      file,
    });
  }

  return textError(404, 'Not Found');
}
