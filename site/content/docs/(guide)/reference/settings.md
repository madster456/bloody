---
title: bloody.json
description: Every setting of a site without code, what it takes and what it is without you.
icon: sliders
keywords: [settings, configuration, config, docs.json]
---

`bloody.json` says what the site is. It is in the site's folder, beside `content`. An empty one, `{}`, is a whole site, so write only what
you want to change:

```json title="bloody.json"
{
  "$schema": "https://bloodydocs.com/bloody.schema.json",
  "title": "Tidy",
  "description": "Sorts the files in a folder.",
  "origin": "https://tidy.example.com",
  "github": "https://github.com/you/tidy",
  "logo": "logo.svg",
  "favicon": "/favicon.svg",
  "links": [
    { "text": "Docs", "url": "/docs" },
    { "text": "Download", "url": "https://example.com/tidy", "button": true }
  ],
  "theme": {
    "palette": "teal",
    "layout": "notebook"
  }
}
```

The names in it are the only ones there are. Another one, or a value of the wrong kind, stops `check` and `build` with its line and what
would be right:

```console
$ bloody check
bloody: bloody.json:14: `theme.palette` is `tael`; it can be `blood`, `ink`, `blue`, `teal`, `green`, `amber`, `violet` or `pink`. Did you mean `teal`?
```

While `dev` runs, a change counts as soon as you save it.

:::tip[In your editor]
With the line `$schema`, editors such as VS Code complete the names and show what each is for.
:::

## Site

::settings[site]

Where a setting takes a list, one item can stand for a list of it. `logo`, `style`, `head`, `banner` and `footerHtml` take what they need directly, or
the name of a file beside `bloody.json` that holds it.

## Links [#links]

For `links` and for the `items` in one of them.

::settings[link]

## Tabs [#tabs]

[Root folders](../writing/navigation.md) are sections without this.

::settings[tab]

## Theme [#theme]

[The page about the theme](../../ui/theme/index.md) shows the colors and the layouts in use.

::settings[theme]

### Typefaces [#typefaces]

For `sans` and `mono`. The file goes into `public`:

```json title="bloody.json"
{
  "theme": {
    "sans": { "name": "Geist", "file": "/fonts/Geist.woff2" }
  }
}
```

::settings[face]

## Languages [#languages]

A site in one language that is not English needs its code alone, for the languages that Bloody has the words of:

```json title="bloody.json"
{ "lang": "de" }
```

A site in several names them all, the default one first. A code can stand for a language of which there is nothing else to say:

```json title="bloody.json"
{
  "locales": [
    "en",
    { "code": "de", "title": "Tidy auf Deutsch", "labels": { "search": "Finden" } }
  ]
}
```

[Languages](../writing/languages.md) has more about the pages of each.

::settings[locale]

### Words [#words]

`labels` changes words of the interface: `{ "onThisPage": "Contents" }`. [`Labels`](./site.md#words) lists them all. Their names are written as
in the next section.

## OpenAPI [#openapi]

A file name is enough: `{ "openapi": "openapi.yaml" }`. The pages are then in the folder `api` of the content, which you can name in a
`meta.json`. [OpenAPI](../openapi/index.md) shows what they look like.

::settings[openapi]

## Feeds [#feeds]

An address is enough, together with the `origin` of the site: `{ "origin": "https://example.com", "feeds": "/feed" }`.
[Feeds](../writing/feeds.md) says which pages are in one.

::settings[feed]

## Publisher [#publisher]

Search engines read it as the author and the publisher of every page, so leave it out when that isn't true. It needs the site's `origin`.

::settings[publisher]

## Crawlers [#crawlers]

What `robots.txt` and the robots tag of each page say. [SEO and link previews](../seo.md#crawlers) shows what they are for.

::settings[crawlers]

### Rules for one crawler [#crawler-rules]

::settings[crawlerRule]

## Redirects [#redirects]

A page can also [name its old addresses](../seo.md#redirects) itself.

::settings[redirect]

## Pictures in link previews [#cards]

A build draws [one for each page](../seo.md#pictures). `cards` says how they look.

::settings[cards]

## Serve [#serve]

What [`bloody serve`](../deploy.md#serve-it-yourself) answers besides the pages, or the function that [`bloody hosting`](../language-models.md#on-a-host-for-files) writes for a host. It
counts from the next build on.

::settings[serve]

## Feedback [#feedback]

::settings[feedback]

## Reading the other pages

They show settings as fields of `Site` in Blood. The names are the same here, but for `_` and a small letter, which is a capital:
`edit_url` is `editUrl`, and `Options.open_level` is `openLevel` in `theme`. A choice such as `.Notebook` is `"notebook"`.

These need [a site in Blood](../site-in-blood.md): [components](../customize/components.md) and [pages](../customize/pages.md) of your own,
[API pages from Blood code](../blood-code.md), [live views](../writing/live-views.md), and
[a theme of your own](../../headless/own-ui.md).

## From another tool

[`bloody migrate`](../migrate.md) writes `bloody.json` from the settings of another tool. By hand:

| There | Here |
|---|---|
| `name` in a `docs.json` | `title` |
| `colors` in a `docs.json` | `accent` in `theme`, or a `palette` |
| `navigation` in a `docs.json`, `sidebars.js` | The folders of the content, and [`meta.json`](../writing/navigation.md) for their order |
| `tagline` in Docusaurus | `description` |
| `url` and `baseUrl` in Docusaurus | `origin` and `root` |
| `themeConfig.navbar` in Docusaurus | `links`, `logo` and `github` |
| `i18n` in Docusaurus | `locales` |
| `customCss` | `style` |
| `redirects` in a `docs.json`, with `source` and `destination` | `redirects`, with `from` and `to` |
| `seo.indexing` and `seo.metatags` in a `docs.json` | `crawlers` and `head` |
| Scripts for analytics | `head` |
