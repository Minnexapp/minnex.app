// Server-side download redirect (/dl/:app/:filename) backed by a build-time allowlist.
// Counts anonymous aggregate downloads (by artifact and source page) with zero cookies or IPs.
import { classifyDevice, isProductionHost, parseReferrer, recordEvent } from '../../_analytics.js';
import { DOWNLOAD_TARGETS } from '../../_downloads.js';

export function onRequest(context) {
  const { request, params, env } = context;
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response('Method Not Allowed', { status: 405, headers: { Allow: 'GET, HEAD' } });
  }

  const app = String(params?.app || '');
  const filename = String(params?.filename || '');
  const key = `${app}/${filename}`;
  const target = DOWNLOAD_TARGETS[key];

  if (!target) {
    return new Response('Not Found', {
      status: 404,
      headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' },
    });
  }

  if (request.method === 'GET') {
    const url = new URL(request.url);
    if (isProductionHost(url.hostname)) {
      const { fromPath, referrerHost } = parseReferrer(request.headers.get('referer'));
      const device = classifyDevice(request.headers.get('user-agent'));
      const country = typeof request.cf?.country === 'string' ? request.cf.country : '';
      recordEvent(env, {
        event: 'download',
        path: filename,
        fromPath,
        referrerHost,
        device,
        app,
        country,
      });
    }
  }

  return new Response(null, {
    status: 302,
    headers: {
      Location: target,
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  });
}
