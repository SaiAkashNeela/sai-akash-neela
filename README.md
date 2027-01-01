# saiakashneela.com

Portfolio of **Sai Akash Neela**, Senior AI Engineer at Levocell. Served at https://saiakashneela.com and https://saiakash.dev.

The main page is fully static, with no framework and no build step. The link page is made on the server by Cloudflare Pages Functions:

```
public/
  index.html            the whole site (all content is in the HTML for SEO)
  styles.css            the only stylesheet (light + dark themes)
  app.js                the only script (theme, email menu, articles, GitHub heatmap)
  robots.txt, sitemap.xml, llms.txt, llms-full.txt
  manifest.webmanifest, favicon.*, icon-*.png, og-image.png
  resume/               Sai-Akash-Neela-Resume.pdf
  _headers              cache and security headers (Cloudflare)
  bio/                  styles, script, photo and icons for the link page, and agents.md
functions/              routes: /bio/link-page and /api/links
src/links/              the link page itself: storage, checks, HTML and starting items
test/                   tests for the link page (npm test)
workers/worker.js       separate Worker that serves GitHub contribution data
```

## Run locally

```bash
npm run dev
```

## Deploy

Cloudflare Pages publishes `main` by itself on every push, and gives every other branch a preview address. `npm run deploy` publishes only the static files as a Worker, without the link page.

## Link page

https://saiakashneela.com/bio/link-page is the page for social bios. An agent adds to it through `/api/links`: give it https://saiakashneela.com/bio/agents.md and the key.

To try it locally with a throwaway database and the key `local-test-key`:

```bash
npm run dev:links
```

One-time setup in the Cloudflare dashboard. Until it is done, the page shows the starting items and nothing can be added:

1. **Storage & databases > D1**: create a database called `sai-akash-links`. Leave it empty: the site fills it on first use.
2. **Workers & Pages > sai-akash-neela > Settings > Bindings > Add > D1 database**: variable name `LINKS_DB`, and pick that database.
3. **Settings > Variables and Secrets > Add**: type Secret, name `LINKS_KEY`, value from `openssl rand -hex 32`. Keep a copy for the agent.
4. Redeploy the latest production deployment.

Do 2 and 3 for the Production environment. Do not connect this database to Preview, or test branches would change the real page.

When you change content in `index.html`, keep `llms.txt`, `llms-full.txt`, the JSON-LD block in `<head>` and the `lastmod` dates in `sitemap.xml` in sync.
