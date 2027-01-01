---
title: Deploying
description: Check the site, build it, and put a folder of files on any host.
icon: globe
keywords: [seo, hosting, og image]
---

## Before you publish

Tell the site where it will be. The sitemap, the addresses given to search engines and the pictures of link previews
have to be whole addresses, and are left out without it.

```blood deps=bloody
let site = bloody.Site {
    title: "Tidy",
    theme: bloody.ui.theme(),
    description: "Sorts folders.",
    origin: "https://tidy.example.com",
    image: "/card.png",
    favicon: ["/favicon.svg", "/apple-icon.png"],
}
```

`favicon` is the site's icon, for browser tabs and bookmarks. With several files, a browser takes the one that suits it, and a phone's
home screen takes the `.png` with `apple` in its name.

### Link previews and social images [#link-previews]

`image` is the picture that chats and social networks show beside a link to the home page: 1200 by 630 pixels, from `public`. For the other
pages a build [draws one](./seo.md#pictures) with the title of the page. A page can have one of its own, from `public` or from beside the page:

```md
---
title: Sorting
image: ./sorting.png
---
```

### Sitemap and robots.txt

With an `origin`, a build writes `sitemap.xml` with the address of every page and the day it changed, and `robots.txt` names it for search engines.
A page with `index: false` is left out. [SEO and link previews](./seo.md) has the rest: titles, redirects, crawlers and structured data.

### Analytics and other tags

`Site.head` is HTML for the `<head>` of every page, such as the script of a service that counts visits:

```blood deps=bloody
let site = bloody.Site {
    title: "Tidy",
    theme: bloody.ui.theme(),
    head: "<script defer src=\"https://example.com/count.js\"></script>",
}
```

A click on a link to another page of the docs changes the article and leaves the window around it, in browsers with the Navigation API
and in every layout but the dock. With a script here, each page is loaded instead, so that nothing it counts is missed. Most services
that count visits notice a change of the address by themselves. If yours does, say so with `data-bd-page`, and pages change fast again:

```html
<script defer src="https://example.com/count.js" data-bd-page></script>
```

It is written as it is, on every page. `check` reports a file of this site that it names and that is not there.
Bloody itself loads nothing from other sites and counts nobody.

## Check for broken links and mistakes [#check-it]

```console
$ bloody check
bloody: 4 pages, and nothing wrong with them, in 1 ms
```

`check` renders everything and writes nothing. It finds:

- broken links, to pages, headings and files that are not there, in pages, routes, `meta.json` and `Site.links`
- pictures that are not there, and files that `favicon` or `image` names
- components that do not exist, or are used wrongly
- settings in frontmatter and `meta.json` that are likely typos
- settings of your `Site` that make no address, such as an `origin` without `https://`, and links without a text
- blocks of code, HTML or a component that are never closed
- two pages with one address
- includes and variables that lead to nothing

Links to other sites are not tried.

It also notes what may be meant and may be a mistake: a `.mdx` file, which is not read, a page that `meta.json` leaves out, and a key in
`meta.json` that does nothing. The same goes for what would help the site in search, such as [two pages with one title](./seo.md#check). A note
does not stop a build, unless you ask for it with `--strict`.

## Build it

```console
$ bloody build
bloody: wrote 4 pages and 8 search records to out/ in 6 ms
```

A build makes the same checks first. With a problem, it prints each with its file, writes nothing and answers with status 1.

:::files
out/
  index.html              Your home page, or a way on to the docs
  docs/
    index.html
    install/
      index.html          The page at /docs/install
    install.md            The same page as Markdown
  docs.md                 The pages of the docs as a list, and so for every folder
  assets/                 Stylesheet, script, search index and the pictures for link previews
  404.html
  404.md                  The same for a program that asked for Markdown
  sitemap.xml
  robots.txt
  _redirects              Addresses that lead elsewhere, for the hosts that read it
  llms.txt                From here on, see Pages for language models
  llms-full.txt
  index.md
  skill.md
  .well-known/
    agent-skills/
    ai-catalog.json
:::

Everything in `public` is copied to the top of `out`. A file there with the name of one above takes its place, such as your own
`robots.txt`.

A build removes the files of the one before that it no longer writes. It does not write to a folder that has other files in it, but for
names that start with a dot, such as `.git`. `bloody preview` serves
the result on your machine, as a host would.

## Put it on a host

Any host that serves files will do. Two things to look for:

- `/docs/install` has to be answered with `docs/install/index.html`. GitHub Pages, Cloudflare Pages, Netlify and nginx with
  `try_files $uri $uri/index.html` do.
- `404.html` should be shown for addresses that lead nowhere.

When you copy the folder, copy what starts with a dot too: programs look in `.well-known`.

The addresses of the stylesheet, the script and the search index have a hash of their contents in them, so a host may let browsers keep
`/assets` for good.

### On a server of your own [#serve-it-yourself]

`bloody serve` is a web server for the folder that a build wrote. Next to files it does what a static host can't:

- A program that asks for Markdown, with `Accept: text/markdown`, gets the Markdown of a page at the page's own address.
- [Agents search and read the docs](./language-models.md#mcp) over MCP, at `/mcp` and `/api/mcp`.
- `/api/search?q=words` answers a search as JSON, and `/.well-known/search?q=words` as Markdown.
- Addresses of folders lead on to their first page without a page in between, and an address with a slash too many to the right one.
- An address of Markdown that leads nowhere answers a few lines with the pages that may be meant.

It compresses text, answers `304` when a browser has the page already, and lets browsers keep files with a hash in their address. It
speaks plain HTTP, so put it behind the proxy that has your certificate, such as nginx or Caddy.

```console
$ bloody serve out --port 3000
bloody: serving 4 pages from out on http://localhost:3000/
bloody: MCP server at /mcp
bloody: MCP server at /api/mcp
```

The program that you download holds all that it needs, so a container needs no system around it:

```dockerfile title="Dockerfile"
FROM scratch
COPY bloody /bloody
COPY out /out
EXPOSE 3000
ENTRYPOINT ["/bloody", "serve", "/out", "--host", "0.0.0.0"]
```

When the container is told to stop, it finishes the answers it began and ends. After a new build, start it again: it reads which files
there are when it starts.

For a site with [`root`](#in-a-folder-of-a-host), hand the whole path on. With `"root": "/docs"` behind nginx:

```text title="nginx.conf"
location /docs {
    proxy_pass http://127.0.0.1:3000;
    proxy_http_version 1.1;
}
```

Its MCP server is then at `/docs/mcp`. [`serve`](./reference/settings.md#serve) in `bloody.json` has it elsewhere, or not at all.

Say that the site has this server with `"serve": { "online": true }`. Then its files [name the server](./language-models.md#mcp) to agents,
and the menu of each page offers it to readers.

### Markdown at a page's own address [#hosting-rules]

Some coding agents ask for a page with `Accept: text/markdown`. They can read its Markdown, which is a small part of the size of its HTML.
`bloody serve` answers that by itself. Another host has to be told, and `bloody hosting` writes what it needs to know:

| Host | Write the rules with | Then |
|---|---|---|
| Vercel | `bloody hosting vercel > public/vercel.json` | Build, and publish the folder `out` as it is, with `vercel deploy out` |
| Cloudflare Pages | `bloody hosting cloudflare > public/_worker.js` | Build and publish |
| Netlify | `bloody hosting netlify > netlify/edge-functions/markdown.js`, in a folder that you make first, and `bloody hosting netlify-redirects > public/_redirects` | Publish from the folder of the project |

With a site in Blood it is `blood run -- hosting vercel`. The rules are yours from then on: add your own to them. They hold addresses of your
site, and where [redirects](./seo.md#redirects) and folders lead. So write them again after a change of `root`, `base_url`, the languages or the routes, and when you move
a page.

An address of Markdown that leads nowhere gets a few lines that name the list of all pages, and not a whole page of HTML. The rules also send
each page with a `Link` header that names the list. Neither works on Netlify.

With one more file, these three hosts answer searches and are an [MCP server](./language-models.md#on-a-host-for-files) too, as
`bloody serve` is.

On Cloudflare Pages the worker is asked for every file, and a plan has a number of requests a day. To leave out those that need no rule,
write this to `public/_routes.json`:

```json title="public/_routes.json"
{ "version": 1, "include": ["/*"], "exclude": ["/assets/*"] }
```

With nginx on a server of your own, run [`bloody serve`](#serve-it-yourself) and have nginx pass everything on to it. It needs no such rules then.

GitHub Pages takes no rules. Agents find the Markdown there by [`llms.txt`](./language-models.md) and by the addresses with `.md`, which
work on every host.

To see whether it works, ask for a page as an agent does:

```console
$ curl -sI -H "Accept: text/markdown" https://tidy.example.com/docs/install
HTTP/2 200
content-type: text/markdown; charset=utf-8
vary: Accept
```

We test these rules against a built site with stand-ins for the hosts, so ask your site as above once it is published.

### GitHub Pages

Blood's own action installs the version of Blood that your `package.blood` names, and the machine has Clang. For a site in the folder `docs`
of your project, save this as `.github/workflows/docs.yml`, choose "GitHub Actions" under Settings, Pages, and push.

```yaml title=".github/workflows/docs.yml"
name: Docs
on:
  push:
    branches: [main]
permissions:
  contents: read
  pages: write
  id-token: write
jobs:
  publish:
    runs-on: ubuntu-latest
    environment: github-pages
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0 # for the days pages changed
      - uses: anomalyco/blood/.github/actions/setup-blood@v0.0.26
        with:
          working-directory: docs
      - name: Build the site
        working-directory: docs
        run: blood run -- build
      - uses: actions/upload-pages-artifact@v3
        with:
          path: docs/out
      - uses: actions/deploy-pages@v4
```

That is for [a site in Blood](./site-in-blood.md). With a `bloody.json`, these two steps take the place of the one with `setup-blood` and the
one that builds:

```yaml
      - name: Get Bloody
        run: curl -fsSL https://github.com/madster456/bloody/releases/download/v0.3.4/bloody-0.3.4-linux-x64.tar.gz | tar -xz -C /tmp
      - name: Build the site
        working-directory: docs
        run: /tmp/bloody-0.3.4-linux-x64/bloody build
```

If the site is all there is in the repository, leave out the lines with `working-directory` and the `with` over the first, and write `path: out`.

We have not run this workflow on GitHub yet. Its commands are those above, and the rest follows GitHub's documentation and the action's own.

### A custom domain

With a custom domain, such as `docs.example.com`, state it as the `origin`, and leave `root` empty, since the site is then at the top of its host.
Connecting the domain is done at the host. On GitHub Pages it is a field under Settings, Pages.

### With live views

A site with [live views](./writing/live-views.md) needs [their script](./writing/live-views.md#compile-the-views) before the build, and
`wasm-ld` for that.

## In a folder of a host, under a base path [#in-a-folder-of-a-host]

A project's site on GitHub Pages is at `https://you.github.io/tidy/`, in a subfolder and not at the top of its host. Set `root`:

```blood deps=bloody
let site = bloody.Site {
    title: "Tidy",
    theme: bloody.ui.theme(),
    origin: "https://you.github.io",
    root: "/tidy",
}
```

The addresses that the site makes start with it, and so do those in `links`, `image` and `favicon`, which you write without it. In the HTML of
`head`, `banner` and routes, state it yourself: `/tidy/count.js`. In pages, link to files, as `./install.md`, and there is nothing to
change. `check` finds what you missed. The folder `out` stays as it was.

## Docs at the root

To serve the docs at `/` and not at `/docs`, empty `base_url`:

```blood deps=bloody
let site = bloody.Site {
    title: "Tidy",
    theme: bloody.ui.theme(),
    base_url: "",
}
```

`content/docs/install.md` is then at `/install`, and `index.md` is the home page. Take the link to `/docs`, which
is there in a new site, out of `links`.
