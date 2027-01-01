// Sample content shared by every design. Newest first, pinned on top.
const S = {
  links: [
    { t: 'ArivuLabs', d: 'AI voice agents that answer your calls in 70+ languages', h: 'arivulabs.ai', i: 'arivulabs', pin: 1 },
    { t: 'PilotFox', d: 'Web analytics that follow the revenue', h: 'pilotfox.app', i: 'pilotfox' },
    { t: 'BucketStack', d: 'Free S3 file manager for Mac, Windows and Linux', h: 'bucketstack.app', i: 'bucketstack' },
    { t: 'MacKitty', d: 'A tiny native Mac cleaner', h: 'mackitty.com', i: 'mackitty' },
    { t: 'OpenFlareStack', d: '300+ open-source apps for your own Cloudflare', h: 'openflarestack.com', i: 'openflarestack' },
    { t: 'Gita Sadhana', d: 'Bhagavad Gita study companion', h: 'gitasadhana.com', i: 'gitasadhana' }
  ],
  posts: [
    { t: 'Why I built analytics that follow the money', d: '2 Nov 2026', k: 'pilotfox' },
    { t: 'A native Mac cleaner I can actually trust', d: '21 Sep 2026', k: 'mackitty' },
    { t: 'Stop renting software, run it on your own Cloudflare', d: '14 Sep 2026', k: 'openflarestack' },
    { t: 'Giving every business a voice agent and an ad', d: '12 Aug 2026', k: 'arivulabs' }
  ],
  social: [
    ['GitHub', 'https://github.com/SaiAkashNeela', '<path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.4-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.6 2.4 1.1 3 .9.1-.7.3-1.1.6-1.4-2.2-.2-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.7 0 0 .8-.3 2.8 1a9.600 9.600 0 0 1 5 0c1.900-1.300 2.800-1 2.800-1 .5 1.400.2 2.400.1 2.700.6.7 1 1.600 1 2.700 0 3.900-2.300 4.700-4.600 5 .4.3.7.9.7 1.900V21c0 .3.2.6.7.5A10 10 0 0 0 12 2z"/>'],
    ['LinkedIn', 'https://www.linkedin.com/in/saiakashneela', '<path d="M4.500 9h3.300v11H4.500zM6.150 3.800a1.950 1.950 0 1 1 0 3.900 1.950 1.950 0 0 1 0-3.900zM10 9h3.200v1.500c.6-1 1.700-1.800 3.300-1.800 3.100 0 3.800 2 3.800 4.700V20H17v-5.800c0-1.400-.1-2.700-1.700-2.700s-2 1.300-2 2.600V20H10z"/>'],
    ['X', 'https://x.com/TheSaiAkash', '<path d="M17.700 3.500h3.100l-6.800 7.700 8 10.300h-6.200l-4.900-6.300-5.600 6.300H2.200l7.200-8.200L1.800 3.500h6.400l4.400 5.800zm-1.100 16.200h1.700L7.300 5.200H5.400z"/>'],
    ['Email', 'mailto:hello@saiakash.dev', '<path d="M3 5h18a1 1 0 0 1 1 1v.600l-10 6.200L2 6.600V6a1 1 0 0 1 1-1zm-1 4v9a1 1 0 0 0 1 1h18a1 1 0 0 0 1-1V9l-10 6.200z"/>']
  ]
};
const url = h => 'https://' + h, post = k => 'https://saiakashneela.com/#why-i-built-' + k;
const A = 'target="_blank" rel="noopener"';
const ico = p => `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">${p}</svg>`;
const arrow = '<svg class="ar" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>';
const put = (id, a, f) => { document.getElementById(id).innerHTML = a.map(f).join(''); };
const socials = id => put(id, S.social, ([n, u, p]) => `<a href="${u}" ${A} aria-label="${n}">${ico(p)}</a>`);

// Fuller list for the compact designs: every project and article, as the page would look once it fills up.
S.all = [...S.links,
  { t: 'DueSoon', d: 'Every subscription on one calendar', h: 'duesoon.app', i: 'duesoon' },
  { t: 'BotForm', d: 'Forms that feel like a chat', h: 'botform.app', i: 'botform' },
  { t: 'PDFamaze', d: '51 free PDF tools in your browser', h: 'pdfamaze.com', i: 'pdfamaze' },
  { t: 'CheckEmail', d: 'Open-source email validation', h: 'checkemail.dev', i: 'checkemail' },
  { t: 'StickyDraft', d: 'Instant sticky notes, no signup', h: 'stickydraft.com', i: 'stickydraft' },
  { t: 'TopTheBid', d: 'A leaderboard ranked by money', h: 'topthebid.com', i: 'topthebid' },
  { t: 'GrabAI', d: 'AI engineering company, UK', h: 'grabai.co.uk', i: 'grabai' },
  { t: 'PixelMercury', d: 'Digital engineering studio', h: 'pixelmercury.com', i: 'pixelmercury' },
  { t: 'GeeksDesigns', d: 'Web, apps and cloud', h: 'geeksdesigns.com', i: 'geeksdesigns' }
];
S.allPosts = [...S.posts.slice(0, 3),
  { t: 'A leaderboard where money is the only rule', d: '30 Aug 2026', k: 'topthebid' }, S.posts[3],
  { t: 'Building a calm place to read the Bhagavad Gita', d: '18 Jun 2026', k: 'gita-sadhana' },
  { t: 'Solving the S3 headache', d: '19 Feb 2026', k: 'bucketstack' }
];
// Lets long joined names such as OpenFlareStack break between words
const brk = t => t.replace(/([a-z])([A-Z])/g, '$1<wbr>$2');
const day = d => d.replace(/ \d{4}$/, '');
// Show the newest few, with a button for the rest
const more = (id, n) => { const b = document.getElementById(id), x = [...b.children].slice(n); if (!x.length) return;
  x.forEach(e => e.hidden = true);
  b.insertAdjacentHTML('afterend', `<button class="more" type="button">Show all ${n + x.length}</button>`);
  b.nextElementSibling.onclick = e => { x.forEach(i => i.hidden = false); e.target.remove(); x[0].querySelector('a')?.focus({ preventScroll: true }); }; };
