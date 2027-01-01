import { clean, BadInput } from './validate.js';
import { list, save, edit, remove } from './store.js';
import { renderPage } from './page.js';
import { seed } from './seed.js';

// public/_headers does not apply to responses made by Functions
const SECURITY = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'SAMEORIGIN',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains'
};
const json = (status, body, headers = {}) => new Response(JSON.stringify(body, null, 2), {
  status, headers: { ...SECURITY, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers }
});
const today = () => new Date().toISOString().slice(0, 10);

// Compares hashes, so the time taken says nothing about how much of the key was right
async function keyMatches(request, key) {
  const sent = (request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  const hash = async s => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
  const [a, b] = await Promise.all([hash(sent), hash(key)]);
  return a.reduce((diff, byte, i) => diff | (byte ^ b[i]), 0) === 0;
}

async function readJson(request) {
  const text = await request.text();
  if (text.length > 10000) throw new BadInput('That is too long');
  try { return JSON.parse(text); } catch { throw new BadInput('The body must be valid JSON'); }
}

/** /api/links and /api/links/:id */
export async function handleApi(request, env, id) {
  const { method } = request, db = env.LINKS_DB;
  const allowed = id === undefined ? ['GET', 'POST'] : ['PATCH', 'DELETE'];
  if (!allowed.includes(method)) return json(405, { error: `Use ${allowed.join(' or ')} here` }, { Allow: allowed.join(', ') });
  if (method !== 'GET') {
    if (!env.LINKS_KEY) return json(503, { error: 'LINKS_KEY is not set on the site yet' });
    if (!await keyMatches(request, env.LINKS_KEY)) return json(401, { error: 'Missing or wrong key. Send Authorization: Bearer <key>' });
  }
  if (!db) return json(503, { error: 'The LINKS_DB database is not connected to the site yet' });

  try {
    if (method === 'GET') return json(200, { items: await list(db) });
    if (method === 'POST') {
      const saved = await save(db, clean(await readJson(request), ['url', 'title']), today());
      return json(saved.created ? 201 : 200, saved);
    }
    const number = /^\d{1,15}$/.test(id) ? Number(id) : 0;
    const result = method === 'DELETE' ? await remove(db, number) : await edit(db, number, clean(await readJson(request)));
    if (!result) return json(404, { error: 'There is no item with that id' });
    if (result === 'taken') return json(409, { error: 'Another item already has that url' });
    return json(200, method === 'DELETE' ? { removed: result } : { item: result });
  } catch (e) {
    if (e instanceof BadInput) return json(400, { error: e.message });
    console.error('links api:', e);
    return json(500, { error: 'Something went wrong on the site. List the items to see what was saved before trying again' });
  }
}

/** /bio/link-page */
export async function handlePage(request, env) {
  if (!['GET', 'HEAD'].includes(request.method)) return new Response('Use GET', { status: 405, headers: { ...SECURITY, Allow: 'GET, HEAD' } });
  let items = seed;
  if (env.LINKS_DB) {
    try { items = await list(env.LINKS_DB); } catch (e) { console.error('link page is showing the starting items:', e); }
  }
  return new Response(renderPage(items, today()), {
    headers: { ...SECURITY, 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=0, must-revalidate' }
  });
}
