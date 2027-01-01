import { seed } from './seed.js';

const TABLE = `CREATE TABLE links (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  url TEXT NOT NULL UNIQUE,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  icon TEXT NOT NULL,
  date TEXT,
  pinned INTEGER NOT NULL
)`;
const COLS = ['url', 'type', 'title', 'description', 'icon', 'date', 'pinned'];
const INSERT = `INSERT INTO links (${COLS.join(', ')}) VALUES (?, ?, ?, ?, ?, ?, ?)`;
// A field that was not sent arrives as null and keeps its current value
const KEEP = COLS.map(c => `${c} = COALESCE(?, ${c})`).join(', ');

const row = i => COLS.map(c => typeof i[c] === 'boolean' ? Number(i[c]) : i[c] ?? null);
const item = r => r && { id: r.id, type: r.type, url: r.url, title: r.title, description: r.description, icon: r.icon, date: r.date, pinned: !!r.pinned };

// Runs the query, creating and filling the table if this is the very first use
async function ready(db, run) {
  try { return await run(); } catch (e) {
    if (!/no such table/i.test(e.message)) throw e;
  }
  try {
    // Last first, so the highest id is the first in display order
    await db.batch([db.prepare(TABLE), ...[...seed].reverse().map(i => db.prepare(INSERT).bind(...row(i)))]);
  } catch (e) {
    if (!/already exists/i.test(e.message)) throw e; // another first visit got there before this one
  }
  return run();
}

export const list = db => ready(db, async () =>
  (await db.prepare('SELECT * FROM links ORDER BY pinned DESC, date DESC, id DESC').all()).results.map(item));

const byUrl = (db, url) => db.prepare('SELECT id FROM links WHERE url = ?').bind(url).first();

/** Adds the item, or updates the one that has the same address. */
export async function save(db, fields, today) {
  const old = await ready(db, () => byUrl(db, fields.url));
  if (old) return { created: false, item: await edit(db, old.id, fields) };
  const full = { type: 'link', description: '', icon: '', date: today, pinned: false, ...fields };
  try {
    return { created: true, item: item(await db.prepare(INSERT + ' RETURNING *').bind(...row(full)).first()) };
  } catch (e) {
    if (!/UNIQUE/i.test(e.message)) throw e; // the same address was added a moment ago
    return { created: false, item: await edit(db, (await byUrl(db, fields.url)).id, fields) };
  }
}

/** Returns the changed item, null if there is none, or 'taken' if the new address belongs to another item. */
export async function edit(db, id, fields) {
  try {
    return item(await ready(db, () => db.prepare(`UPDATE links SET ${KEEP} WHERE id = ? RETURNING *`).bind(...row(fields), id).first()));
  } catch (e) {
    if (/UNIQUE/i.test(e.message)) return 'taken';
    throw e;
  }
}

/** Returns the removed item, or null if there is none. */
export const remove = async (db, id) =>
  item(await ready(db, () => db.prepare('DELETE FROM links WHERE id = ? RETURNING *').bind(id).first()));
