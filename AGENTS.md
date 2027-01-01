# Notes for agents

## Adding to the link page

https://saiakash.dev/bio is the page in Sai Akash's Instagram bio. Everything on it comes from `links.json` in this folder. To add something:

1. Pull the latest `main`.
2. Add one entry to the end of the list in `links.json`. Change nothing else unless asked.
3. Run `npm run check`. Fix whatever it names. When all is well it prints the new item's own address.
4. Commit and push to `main`. The page updates by itself, usually within a minute or two. Then give back the item's address, so it can go in a post.

Use the words you were given. Do not make up quotes, or who said them.

### What to add

```json
{ "type": "prompt", "title": "Short name for the prompt", "text": "First line.\nSecond line.", "date": "2027-01-31" }
```
```json
{ "type": "trick", "title": "What it helps with", "text": "How to do it.", "url": "https://example.com", "date": "2027-01-31" }
```
```json
{ "type": "quote", "text": "The words, without quote marks", "by": "Who said it", "date": "2027-01-31" }
```
```json
{ "type": "article", "title": "Title of the article", "url": "https://example.com/post", "date": "2027-01-31" }
```
```json
{ "type": "link", "title": "Name", "url": "https://example.com", "description": "Under 30 characters fits a phone" }
```

- `date` is `YYYY-MM-DD`, today unless told otherwise. Newest shows first. Links can leave it out.
- Every item has its own address, `https://saiakash.dev/bio/<slug>`. A prompt, trick or quote opens there. An article or link goes straight to its `url`.
- The slug comes from the title, so changing a title changes the address and breaks links already posted. Before you change one, set `"slug"` to the old address. You can also set `"slug"` to choose a shorter one.
- `"pinned": true` keeps something at the top. Works for every type.
- `url` is optional for prompts and tricks, and `by` is optional for quotes.
- `icon` is optional for links: an https:// address of a square image. Without it, the site's own icon is used.
- An entry with a mistake is left off the page. If the file is not valid JSON, the site keeps its last good version.
