# Settings: bloody.json

`bloody schema` prints every setting with its type, what it does and what it is without you. Look there before you guess a name: an unknown
one stops the build. `bloody check --json` says the line and what would be right.

```json title="bloody.json"
{
  "$schema": "https://bloodydocs.com/bloody.schema.json",
  "title": "Tidy",
  "description": "Sorts the files in a folder.",
  "origin": "https://tidy.example.com",
  "github": "https://github.com/you/tidy",
  "editUrl": "https://github.com/you/tidy/edit/main/docs/content/docs",
  "links": [
    { "text": "Docs", "url": "/docs", "icon": "book" },
    { "text": "Download", "url": "https://example.com/tidy", "button": true }
  ],
  "vars": { "version": "2.1.0" },
  "theme": {
    "palette": "teal",
    "layout": "notebook",
    "radius": "round"
  }
}
```

- `title` and `description` name the site in search results and in `llms.txt`.
- `origin` is where the site will be, without a path. `root` is the path before it, such as `/tidy` on GitHub Pages.
- `baseUrl` is where the docs start, `/docs` without you. `""` puts them at the top of the site, without a home page of their own.
- `footer` is text at the foot of every page. `footerHtml` is HTML in its place, for a line with a link in it.
- `logo`, `style`, `head`, `banner` and `footerHtml` take what they need directly, or the name of a file beside `bloody.json`.

## Colors and layout

In `theme`:

- `palette`: `blood`, `ink`, `blue`, `teal`, `green`, `amber`, `violet` or `pink`. `accent` takes a color of your own in place of one.
- `layout`: `window`, `notebook`, `floating` or `dock`.

For a single color or size, set its token in `style`, beside `theme` in the file: `":root { --bd-width: 90rem }"`. All of them are on
https://bloodydocs.com/docs/ui/theme/tokens.md. Classes start with `bd-`, and the page of each component lists its own. Change them only
when a token does not do it.

## Languages

```json title="bloody.json"
{
  "title": "Tidy",
  "locales": [
    { "code": "en", "name": "English" },
    { "code": "de", "name": "Deutsch" }
  ]
}
```

The first is the main one, with its pages in `content/docs`. `index.de.md` beside `index.md` is its translation. A page without one is shown in the
main language. `meta.de.json` beside `meta.json` names a folder in German. It stands in for the whole of the first one, so repeat its `pages`
and the rest. https://bloodydocs.com/docs/writing/languages.md

## Search engines and link previews

Titles, descriptions, canonical addresses, a sitemap, `robots.txt`, structured data and a picture for each page are there once `origin` is
set. These change them:

```json title="bloody.json"
{
  "title": "Tidy",
  "origin": "https://tidy.example.com",
  "titleTemplate": "%s | Tidy docs",
  "redirects": [
    { "from": "/blog/*", "to": "/docs/*" },
    { "from": "/chat", "to": "https://chat.example.com", "permanent": false }
  ],
  "crawlers": { "training": false }
}
```

- `redirects`: old addresses. One that a page had before belongs at the top of that page.
- `crawlers`: `"training": false` keeps crawlers for AI training out and lets search in. `"index": false` keeps the whole site out of search,
  and `bloody build --noindex` does so for one build.
- `cards`: how the pictures of link previews look. `image` is the one of the home page.
- `structuredData`: JSON-LD for the home page. Say only what it shows, and never make up ratings.
- `bloody check` has notes on titles and descriptions that are repeated or too long. https://bloodydocs.com/docs/seo.md

## Publish

`bloody build` writes `out`, which any host for static files can serve. Do not publish without being asked to.

- Every host, with what to write for each: https://bloodydocs.com/docs/deploy.md
- For agents, `bloody hosting vercel`, `cloudflare` or `netlify` prints rules with which that host sends Markdown to who asks for it. With `--mcp` it prints a function that is an MCP server and a search there; set `"serve": { "online": true }` too, and only where that function or `bloody serve` runs.
- `skills` names a folder of skills to publish with the site. https://bloodydocs.com/docs/language-models.md
