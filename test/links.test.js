import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { handleApi, handlePage } from '../src/links/handlers.js';
import { seed } from '../src/links/seed.js';

// The slice of Cloudflare's D1 interface that the code uses, on top of SQLite
function d1() {
  const db = new DatabaseSync(':memory:');
  const stmt = (sql, args = []) => ({
    bind: (...a) => stmt(sql, a),
    all: async () => ({ results: db.prepare(sql).all(...args) }),
    first: async () => db.prepare(sql).get(...args) ?? null,
    exec: () => db.prepare(sql).all(...args)
  });
  return {
    prepare: sql => stmt(sql),
    batch: async list => {
      db.exec('BEGIN');
      try { const r = list.map(s => ({ results: s.exec() })); db.exec('COMMIT'); return r; }
      catch (e) { db.exec('ROLLBACK'); throw e; }
    }
  };
}
const KEY = 'k'.repeat(40);
const setup = () => ({ LINKS_DB: d1(), LINKS_KEY: KEY });
async function call(env, method, path = '', body, key = KEY) {
  const r = await handleApi(new Request('https://x.test/api/links' + path, {
    method, headers: key ? { Authorization: 'Bearer ' + key } : {},
    body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body)
  }), env, path.slice(1) || undefined);
  const text = await r.text();
  return { status: r.status, body: text ? JSON.parse(text) : null };
}
const page = async env => (await handlePage(new Request('https://x.test/bio/link-page'), env)).text();
const item = { url: 'https://new.example/a', title: 'New thing', type: 'link' };

test('starts with the seeded items', async () => {
  const r = await call(setup(), 'GET', '', undefined, null);
  assert.equal(r.status, 200);
  assert.equal(r.body.items.length, seed.length);
  assert.equal(r.body.items[0].title, 'ArivuLabs');
});

test('adds an item, and it shows on the page above older ones but below pinned', async () => {
  const env = setup();
  const r = await call(env, 'POST', '', item);
  assert.equal(r.status, 201);
  assert.match(r.body.item.date, /^\d{4}-\d\d-\d\d$/);
  const html = await page(env);
  assert.ok(html.indexOf('ArivuLabs') < html.indexOf('New thing'));
  assert.ok(html.indexOf('New thing') < html.indexOf('PilotFox'));
});

test('the same address updates and keeps fields that were not sent', async () => {
  const env = setup();
  const a = await call(env, 'POST', '', { ...item, description: 'Hello', pinned: true, date: '2026-05-01' });
  const b = await call(env, 'POST', '', { url: item.url, title: 'Renamed' });
  assert.equal(b.status, 200);
  assert.deepEqual(b.body.item, { ...a.body.item, title: 'Renamed' });
  assert.equal((await call(env, 'GET')).body.items.length, seed.length + 1);
});

test('edits and removes', async () => {
  const env = setup();
  const { id } = (await call(env, 'POST', '', item)).body.item;
  const e = await call(env, 'PATCH', '/' + id, { type: 'article', pinned: true });
  assert.equal(e.body.item.type, 'article');
  assert.equal(e.body.item.pinned, true);
  assert.equal(e.body.item.title, 'New thing');
  assert.equal((await call(env, 'DELETE', '/' + id)).status, 200);
  assert.equal((await call(env, 'DELETE', '/' + id)).status, 404);
  assert.equal((await call(env, 'PATCH', '/abc', { title: 'x' })).status, 404);
});

test('editing an address onto one that exists is refused', async () => {
  const env = setup();
  const { id } = (await call(env, 'POST', '', item)).body.item;
  assert.equal((await call(env, 'PATCH', '/' + id, { url: 'https://pilotfox.app' })).status, 409);
});

test('a removed starting item stays removed, even when all are gone', async () => {
  const env = setup();
  for (const i of (await call(env, 'GET')).body.items) await call(env, 'DELETE', '/' + i.id);
  assert.deepEqual((await call(env, 'GET')).body.items, []);
  assert.match(await page(env), /Nothing here yet/);
});

