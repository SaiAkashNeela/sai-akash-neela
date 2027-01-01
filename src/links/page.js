// Browsers keep the style and script files for hours. A new number here makes everyone load the new ones.
// npm test fails until it is right, and says what to put.
export const ASSETS = '61ff4faa';
const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = s => String(s).replace(/[&<>"']/g, c => ESC[c]);
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// "2 Nov" this year, "Nov 2026" for other years
function shortDate(date, today) {
  const [y, m, d] = date.split('-');
  return y === today.slice(0, 4) ? `${Number(d)} ${MONTHS[m - 1]}` : `${MONTHS[m - 1]} ${y}`;
}
const icon = i => i.icon || // the site's own icon
  `https://www.google.com/s2/favicons?domain=${encodeURIComponent(new URL(i.url).hostname)}&sz=128`;
const svg = d => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const TYPES = {
  prompt: { tab: 'Prompts', mark: '<path d="m5 8 4 4-4 4M12 17h7"/>' },
  trick: { tab: 'Tricks', mark: '<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>' },
  article: { tab: 'Articles', mark: '<path d="M5 6h14M5 11h14M5 16h9"/>' },
  quote: { tab: 'Quotes', mark: '<path d="M10 7H6v5h4zv4c0 2-1 3-3 3M19 7h-4v5h4zv4c0 2-1 3-3 3"/>' },
  link: { tab: 'Links' }
};
const CHEVRON = '<svg class="chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m7 10 5 5 5-5"/></svg>';
const mark = i => i.icon ? `<img class="mark" src="${esc(i.icon)}" alt="" width="30" height="30" decoding="async">` : `<span class="mark">${svg(TYPES[i.type].mark)}</span>`;
const out = url => `href="${esc(url)}" target="_blank" rel="noopener"`;
// Words as they are, with every web address in them made tappable. A full stop or bracket after an address is not part of it.
const words = text => text.split(/(https?:\/\/[^\s<>"']*[^\s<>"'.,:;!?)\]])/).map((s, n) => n % 2 ? `<a ${out(s)}>${esc(s)}</a>` : esc(s)).join('');
const href = i => out(i.url);

const ROWS = {
  link: i => `<a ${href(i)}><img src="${esc(icon(i))}" alt="" width="30" height="30" loading="lazy" decoding="async"><b>${esc(i.title)}</b>${i.description ? `<span class="about">${esc(i.description)}</span>` : ''}</a>`,
  article: (i, today) => `<a ${href(i)}>${mark(i)}<b>${esc(i.title)}</b><time datetime="${i.date}">${shortDate(i.date, today)}</time></a>`,
  quote: i => `<figure>${i.image ? '' : mark(i)}<div>${i.image ? `<img class="preview" src="${esc(i.image)}" alt="" width="1200" height="630" decoding="async">` : ''}<blockquote>${words(i.text)}</blockquote>${i.by ? `<figcaption>${esc(i.by)}</figcaption>` : ''}</div></figure>`,
  prompt: i => fold(i),
  trick: i => fold(i)
};
const COPY = '<button type="button" data-copy hidden>Copy prompt</button>';
const LOGOS = {
  ios: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"/></svg>',
  android: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="#FBBC04" d="M22.018 13.298l-3.919 2.218-3.515-3.493 3.543-3.521 3.891 2.202a1.49 1.49 0 0 1 0 2.594z"/><path fill="#4285F4" d="M1.337.924a1.486 1.486 0 0 0-.112.568v21.017c0 .217.045.419.124.6l11.155-11.087L1.337.924z"/><path fill="#34A853" d="m12.207 10.065l3.258-3.238L3.45.195a1.466 1.466 0 0 0-.946-.179l11.04 10.973z"/><path fill="#EA4335" d="m0 2.067l-11 10.933c.298.036.612-.016.906-.183l13.324-7.54-3.23-3.21z"/></svg>',
  github: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>'
};
const store = (i, k, small, name) => i[k] ? `<a class="store" ${out(i[k])}>${LOGOS[k]}<span><small>${small}</small> ${name}</span></a>` : '';
const stores = i => i.ios || i.android ? `<div class="acts">${store(i, 'ios', 'Download on the', 'App Store')}${store(i, 'android', 'Get it on', 'Google Play')}</div>` : '';
// The button for an item's address says where it goes
function visit(i) {
  const host = new URL(i.url).hostname.replace(/^www\./, ''), git = host === 'github.com';
  const logo = git ? LOGOS.github : `<img src="https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&amp;sz=64" alt="" width="20" height="20" loading="lazy" decoding="async">`;
  return `<a ${href(i)}>${logo}${git ? 'View on GitHub' : `Open ${esc(host)}`}</a>`;
}
const body = (i, open) => `<div class="body">${i.image ? `<img class="preview" src="${esc(i.image)}" alt="" width="1200" height="630"${open ? '' : ' loading="lazy"'} decoding="async">` : ''}${stores(i)}<p>${words(i.text)}</p>${i.type === 'prompt' || i.url ? `<div class="acts">${i.type === 'prompt' ? COPY : ''}${i.url ? visit(i) : ''}</div>` : ''}</div>`;
const thumb = i => i.image ? `<img class="thumb" src="${esc(i.image)}" alt="" width="1200" height="630" decoding="async">` : mark(i);
const fold = i => `<details><summary>${thumb(i)}<b>${esc(i.title)}</b>${CHEVRON}</summary>${body(i)}</details>`;
// The item whose own page this is, open at the top
const feature = i => `
    <article class="feature">${i.type === 'quote' ? ROWS.quote(i) : `<h2>${mark(i)}${esc(i.title)}</h2>${body(i, true)}`}</article>`;

const SOCIAL = [
  ['GitHub', 'https://github.com/SaiAkashNeela', 'M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.4-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.6 2.4 1.1 3 .9.1-.7.3-1.1.6-1.4-2.2-.2-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.7 0 0 .8-.3 2.8 1a9.6 9.6 0 0 1 5 0c1.9-1.3 2.8-1 2.8-1 .5 1.4.2 2.4.1 2.7.6.7 1 1.6 1 2.7 0 3.9-2.3 4.7-4.6 5 .4.3.7.9.7 1.9V21c0 .3.2.6.7.5A10 10 0 0 0 12 2z'],
  ['LinkedIn', 'https://www.linkedin.com/in/saiakashneela', 'M4.5 9h3.3v11H4.5zM6.15 3.8a1.95 1.95 0 1 1 0 3.9 1.95 1.95 0 0 1 0-3.9zM10 9h3.2v1.5c.6-1 1.7-1.8 3.3-1.8 3.1 0 3.8 2 3.8 4.7V20H17v-5.8c0-1.4-.1-2.7-1.7-2.7s-2 1.3-2 2.6V20H10z'],
  ['X', 'https://x.com/TheSaiAkash', 'M17.7 3.5h3.1l-6.8 7.7 8 10.3h-6.2l-4.9-6.3-5.6 6.3H2.2l7.2-8.2L1.8 3.5h6.4l4.4 5.8zm-1.1 16.2h1.7L7.3 5.2H5.4z'],
  ['Email', 'mailto:hello@saiakash.dev', 'M3 5h18a1 1 0 0 1 1 1v.6l-10 6.2L2 6.6V6a1 1 0 0 1 1-1zm-1 4v9a1 1 0 0 0 1 1h18a1 1 0 0 0 1-1V9l-10 6.2z']
];
const TITLE = 'Sai Akash Neela | Prompts, tricks and articles';
const ABOUT = 'Prompts, tricks, quotes, articles and apps from Sai Akash Neela, AI engineer.';
const PAGE = 'https://saiakashneela.com/bio';
const short = (s, n) => s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s;

/** The whole page. `all` is in display order; `today` is YYYY-MM-DD. `one` is the item whose own page it is, and `missing` means there is none at this address. */
export function renderPage(all, today, { one, missing } = {}) {
  const items = all.filter(i => i !== one);
  const title = one ? `${esc(short(one.title || one.text, 70))} | Sai Akash Neela` : TITLE;
  const about = one ? esc(short(one.text.replace(/\s+/g, ' '), 155)) : ABOUT;
  const address = one ? `${PAGE}/${one.slug}` : PAGE;
  const image = one?.image ? new URL(one.image, PAGE).href : 'https://saiakashneela.com/og-image.png';
  const posts = items.filter(i => i.type !== 'link'), links = items.filter(i => i.type === 'link');
  const section = (id, name, list) => list.length ? `
      <section id="${id}" aria-labelledby="${id}-title">
        <h2 id="${id}-title">${name}</h2>
        <ul>
${list.map(i => `<li data-type="${i.type}">${ROWS[i.type](i, today)}</li>`).join('\n')}
        </ul>
      </section>` : '';
  const used = Object.keys(TYPES).filter(t => items.some(i => i.type === t));
  const tab = (t, name) => `<button type="button" data-filter="${t}" aria-pressed="${!t}">${name}</button>`;
  const tabs = used.length > 1 ? `
    <div class="tabs" role="group" aria-label="Show">${tab('', 'All')}${used.map(t => tab(t, TYPES[t].tab)).join('')}</div>` : '';
  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="utf-8">
  <script defer src="https://pilotfox.app/api/s.js" data-site="cp417uiberrb2n2w"></script>
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <script>(function(){try{var t=localStorage.getItem('portfolio_theme_v1');var d=t?t==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;document.documentElement.classList.toggle('dark',d);}catch(e){}})();</script>
  <title>${title}</title>
  <meta name="description" content="${about}">
  <meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
  <meta name="theme-color" content="#09090b" media="(prefers-color-scheme: dark)">
${missing ? '  <meta name="robots" content="noindex">\n' : ''}  <link rel="canonical" href="${address}">
  <meta property="og:type" content="profile">
  <meta property="og:url" content="${address}">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${about}">
  <meta property="og:image" content="${esc(image)}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${title}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="${esc(image)}">
  <meta name="twitter:creator" content="@TheSaiAkash">
  <link rel="icon" href="/favicon.ico" sizes="32x32">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&amp;display=swap">
  <link rel="stylesheet" href="/bio/assets/link-page.css?v=${ASSETS}">
  <script src="/bio/assets/link-page.js?v=${ASSETS}" defer></script>
  <noscript><style>.tabs,#q{display:none}</style></noscript>
</head>
<body>
  <main>
    <header>
      <img class="me" src="/bio/assets/me.jpg" alt="" width="52" height="52" fetchpriority="high">
      <div><h1><a href="${one || missing ? '/bio' : 'https://saiakashneela.com/'}">Sai Akash Neela</a></h1><p>AI engineer</p></div>
      <nav class="social" aria-label="Profiles">${SOCIAL.map(([n, u, p]) => `<a href="${u}"${u.startsWith('http') ? ' target="_blank" rel="noopener me"' : ''} aria-label="${n}"><svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="${p}"/></svg></a>`).join('')}</nav>
      ${items.length ? '<input id="q" type="search" placeholder="Search" aria-label="Search this page" autocomplete="off">' : ''}
    </header>${missing ? '\n    <p class="note">That link isn\'t here any more. Here\'s everything else.</p>' : ''}${one ? feature(one) : ''}${items.length ? `${tabs}
    <div class="cols${posts.length && links.length ? '' : ' one'}">${section('posts', one ? 'More' : 'Latest', posts)}${section('links', 'Links', links)}
    </div>
    <p id="none" role="status" hidden>Nothing matches that.</p>` : `
${one ? '' : '    <p>Nothing here yet.</p>'}`}
  </main>
</body>
</html>
`;
}
