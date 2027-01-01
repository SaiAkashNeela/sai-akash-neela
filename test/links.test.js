import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { problems, usable } from '../src/links/items.js';
import { createHash } from 'node:crypto';
import { ASSETS, renderPage } from '../src/links/page.js';
import { respond } from '../src/links/respond.js';

const real = JSON.parse(fs.readFileSync(new URL('../links.json', import.meta.url), 'utf8'));
const TODAY = '2027-01-01';
const page = list => renderPage(usable(list), TODAY);
const article = { type: 'article', title: 'A post', url: 'https://x.com/a', date: '2026-12-01' };
const prompt = { type: 'prompt', title: 'Write better', text: 'Line one\nLine two', date: '2026-12-02' };
const trick = { type: 'trick', title: 'Faster tabs', text: 'Press this', url: 'https://x.com/t', date: '2026-12-03' };
const quote = { type: 'quote', text: 'Keep going', by: 'Someone', date: '2026-12-04' };
const link = { type: 'link', title: 'An app', url: 'https://app.com/' };
const order = list => usable(list).map(i => i.title || i.text);

test('links.json has no problems', () => assert.deepEqual(problems(real), []));

test('every type is accepted', () => assert.deepEqual(problems([article, prompt, trick, quote, link]), []));

test('newest first, wherever it sits in the file', () => {
  assert.deepEqual(order([article, quote, link, prompt, trick]), ['Keep going', 'Faster tabs', 'Write better', 'A post', 'An app']);
});

test('on the same day, the one added last comes first', () => {
  assert.deepEqual(order([article, { ...article, title: 'Later', url: 'https://x.com/b' }]), ['Later', 'A post']);
});

test('pinned comes first, and links without a date keep their file order', () => {
  assert.deepEqual(order([link, { ...link, title: 'Two', url: 'https://two.com' }, { ...link, title: 'Top', url: 'https://top.com', pinned: true }]), ['Top', 'An app', 'Two']);
});

test('each mistake is named, with the entry it is in', () => {
  const bad = [
    [null, /object/], [{}, /type/], [{ ...article, type: 'video' }, /type/],
    [{ ...article, title: undefined }, /title/], [{ ...article, title: ' ' }, /title/], [{ ...article, title: 'x'.repeat(121) }, /120/],
    [{ ...article, url: undefined }, /url/], [{ ...article, url: 'javascript:alert(1)' }, /url/], [{ ...article, url: 'nope' }, /url/],
    [{ ...prompt, url: 'data:text/html,x' }, /url/], [{ ...link, icon: 'javascript:1' }, /icon/], [{ ...link, icon: '//evil.com/a.png' }, /icon/],
    [{ ...prompt, text: undefined }, /text/], [{ ...quote, text: 5 }, /text/], [{ ...quote, text: 'x'.repeat(401) }, /400/],
    [{ ...article, date: undefined }, /date/], [{ ...article, date: '2026-02-30' }, /date/], [{ ...article, date: '1 Jan' }, /date/],
    [{ ...article, pinned: 'yes' }, /pinned/], [{ ...article, tittle: 'x' }, /tittle/]
  ];
  for (const [entry, why] of bad) {
    const p = problems([link, entry]);
    assert.ok(p.length, JSON.stringify(entry));
    assert.match(p.join('\n'), why);
    assert.match(p[0], /^Entry 2/);
    assert.equal(usable([link, entry]).length, 1);
  }
  assert.match(problems({})[0], /list/);
  assert.deepEqual(usable({}), []);
});

test('the same address or text twice is reported, and shown once', () => {
  assert.match(problems([article, { ...article, title: 'Again' }])[0], /Entry 2.*already/);
  assert.match(problems([quote, quote])[0], /already/);
  assert.equal(usable([article, { ...article, title: 'Again' }]).length, 1);
  assert.deepEqual(problems([trick, { ...prompt, url: trick.url }]), []);
});

test('one broken entry does not take the others down', () => {
  const html = page([article, { type: 'prompt' }, quote]);
  assert.match(html, /A post/);
  assert.match(html, /Keep going/);
});

test('tabs show only the types there are', () => {
  const tabs = html => [...html.matchAll(/data-filter="(\w*)"/g)].map(m => m[1]);
  assert.deepEqual(tabs(page([article, prompt, link])), ['', 'prompt', 'article', 'link']);
  assert.deepEqual(tabs(page([article])), []);
});

test('a prompt keeps its line breaks and can be copied', () => {
  const html = page([prompt]);
  assert.match(html, /Line one\nLine two/);
  assert.match(html, /data-copy/);
  assert.doesNotMatch(page([trick]), /data-copy/);
});

test('text is shown as text, never as markup', () => {
  const evil = '"><img src=x onerror=alert(1)>';
  const html = page([{ ...prompt, title: evil, text: evil }, { ...quote, text: evil + '1', by: evil }, { ...link, title: evil, description: evil, url: 'https://x.com/?"><b>' }, { ...article, title: evil }]);
  assert.ok(!html.includes('<img src=x'));
  assert.ok(!html.includes('?"><b>'));
});

test('an empty list still makes a page', () => assert.match(page([]), /Nothing here yet/));

const slugs = list => Object.fromEntries(usable(list).map(i => [i.title || i.text, i.slug]));

