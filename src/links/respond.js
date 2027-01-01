import { LIST, problems, usable } from './items.js';
import { renderPage } from './page.js';

// public/_headers does not apply to pages made by Functions
const HEADERS = {
  'Content-Type': 'text/html; charset=utf-8',
  'Cache-Control': 'public, max-age=0, must-revalidate',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'SAMEORIGIN',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains'
};

/** /bio (no slug) is the whole list, and /bio/<slug> is one item. */
export function respond(list, slug, today = new Date().toISOString().slice(0, 10)) {
  for (const p of problems(list)) console.error('links.json, left out:', p);
  const items = usable(list);
  if (!slug || slug === LIST) return new Response(renderPage(items, today), { headers: HEADERS });
  const one = items.find(i => i.slug === slug.toLowerCase());
  if (!one) return new Response(renderPage(items, today, { missing: true }), { status: 404, headers: HEADERS });
  if (!one.text) return new Response(null, { status: 302, headers: { Location: new URL(one.url).href, 'Cache-Control': 'no-store' } });
  return new Response(renderPage(items, today, { one }), { headers: HEADERS });
}
