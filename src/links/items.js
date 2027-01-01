// What each type must have, and what else it may have. `type`, `pinned`, `date` and `slug` work for all of them.
const TYPES = {
  prompt: { must: ['title', 'text', 'date'], may: ['url', 'ios', 'android', 'icon', 'image'] },
  trick: { must: ['title', 'text', 'date'], may: ['url', 'ios', 'android', 'icon', 'image'] },
  quote: { must: ['text', 'date'], may: ['by', 'image'] },
  article: { must: ['title', 'url', 'date'], may: ['icon'] },
  link: { must: ['title', 'url'], may: ['description', 'icon'] }
};
const STORES = { ios: 'apps.apple.com', android: 'play.google.com' };
/** /bio/link-page shows the whole list, so no item can have that address. */
export const LIST = 'link-page';
const LIMITS = { title: 120, description: 160, by: 80, text: 6000 };

const webUrl = (v, protocols) => { try { return protocols.includes(new URL(v).protocol); } catch { return false; } };
const realDate = v => /^\d{4}-\d\d-\d\d$/.test(v) && !isNaN(new Date(v)) && new Date(v).toISOString().startsWith(v);

function check(item) {
  if (!item || typeof item !== 'object' || Array.isArray(item)) return ['must be an object in { }'];
  const rules = Object.hasOwn(TYPES, item.type) && TYPES[item.type];
  if (!rules) return [`type must be one of ${Object.keys(TYPES).join(', ')}`];
  const allowed = ['type', 'pinned', 'date', 'slug', ...rules.must, ...rules.may], found = [];
  for (const k of Object.keys(item)) if (!allowed.includes(k)) found.push(`${k} is not used for type ${item.type}`);
  for (const k of rules.must) if (item[k] === undefined) found.push(`${k} is missing`);
  for (const k of allowed) {
    const v = item[k];
    if (v === undefined || k === 'type') continue;
    if (k === 'pinned') { if (typeof v !== 'boolean') found.push('pinned must be true or false'); continue; }
    if (typeof v !== 'string' || !v.trim()) { found.push(`${k} must be text, and not empty`); continue; }
    const limit = k === 'text' && item.type === 'quote' ? 400 : LIMITS[k];
    if (v.length > limit) found.push(`${k} is longer than ${limit} characters`);
    if (k === 'url' && !webUrl(v, ['https:', 'http:'])) found.push('url must be a full address starting with https://');
    if (['icon', 'image'].includes(k) && !webUrl(v, ['https:']) && !/^\/(?!\/)[\w./-]+$/.test(v)) found.push(`${k} must start with https:// or be a file on this site`);
    if (STORES[k] && !(webUrl(v, ['https:']) && new URL(v).hostname === STORES[k])) found.push(`${k} must be the app's address on https://${STORES[k]}`);
    if (k === 'slug' && (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(v) || v.length > 60 || v === LIST)) found.push('slug must be up to 60 small letters, numbers and single dashes, such as my-first-prompt');
    if (k === 'date' && !realDate(v)) found.push('date must be a real date as YYYY-MM-DD');
  }
  return found;
}

// Two articles or links with one address, or two posts with the same words, are the same thing twice
const sameness = i => ['article', 'link'].includes(i.type) ? new URL(i.url).href : i.type + ' ' + i.text.trim();

// The address of an item, made from its title, or from the words of a quote
function autoSlug(i, taken) {
  const words = (i.title || i.text).normalize('NFKD').replace(/[\u0300-\u036f'\u2019]/g, '').toLowerCase().match(/[a-z0-9]+/g) || [];
  let base = '';
  for (const w of words) { if ((base + '-' + w).length > 56) break; base += (base && '-') + w; }
  base = base || [i.type, i.date].filter(Boolean).join('-');
  let slug = base;
  for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;
  return slug;
}

function inspect(list) {
  const good = [], found = [], seen = new Set(), taken = new Set([LIST]);
  list.forEach((item, n) => {
    let wrong = check(item);
    if (!wrong.length && seen.has(sameness(item))) wrong = ['is already in the list'];
    if (!wrong.length && taken.has(item.slug)) wrong = ['slug is already used by another entry'];
    if (wrong.length) return wrong.forEach(w => found.push(`Entry ${n + 1}${item?.title ? ` (${String(item.title).slice(0, 40)})` : ''}: ${w}`));
    seen.add(sameness(item));
    // In file order, so an entry added later never takes the address of an older one
    const slug = item.slug || autoSlug(item, taken);
    taken.add(slug);
    good.push({ item: { ...item, slug }, n });
  });
  return { good, found };
}

/** Everything wrong with the list, in plain words. Empty when all is well. */
export const problems = list => Array.isArray(list) ? inspect(list).found : ['The file must be a list in [ ]'];

/** The entries that can be shown, in display order: pinned, then newest. On one day, the last one in the file comes first. */
export function usable(list) {
  if (!Array.isArray(list)) return [];
  return inspect(list).good.sort((a, b) => {
    const x = a.item, y = b.item, dx = x.date ?? '', dy = y.date ?? '';
    return !!y.pinned - !!x.pinned || (dx < dy ? 1 : dx > dy ? -1 : dx ? b.n - a.n : a.n - b.n);
  }).map(g => g.item);
}
