import list from '../../links.json';
import { problems, usable } from '../../src/links/items.js';
import { renderPage } from '../../src/links/page.js';

const items = usable(list);

export function onRequestGet() {
  for (const p of problems(list)) console.error('links.json, left out:', p);
  return new Response(renderPage(items, new Date().toISOString().slice(0, 10)), {
    headers: { // public/_headers does not apply to pages made by Functions
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=0, must-revalidate',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'X-Frame-Options': 'SAMEORIGIN',
      'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
      'Strict-Transport-Security': 'max-age=31536000; includeSubDomains'
    }
  });
}