test('changes need the right key', async () => {
  const env = setup();
  for (const k of [null, 'wrong', KEY + 'x']) {
    assert.equal((await call(env, 'POST', '', item, k)).status, 401);
    assert.equal((await call(env, 'PATCH', '/1', { title: 'x' }, k)).status, 401);
    assert.equal((await call(env, 'DELETE', '/1', undefined, k)).status, 401);
  }
  assert.equal((await call(env, 'GET')).body.items.length, seed.length);
});

test('an unset key never lets anyone in', async () => {
  for (const LINKS_KEY of [undefined, '']) {
    const env = { LINKS_DB: d1(), LINKS_KEY };
    for (const k of [null, 'undefined', ' ']) assert.equal((await call(env, 'POST', '', item, k)).status, 503);
  }
});

test('bad input gets a 400 that says what is wrong', async () => {
  const env = setup();
  const bad = [
    ['{nope', /JSON/], ['[]', /object/], [{}, /url/], [{ url: item.url }, /title/],
    [{ ...item, url: 'javascript:alert(1)' }, /http/], [{ ...item, url: 'data:text/html,x' }, /http/],
    [{ ...item, url: 'not a url' }, /url/], [{ ...item, url: 'https://user:pass@x.com' }, /url/],
    [{ ...item, title: '   ' }, /title/], [{ ...item, title: 'x'.repeat(121) }, /120/],
    [{ ...item, description: 'x'.repeat(161) }, /160/], [{ ...item, type: 'video' }, /link.*article/],
    [{ ...item, pinned: 'yes' }, /pinned/], [{ ...item, date: '2026-02-30' }, /date/],
    [{ ...item, icon: 'http://x.com/a.png' }, /https/], [{ ...item, tittle: 'x' }, /tittle/]
  ];
  for (const [body, why] of bad) {
    const r = await call(env, 'POST', '', body);
    assert.equal(r.status, 400, JSON.stringify(body));
    assert.match(r.body.error, why);
  }
  const { id } = (await call(env, 'POST', '', item)).body.item;
  assert.equal((await call(env, 'PATCH', '/' + id, {})).status, 400);
});

test('text from the agent is shown as text, never as markup', async () => {
  const env = setup();
  await call(env, 'POST', '', { url: 'https://x.com/?a="><script>1</script>', title: '<img src=x onerror=alert(1)>', description: '"quoted" & <b>' , icon: 'https://x.com/"onerror="alert(1)' });
  const html = await page(env);
  assert.ok(!html.includes('<img src=x'));
  assert.ok(!html.includes('<script>1'));
  assert.ok(!html.includes('"onerror="'));
  assert.ok(html.includes('&lt;img src=x onerror=alert(1)&gt;'));
});

test('with no database the page still shows the starting items and the API says so', async () => {
  const html = await page({});
  assert.match(html, /ArivuLabs/);
  assert.match(html, /Solving the S3 headache/i);
  assert.equal((await call({ LINKS_KEY: KEY }, 'POST', '', item)).status, 503);
});

test('a broken database does not break the page', async () => {
  const log = console.error; console.error = () => {};
  const env = { LINKS_KEY: KEY, LINKS_DB: { prepare() { throw new Error('down'); } } };
  assert.match(await page(env), /ArivuLabs/);
  const r = await call(env, 'GET');
  console.error = log;
  assert.equal(r.status, 500);
  assert.ok(!JSON.stringify(r.body).includes('down'));
});

test('two first visits at once seed only once', async () => {
  const env = setup();
  const [a, b] = await Promise.all([call(env, 'GET'), call(env, 'GET')]);
  assert.equal(a.body.items.length, seed.length);
  assert.equal(b.body.items.length, seed.length);
});

test('other methods are refused', async () => {
  assert.equal((await call(setup(), 'PUT', '', item)).status, 405);
  assert.equal((await call(setup(), 'GET', '/1')).status, 405);
});
