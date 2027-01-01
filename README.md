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
  bio/                  styles, script, photo and icons for the link page
links.json              everything on the link page
functions/              makes /bio and /bio/<item> from links.json
src/links/              the link page itself: checks, order and HTML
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

https://saiakash.dev/bio is the page for social bios: prompts, tricks, quotes, articles and links. Every item also has its own address, such as https://saiakash.dev/bio/pilotfox. All of it comes from `links.json`. To add something, edit that file, run `npm run check` and push to `main`. [AGENTS.md](AGENTS.md) has the details, for people and for agents.

To see it locally:

```bash
npm run dev:links
```

When you change content in `index.html`, keep `llms.txt`, `llms-full.txt`, the JSON-LD block in `<head>` and the `lastmod` dates in `sitemap.xml` in sync.
