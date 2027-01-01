import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { problems, usable } from '../src/links/items.js';
import { renderPage } from '../src/links/page.js';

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
