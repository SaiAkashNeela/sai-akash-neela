const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = s => String(s).replace(/[&<>"']/g, c => ESC[c]);
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// "2 Nov" this year, "Nov 2026" for other years
function shortDate(date, today) {
  const [y, m, d] = date.split('-');
  return y === today.slice(0, 4) ? `${Number(d)} ${MONTHS[m - 1]}` : `${MONTHS[m - 1]} ${y}`;
}
const icon = i => i.icon || `https://www.google.com/s2/favicons?domain=${encodeURIComponent(new URL(i.url).hostname)}&sz=128`;
const open = i => `<li><a href="${esc(i.url)}" target="_blank" rel="noopener">`;
const linkRow = i => `${open(i)}<img src="${esc(icon(i))}" alt="" width="30" height="30" loading="lazy" decoding="async"><b>${esc(i.title)}</b>${i.description ? `<span>${esc(i.description)}</span>` : ''}</a></li>`;
const articleRow = (i, today) => `${open(i)}<b>${esc(i.title)}</b>${i.date ? `<time datetime="${esc(i.date)}">${shortDate(i.date, today)}</time>` : ''}</a></li>`;

const SOCIAL = [
  ['GitHub', 'https://github.com/SaiAkashNeela', 'M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.4-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.6 2.4 1.1 3 .9.1-.7.3-1.1.6-1.4-2.2-.2-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.7 0 0 .8-.3 2.8 1a9.6 9.6 0 0 1 5 0c1.9-1.3 2.8-1 2.8-1 .5 1.4.2 2.4.1 2.7.6.7 1 1.6 1 2.7 0 3.9-2.3 4.7-4.6 5 .4.3.7.9.7 1.9V21c0 .3.2.6.7.5A10 10 0 0 0 12 2z'],
  ['LinkedIn', 'https://www.linkedin.com/in/saiakashneela', 'M4.5 9h3.3v11H4.5zM6.15 3.8a1.95 1.95 0 1 1 0 3.9 1.95 1.95 0 0 1 0-3.9zM10 9h3.2v1.5c.6-1 1.7-1.8 3.3-1.8 3.1 0 3.8 2 3.8 4.7V20H17v-5.8c0-1.4-.1-2.7-1.7-2.7s-2 1.3-2 2.6V20H10z'],
  ['X', 'https://x.com/TheSaiAkash', 'M17.7 3.5h3.1l-6.8 7.7 8 10.3h-6.2l-4.9-6.3-5.6 6.3H2.2l7.2-8.2L1.8 3.5h6.4l4.4 5.8zm-1.1 16.2h1.7L7.3 5.2H5.4z'],
  ['Email', 'mailto:hello@saiakash.dev', 'M3 5h18a1 1 0 0 1 1 1v.6l-10 6.2L2 6.6V6a1 1 0 0 1 1-1zm-1 4v9a1 1 0 0 0 1 1h18a1 1 0 0 0 1-1V9l-10 6.2z']
];
const TITLE = 'Sai Akash Neela | Links and articles';
const ABOUT = 'Apps, projects and articles by Sai Akash Neela, Senior AI Engineer at Levocell.';
const PAGE = 'https://saiakashneela.com/bio/link-page';

/** The whole page. `items` are in display order; `today` is YYYY-MM-DD. */
export function renderPage(items, today) {
  const links = items.filter(i => i.type === 'link'), articles = items.filter(i => i.type === 'article');
  const section = (id, name, list, rowOf) => list.length ? `
      <section id="${id}" aria-labelledby="${id}-title">
        <h2 id="${id}-title">${name}</h2>
        <ul>
${list.map(i => rowOf(i, today)).join('\n')}
        </ul>
      </section>` : '';
  const tabs = links.length && articles.length
    ? [['', 'All'], ['links', 'Links'], ['articles', 'Articles']].map(([f, t]) => `<button type="button" data-filter="${f}" aria-pressed="${!f}">${t}</button>`).join('') : '';
  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="utf-8">
  <script defer src="https://pilotfox.app/api/s.js" data-site="cp417uiberrb2n2w"></script>
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <script>(function(){try{var t=localStorage.getItem('portfolio_theme_v1');var d=t?t==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;document.documentElement.classList.toggle('dark',d);}catch(e){}})();</script>
  <title>${TITLE}</title>
  <meta name="description" content="${ABOUT}">
  <meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
  <meta name="theme-color" content="#09090b" media="(prefers-color-scheme: dark)">
  <link rel="canonical" href="${PAGE}">
  <meta property="og:type" content="profile">
  <meta property="og:url" content="${PAGE}">
  <meta property="og:title" content="${TITLE}">
  <meta property="og:description" content="${ABOUT}">
  <meta property="og:image" content="https://saiakashneela.com/og-image.png">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:creator" content="@TheSaiAkash">
  <link rel="icon" href="/favicon.ico" sizes="32x32">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&amp;display=swap">
  <link rel="stylesheet" href="/bio/link-page.css">
  <script src="/bio/link-page.js" defer></script>
  <noscript><style>.bar{display:none}</style></noscript>
</head>
<body>
  <main>
    <header>
      <img class="me" src="/bio/me.jpg" alt="" width="52" height="52" fetchpriority="high">
      <div><h1><a href="https://saiakashneela.com/">Sai Akash Neela</a></h1><p>Senior AI Engineer at Levocell</p></div>
      <nav class="social" aria-label="Profiles">${SOCIAL.map(([n, u, p]) => `<a href="${u}"${u.startsWith('http') ? ' target="_blank" rel="noopener me"' : ''} aria-label="${n}"><svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="${p}"/></svg></a>`).join('')}</nav>
    </header>${items.length ? `
    <div class="bar" role="search">${tabs}<input id="q" type="search" placeholder="Search" aria-label="Search links and articles" autocomplete="off"></div>
    <div class="cols${tabs ? '' : ' one'}">${section('links', 'Links', links, linkRow)}${section('articles', 'Articles', articles, articleRow)}
    </div>
    <p id="none" role="status" hidden>Nothing matches that.</p>` : `
    <p>Nothing here yet.</p>`}
  </main>
</body>
</html>
`;
}
