// Anonymous, zero-cookie, zero-IP aggregate analytics helpers for minnex.app.
// Stores only coarse aggregate fields (path, 1-hop internal transition or external referrer host,
// coarse device class, download filename, and ISO country code). Never stores IP addresses,
// raw User-Agent strings, cookies, or visitor identifiers.

const PRODUCTION_HOSTS = new Set(['minnex.app', 'www.minnex.app']);

const BOT_RE =
  /bot|crawl|spider|slurp|mediapartners|facebookexternalhit|twitterbot|linkedinbot|whatsapp|telegrambot|discordbot|slackbot|applebot|bingpreview|gptbot|claudebot|claude-user|perplexitybot|oai-searchbot|anthropic-ai|ccbot|bytespider|ahrefsbot|semrushbot|mj12bot|dotbot|yandex|baidu|duckduckbot|curl\/|wget\/|python-requests|go-http-client|headlesschrome|lighthouse|pagespeed|uptime|monitor|check_http/i;

const MOBILE_RE = /iphone|ipod|android.*mobile|windows phone|blackberry|opera mini|mobile safari/i;
const TABLET_RE = /ipad|android(?!.*mobile)|tablet/i;

export function isProductionHost(hostname) {
  return PRODUCTION_HOSTS.has(String(hostname || '').toLowerCase());
}

export function classifyDevice(userAgent) {
  const ua = String(userAgent || '');
  if (!ua || BOT_RE.test(ua)) return 'bot';
  if (MOBILE_RE.test(ua)) return 'mobile';
  if (TABLET_RE.test(ua)) return 'tablet';
  return 'desktop';
}

export function normalizePath(pathname) {
  let clean = String(pathname || '/').split('?')[0].split('#')[0];
  if (!clean.startsWith('/')) clean = `/${clean}`;
  clean = clean.replace(/\/{2,}/g, '/');
  if (clean.length > 1 && !clean.endsWith('/') && !/\.[a-z0-9]{1,8}$/i.test(clean)) {
    clean = `${clean}/`;
  }
  return clean.slice(0, 160);
}

export function parseReferrer(refererHeader) {
  if (!refererHeader) return { fromPath: '', referrerHost: '' };
  try {
    const ref = new URL(refererHeader);
    const host = ref.hostname.toLowerCase().replace(/^www\./, '');
    if (host === 'minnex.app') {
      return { fromPath: normalizePath(ref.pathname), referrerHost: '' };
    }
    return { fromPath: '', referrerHost: host.slice(0, 120) };
  } catch {
    return { fromPath: '', referrerHost: '' };
  }
}

export function recordEvent(env, { event, path, fromPath = '', referrerHost = '', device = 'desktop', app = '', country = '' }) {
  const dataset = env?.ANALYTICS;
  if (!dataset || typeof dataset.writeDataPoint !== 'function') return false;
  try {
    dataset.writeDataPoint({
      indexes: [String(event || 'page').slice(0, 32)],
      blobs: [
        String(event || 'page').slice(0, 32),
        String(path || '/').slice(0, 160),
        String(fromPath || '').slice(0, 160),
        String(referrerHost || '').slice(0, 120),
        String(device || '').slice(0, 16),
        String(app || '').slice(0, 32),
        String(country || '').slice(0, 8),
      ],
      doubles: [1],
    });
    return true;
  } catch {
    return false;
  }
}
