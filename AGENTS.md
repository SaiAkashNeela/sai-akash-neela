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
- Web addresses written inside `text` are tappable by themselves. Nothing extra to do.
- For an app, give its store addresses as `"ios"` and `"android"` on a prompt or trick, not in the text. They show as App Store and Google Play buttons at the top.
- `image` is for prompts, tricks and quotes: a 1200 x 630 picture in `public/bio/previews/<slug>.jpg`, under 200 KB, given as `"/bio/previews/<slug>.jpg"`. It shows on the page, and when the link is shared. Always add one. Without it, sharing shows the general picture.
- `icon` also works for prompts, tricks and articles. Put the app's own icon in `public/bio/icons/`, 96 x 96.
- `icon` is optional for links: an https:// address of a square image. Without it, the site's own icon is used.
- An entry with a mistake is left off the page. If the file is not valid JSON, the site keeps its last good version.

## Changing how the link page looks

Browsers keep `link-page.css` and `link-page.js` for hours. After any change to them, run `npm test`: it says which value to put in `ASSETS` in `src/links/page.js`, so everyone gets the new look at once. To replace a picture, give it a new file name. Check the live page, not only the local one.
