const FIELDS = ['url', 'title', 'type', 'description', 'pinned', 'date', 'icon'];
const LIMITS = { title: 120, description: 160 };

export class BadInput extends Error {}
const bad = message => { throw new BadInput(message); };

function webUrl(name, value, protocols) {
  let u;
  try { u = new URL(value); } catch { bad(`${name} must be a full web address, such as https://example.com`); }
  if (!protocols.includes(u.protocol)) bad(`${name} must start with ${protocols.map(p => p + '//').join(' or ')}`);
  if (u.username || u.password) bad(`${name} must not contain a username or password`);
  if (u.href.length > 2048) bad(`${name} is too long`);
  return u.href;
}

/** Checks what was sent and returns only those fields, cleaned. `required` lists the fields that must be there. */
export function clean(body, required = []) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) bad('Send a JSON object');
  const unknown = Object.keys(body).filter(k => !FIELDS.includes(k));
  if (unknown.length) bad(`Unknown field: ${unknown.join(', ').slice(0, 100)}. Use ${FIELDS.join(', ')}`);
  for (const k of required) if (body[k] === undefined) bad(`${k} is required`);
  for (const k of ['url', 'title', 'type', 'description', 'date', 'icon'])
    if (body[k] !== undefined && typeof body[k] !== 'string') bad(`${k} must be text`);

  const out = {};
  if (body.url !== undefined) out.url = webUrl('url', body.url, ['https:', 'http:']);
  for (const k of ['title', 'description']) {
    if (body[k] === undefined) continue;
    out[k] = body[k].replace(/\s+/g, ' ').trim();
    if (out[k].length > LIMITS[k]) bad(`${k} must be ${LIMITS[k]} characters or fewer`);
  }
  if (out.title === '') bad('title must not be empty');
  if (body.type !== undefined) out.type = ['link', 'article'].includes(body.type) ? body.type : bad('type must be link or article');
  if (body.pinned !== undefined) out.pinned = typeof body.pinned === 'boolean' ? body.pinned : bad('pinned must be true or false');
  if (body.date !== undefined) {
    const d = new Date(body.date + 'T00:00:00Z');
    if (!/^\d{4}-\d\d-\d\d$/.test(body.date) || isNaN(d) || d.toISOString().slice(0, 10) !== body.date) bad('date must be a real date as YYYY-MM-DD');
    out.date = body.date;
  }
  // An empty icon goes back to the linked site's own icon; a path such as /bio/icons/x.png is a file on this site
  if (body.icon !== undefined) out.icon = body.icon === '' || /^\/(?!\/)[\w./-]+$/.test(body.icon) ? body.icon : webUrl('icon', body.icon, ['https:']);
  if (!Object.keys(out).length) bad('Nothing to change');
  return out;
}
