# Link page design

**Why:** one link for the Instagram and X bios that an agent keeps fresh, without anyone editing the site by hand.

**Look:** the approved "Compact list" sample (`design/link-page-samples/compact-list.html`): one slim row per item, tabs, search, light and dark. The first section is called "Links", not "Apps", because more than apps will be added.

## How it works

- The live site is Cloudflare Pages, deployed from `main` (not the Worker in `wrangler.jsonc`), so this uses Pages Functions.
- `GET /bio/link-page` is rendered on the server, so it works before any script loads.
- `/api/links` lists, adds, edits and removes items. Reading is public. Changing needs `Authorization: Bearer <LINKS_KEY>`.
- Items live in a D1 database bound as `LINKS_DB`. The table is created, and filled with the current 15 projects and 7 articles, the first time it is used.
- With no database bound, or if it fails, the page shows those starting items, and the API answers 503.

## Rules

- An item has `url`, `title`, `type` (`link` or `article`), and optional `description`, `pinned`, `date`, `icon`.
- Only http and https addresses. Everything is escaped when shown.
- The same address twice updates the item and leaves fields that were not sent alone.
- Order: pinned first, then newest date. Starting links have no date, so new ones land above them.
- An item added once and removed stays removed: the starting items are only ever added once.

## Approaches considered

- **D1 (picked):** changes show at once, and the database itself blocks duplicates.
- **KV:** simpler, but a change can take up to a minute to show, and two writes at once can lose one.
- **Agent commits to GitHub:** no storage, but every link waits for a deploy and the agent needs write access to the repo.

## Not included

Click counts, an admin screen, an approval step, full article text.