test('each item gets a readable address', () => {
  assert.deepEqual(slugs([{ ...prompt, title: "Don't panic: Café & AI (v2)!" }, quote]), { "Don't panic: Café & AI (v2)!": 'dont-panic-cafe-ai-v2', 'Keep going': 'keep-going' });
  const long = slugs([{ ...prompt, title: 'word '.repeat(20).trim() }]);
  assert.match(Object.values(long)[0], /^(word-)+word$/);
  assert.ok(Object.values(long)[0].length <= 60);
  assert.deepEqual(slugs([{ ...quote, text: 'నమస్తే' }]), { 'నమస్తే': 'quote-2026-12-04' });
});

test('adding something new never changes an older address', () => {
  const second = { ...trick, title: prompt.title, date: '2027-01-01' };
  const made = usable([prompt, second]);
  assert.equal(made.find(i => i.type === 'prompt').slug, 'write-better');
  assert.equal(made.find(i => i.type === 'trick').slug, 'write-better-2');
});

test('a chosen address is used, and checked', () => {
  assert.equal(usable([{ ...prompt, slug: 'mine' }])[0].slug, 'mine');
  for (const slug of ['Has Space', '../x', 'a--b', 'link-page', 'x'.repeat(61)]) assert.match(problems([{ ...prompt, slug }]).join(), /slug/);
  assert.match(problems([prompt, { ...trick, slug: 'write-better' }])[0], /Entry 2.*slug/);
});

test('a prompt has its own page, with the rest below', async () => {
  const r = respond([prompt, quote, article], 'write-better', TODAY), html = await r.text();
  assert.equal(r.status, 200);
  assert.match(html, /<title>Write better \| Sai Akash Neela<\/title>/);
  assert.match(html, /rel="canonical" href="https:\/\/saiakashneela.com\/bio\/write-better"/);
  assert.equal(html.split('Line one\nLine two').length, 2);
  assert.ok(html.indexOf('Line two') < html.indexOf('Keep going'));
});

test('an article or link address goes straight there', () => {
  const r = respond([article, link], 'an-app', TODAY);
  assert.equal(r.status, 302);
  assert.equal(r.headers.get('Location'), link.url);
});

test('/bio and /bio/link-page both show the list', async () => {
  for (const slug of [undefined, 'link-page']) {
    const r = respond([prompt], slug, TODAY);
    assert.equal(r.status, 200);
    assert.match(await r.text(), /canonical" href="https:\/\/saiakashneela.com\/bio"/);
  }
});

test('an unknown address says so and still shows the list', async () => {
  const r = respond([prompt], 'nope<b>', TODAY), html = await r.text();
  assert.equal(r.status, 404);
  assert.match(html, /Write better/);
  assert.match(html, /noindex/);
  assert.ok(!html.includes('nope<b>'));
});

test('an item page shows its words as text, never as markup', async () => {
  const evil = '</title><script>1</script>"><img src=x>';
  const html = await respond([{ ...prompt, title: evil, text: evil, slug: 'e' }], 'e', TODAY).text();
  assert.ok(!html.includes('<script>1') && !html.includes('<img src=x'));
});

test('addresses in the text can be tapped, and stay whole when copied', () => {
  const text = 'See https://x.com/a?b=1&c=2. Or (http://y.com/z), not javascript:alert(1)';
  const html = page([{ ...prompt, text }]);
  assert.match(html, /<a href="https:\/\/x\.com\/a\?b=1&amp;c=2" target="_blank" rel="noopener">https:\/\/x\.com\/a\?b=1&amp;c=2<\/a>\. Or \(<a href="http:\/\/y\.com\/z"/);
  assert.ok(!html.includes('href="javascript'));
  const evil = page([{ ...prompt, text: 'https://x.com/"onclick="alert(1) https://x.com/<img src=x>' }]);
  assert.ok(!evil.includes('"onclick=') && !evil.includes('<img src=x'));
});

test('an app gets store buttons, and only real store addresses are taken', () => {
  const app = { ...trick, ios: 'https://apps.apple.com/app/id1', android: 'https://play.google.com/store/apps/details?id=a' };
  assert.deepEqual(problems([app]), []);
  const html = page([app]);
  assert.match(html, /href="https:\/\/apps\.apple\.com\/app\/id1"[^]*App Store[^]*Google Play/);
  assert.doesNotMatch(page([trick]), /class="store"/);
  for (const bad of [{ ios: 'https://apple.com.evil.com/a' }, { android: 'http://play.google.com/a' }, { ios: app.android }]) assert.match(problems([{ ...trick, ...bad }]).join(), /must be the app's address/);
});

test('the preview picture shows on the page and when it is shared', async () => {
  const own = { ...trick, image: '/bio/previews/a.jpg', slug: 'a' };
  const html = await respond([own, prompt], 'a', TODAY).text();
  assert.match(html, /og:image" content="https:\/\/saiakashneela\.com\/bio\/previews\/a\.jpg"/);
  assert.match(html, /class="preview" src="\/bio\/previews\/a\.jpg"/);
  assert.match(page([own]), /og:image" content="https:\/\/saiakashneela\.com\/og-image\.png"/);
  assert.match(problems([{ ...trick, image: 'javascript:1' }])[0], /image/);
});

test('every picture named in links.json is in the site', () => {
  for (const i of real) for (const f of [i.icon, i.image]) if (f?.startsWith('/')) assert.ok(fs.existsSync(new URL('../public' + f, import.meta.url)), f);
});

test('a change to the styles or the script reaches people at once', () => {
  const h = createHash('sha1');
  for (const f of ['link-page.css', 'link-page.js']) h.update(fs.readFileSync(new URL('../public/bio/assets/' + f, import.meta.url)));
  const now = h.digest('hex').slice(0, 8);
  assert.equal(ASSETS, now, `put '${now}' in ASSETS in src/links/page.js`);
});
