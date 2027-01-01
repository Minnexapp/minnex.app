// Cloudflare Pages middleware: anonymous aggregate page-view and navigation counter.
// Runs only on non-excluded routes (see dist/_routes.json). Zero cookies, zero IP storage, zero JS.
import { classifyDevice, isProductionHost, normalizePath, parseReferrer, recordEvent } from './_analytics.js';

export async function onRequest(context) {
  const response = await context.next();

  try {
    const { request, env } = context;
    if (request.method !== 'GET') return response;
    if (response.status < 200 || response.status >= 400) return response;

    const url = new URL(request.url);
    if (!isProductionHost(url.hostname)) return response;
    if (url.pathname.startsWith('/dl/') || url.pathname.startsWith('/updates/')) return response;

    const contentType = (response.headers.get('content-type') || '').toLowerCase();
    const isMarkdown = url.pathname.endsWith('.md') || url.pathname === '/llms.txt' || url.pathname === '/llms-full.txt';
    const isHtml = contentType.includes('text/html');
    if (!isHtml && !isMarkdown) return response;

    const { fromPath, referrerHost } = parseReferrer(request.headers.get('referer'));
    const device = classifyDevice(request.headers.get('user-agent'));
    const country = typeof request.cf?.country === 'string' ? request.cf.country : '';

    recordEvent(env, {
      event: isMarkdown ? 'md' : 'page',
      path: normalizePath(url.pathname),
      fromPath,
      referrerHost,
      device,
      app: '',
      country,
    });
  } catch {
    // Analytics must never interfere with serving pages.
  }

  return response;
}
