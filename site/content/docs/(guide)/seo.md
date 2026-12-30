---
title: SEO and link previews
searchTitle: SEO, redirects and social images for docs - Bloody
description: What each page tells search engines and chats by itself, what you can set, and how to look at the result.
icon: search
keywords: [seo, og image, open graph, social card, sitemap, robots.txt, canonical, redirect, noindex, structured data, json-ld, breadcrumbs, lastmod]
---

Set the address where the site will be. Everything on this page that needs whole addresses is left out without it:

```json title="bloody.json"
{
  "title": "Tidy",
  "description": "Sorts the files in a folder.",
  "origin": "https://tidy.example.com"
}
```

A site in Blood sets the same as fields of [`Site`](./reference/site.md): `titleTemplate` is `title_template` there.

## What a page has [#by-itself]

| In the page | By itself | To say something else |
|---|---|---|
| Title | `Install - Tidy`. The home page is `Tidy` | `searchTitle` at the top of the page, `titleTemplate` for the site |
| Description | The page's `description`, or else the start of its first paragraph | `summary` at the top of the page |
| Canonical address | Its own, always written the same way | `canonical` at the top of the page |
| Languages | An `hreflang` for each translation | [`locales`](./writing/languages.md) |
| Link preview | Title, description, language, dates and [a picture](#pictures) | `image` and `imageAlt` |
| Structured data | What the page is, and [the folders it is in](#structured-data) | `structuredData` |

Beside the pages, a build writes [`sitemap.xml`](#sitemap) and [`robots.txt`](#crawlers), and rules for [addresses that lead elsewhere](#redirects).

```md title="content/docs/install.md"
---
title: Install
searchTitle: How to install Tidy on Linux and macOS
summary: Download Tidy as one file or build it yourself, and run it for the first time.
---
```

Readers of the site still see "Install". A `searchTitle` stands as it is, without the site's name after it.

`"titleTemplate": "%s | Tidy docs"` changes how the titles of all other pages read. `%s` is the page's own.

### One address for a page [#canonical]

A page can be reached in more ways than one: with a slash at the end, with `/index.html`, and as Markdown with `.md`. The canonical address names
the one that counts. `bloody serve` and most hosts lead the others there.

GitHub Pages and Cloudflare Pages serve pages with a slash at the end. Say so with `"trailingSlash": true`, so that the canonical address and the sitemap
name no address that leads on to another.

For a page that is a copy of another, on this site or elsewhere, name the original:

```md
---
title: Rules
canonical: https://example.com/handbook/rules
---
```

It is then left out of the sitemap.

## Pictures in link previews [#pictures]

Chats and social networks show a picture beside a link. A build draws one for each page, with the page's title, the folder it is in,
and the logo, the name, the colors and the typeface of the site. This is the one for this page:

![A dark picture with the name Bloody at the top and the title of this page at the bottom](/assets/cards/docs/seo.png)

`cards` changes how they look:

```json title="bloody.json"
{
  "cards": { "ground": "#101418", "ink": "#ffffff", "art": "card.svg" }
}
```

`art` is a drawing that lies under the words. [All of its settings](./reference/settings.md#cards) are in the reference, and `"on": false` draws none.

- A page with an `image` at its top has that. It can be a file beside the page.
- The home page has the `image` of the site, a file of 1200 by 630 pixels in `public`.
- A title in letters that the typeface does not have is not drawn. That page has the `image` of the site, too. The same goes for Arabic, Hebrew and
  the scripts of India, whose letters change their shape beside each other. Name a typeface that has Chinese or Japanese letters in `font` to have those drawn.

A picture that has not changed is not drawn again. `dev` draws one when somebody asks for it.

In a site in Blood, `Cards.draw` is a function that makes the pictures itself:

```blood deps=bloody
/// A picture without the name of the folder.
fn drawn(card: bloody.CardText) -> Vec<u8> {
    let font = bloody.card.letters() ?? return []
    let sheet = bloody.card.Sheet.new(font, bloody.card.Look { name: card.site.clone() }) ?? return []
    sheet.picture(card.title, "")
}

fn site() -> bloody.Site {
    bloody.Site {
        title: "Tidy",
        theme: bloody.ui.theme(),
        origin: "https://tidy.example.com",
        cards: bloody.Cards { draw: .Some(drawn) },
    }
}
```

It answers the bytes of a PNG. With none, the page has the `image` of the site.

## Redirects

A page that was renamed or moved names its old addresses:

```md title="content/docs/guides/sorting.md"
---
title: Sorting
redirectFrom: [/docs/sort, /blog/how-to-sort]
---
```

Those that belong to no page, and whole folders, go into `redirects`:

```json title="bloody.json"
{
  "redirects": [
    { "from": "/blog/*", "to": "/docs/*" },
    { "from": "/chat", "to": "https://chat.example.com", "permanent": false }
  ]
}
```

A `*` in `to` stands for what comes after `/blog/`. A redirect is for good and answers `308`, or `307` with `"permanent": false`.

The address of a folder without a page of its own, such as `/docs/guides`, leads to the first page in it, as a redirect that is not for good.

Who answers with these depends on where the site is:

| Where | What it does |
|---|---|
| `bloody serve`, `dev` and `preview` | Answer with the status by themselves |
| Vercel, Cloudflare Pages | The [rules for the host](./deploy.md#hosting-rules) hold them. Write those again when an address changes |
| Cloudflare Pages without rules | Reads them from the file `_redirects`, which a build writes, with `301` and `302` |
| GitHub Pages and others that have only files | Get a page at the old address that sends the reader on and names the new one as canonical. With a `*`, that is a page for each address that leads to an address of the site |
| GitLab Pages, Netlify without rules | Have both, and a file comes first: that page where there is one, and `_redirects` for the rest |

`check` stops the build at a redirect that goes round in circles, leads to another redirect or to nothing, or takes the address of a page that is there.

## Sitemap

`sitemap.xml` lists every page with its translations and the day it last changed. Pages that search engines should leave out, copies and
redirects are not in it. A site with more than 50,000 pages gets several files, and `sitemap.xml` names them.

### The days pages changed [#dates]

They come from Git, or from `updated` at the top of a page. A build in a container, or on a server that fetches only the newest commit, has no
history to ask. Keep the days in a file for it, and commit that:

```console
$ bloody dates
bloody: wrote the days of 12 pages to bloody.dates; commit it with them
```

A day in it counts only for the text that the page had. When a page changes afterwards, it has no day until you write the file again, and
`check` says so. No day is better than a wrong one, since search engines ignore the days of a site when
they find them wrong.

## Crawlers and robots.txt [#crawlers]

Everybody may read a site unless you say otherwise, in [`crawlers`](./reference/settings.md#crawlers).

### Leave AI training out [#training]

```json title="bloody.json"
{ "crawlers": { "training": false } }
```

`robots.txt` then turns away the crawlers that gather text for training. Those that search, and those that fetch a page because a person asked,
[have other names](./language-models.md#crawlers) and may still come.

### Rules for one crawler [#crawler-rules]

```json title="bloody.json"
{
  "crawlers": {
    "rules": [{ "name": "ExampleBot", "disallow": "/docs/internal/" }]
  }
}
```

The name `*` stands for all that have no rule of their own, and `lines` are added to `robots.txt` as they are. A `robots.txt` in `public` takes
the place of all this.

### Keep pages out of search [#noindex]

`robots.txt` keeps crawlers from reading a page, but not from listing its address. To keep a page out of the results, ask with `index: false` at its
top. `robots` holds the finer rules:

```md
---
title: Prices
robots: noarchive, max-snippet:120
---
```

It takes `noindex`, `nofollow`, `noarchive`, `nosnippet`, `notranslate`, `noimageindex`, `max-snippet`, `max-image-preview`, `max-video-preview`
and `unavailable_after`. The same line in a [`meta.json`](./writing/navigation.md) counts for the pages of a folder, and `crawlers.robots` for the site.
The nearest one counts. `robots: all` frees a page of the rules around it.

A page's Markdown says the same in a header, `X-Robots-Tag`, where the host sends one.

For a preview or a staging site, build with `bloody build --noindex`. Every page then asks to be left out, and there is no sitemap.

## Structured data

Search engines read what a page is from [JSON-LD](https://developers.google.com/search/docs/appearance/structured-data/intro-structured-data) in it:

- the home page is a `WebSite`, with its publisher as an `Organization` when [`publisher`](./reference/settings.md#publisher) is set
- a page of the docs is a `TechArticle`, with its title, its language and its days
- a page in a folder has a `BreadcrumbList`, the same way that readers see above the title

`structuredData` adds your own, for the site in `bloody.json` and for a page at its top:

```json title="bloody.json"
{
  "structuredData": {
    "@type": "SoftwareApplication",
    "name": "Tidy",
    "applicationCategory": "UtilitiesApplication",
    "operatingSystem": "Linux, macOS"
  }
}
```

State only what the page shows. Ratings and reviews that nobody can read there break the rules of search engines.

## Look at the result [#check]

```console
$ bloody check
bloody: note: content/docs/install.md: has the same title as `guides/install.md`, `Install`: write a `searchTitle` that tells them apart
bloody: 12 pages, and nothing wrong with them, in 9 ms; one thing could be better
```

`check` finds what is wrong, and also what could be better: titles and descriptions that are missing, repeated or cut off in the results, pages that nothing
links to, pictures without words, and a second `h1`. None of the latter stops a build, unless you ask with `--strict`:

```sh
bloody build --strict
```

To see what a program sees, start `bloody preview` and ask for the page:

```sh
curl -s http://localhost:3000/docs/install | grep -E '<title>|<meta|canonical|ld\+json'
```

Once the site is published:

- Add it to [Google Search Console](https://search.google.com/search-console) and [Bing Webmaster Tools](https://www.bing.com/webmasters), and
  name `sitemap.xml` there. Both show which pages are listed and why others are not. `head` in `bloody.json` takes the tag that proves the site is yours.
- The [Rich Results Test](https://search.google.com/test/rich-results) reads the structured data of a page.
- Send a link to yourself in the chat you use, to see its picture. Chats keep what they saw for some time.
