# Link page design

**Why:** one link for the Instagram bio where people find the prompts, tricks, quotes and articles they saw in a post. An agent keeps it fresh.

**Look:** the approved "Compact list" sample (`design/link-page-samples/compact-list.html`): one slim row per item, tabs, search, light and dark.

## How it works

- Everything is in `links.json`. An agent adds an entry and pushes to `main`. Cloudflare Pages does the rest.
- A Pages Function makes `/bio/link-page` on the server from that file, so the page works before any script loads.
- Types: `prompt`, `trick`, `quote`, `article`, `link`. Posts come first under "Latest", newest first. Links come after.
- Prompts and tricks open when tapped. Prompts have a Copy button. Quotes show in full.
- Tabs appear only for types that are in use.
- An entry with a mistake is left out. A file that is not valid JSON fails the deploy, so the last good page stays up.

## Approaches considered

- **JSON file (picked by Sai Akash):** nothing to set up, full history, easy to undo. A change takes one deploy to show, and the agent needs push access.
- **D1 database with an API:** changes show at once and the agent needs only a key, but it needs setup and far more code. Built first, then replaced.

## Not included

Click counts, an admin screen, full article text.
