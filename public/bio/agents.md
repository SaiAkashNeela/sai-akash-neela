# Adding links to Sai Akash's link page

The page is https://saiakashneela.com/bio/link-page. You change it with plain HTTP requests, and changes show at once.

- Base address: `https://saiakashneela.com/api/links`. Use this exact domain: saiakash.dev forwards to it, and the forwarding breaks these requests.
- Every change needs the header `Authorization: Bearer $LINKS_KEY`. Read the key from your environment or secret store. Never print it, or put it in a link, a file or a message.
- Send and receive JSON.

## Add a link or an article

```bash
curl -sS https://saiakashneela.com/api/links \
  -H "Authorization: Bearer $LINKS_KEY" \
  -H "Content-Type: application/json" \
  -d '{"url": "https://example.com/my-post", "title": "My new post", "type": "article"}'
```

| Field | Needed | What it is |
|---|---|---|
| `url` | yes | Full address, starting with https:// or http:// |
| `title` | yes | Up to 120 characters. Short is better |
| `type` | no | `link` (the default) for apps, sites and videos, or `article` for something to read |
| `description` | no | Up to 160 characters, shown next to links only. Aim for under 30: a phone shows one line and cuts the rest |
| `pinned` | no | `true` keeps it at the top |
| `date` | no | `YYYY-MM-DD`. Today if left out. For an article, use the day it was published |
| `icon` | no | https:// address of a square image. If left out, the linked site's own icon is used |

It answers `201` when added. If the same `url` is already there, that item is updated instead and it answers `200`. Fields you leave out stay as they are.

## See, edit and remove

```bash
curl -sS https://saiakashneela.com/api/links
```

```bash
curl -sS -X PATCH https://saiakashneela.com/api/links/23 \
  -H "Authorization: Bearer $LINKS_KEY" -H "Content-Type: application/json" \
  -d '{"title": "Better title", "pinned": true}'
```

```bash
curl -sS -X DELETE https://saiakashneela.com/api/links/23 -H "Authorization: Bearer $LINKS_KEY"
```

The number is the item's `id` from the list. Removing cannot be undone, so remove only what you were asked to.

## When something goes wrong

Every error is `{"error": "what is wrong"}`. `400`: fix the field it names. `401`: the key is missing or wrong, so ask for it and do not guess. `404`: no item has that id. `409`: another item already has that url. `503`: the site is not set up yet.
