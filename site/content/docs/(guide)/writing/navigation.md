---
title: Navigation
description: Folders become the sidebar. A meta.json names a folder, orders it, and can make it a part of the site of its own.
icon: list
keywords: [reorder, separator]
---

## Without any settings

The sidebar lists the content folder's `index.md`, then its pages by file name, then its folders. A folder opens and
closes, and shows what is in it in the same order.

A folder's own `index.md` is the folder's page: its name in the sidebar leads there. A folder with an
`index.md` and nothing else is shown as a page.

## Name a folder and order its pages

Put a `meta.json` in the folder. Its `pages` set the order of the sidebar, and to reorder them is to move a name in that list.

```json title="content/docs/guides/meta.json"
{
  "title": "Guides",
  "icon": "book",
  "pages": ["first", "---Going further---", "sorting", "..."]
}
```

| Key | What it does |
|---|---|
| `title` | The folder's name. Without it, the title of its `index.md`, or the folder's own name |
| `description` | A sentence about it, shown where [parts of the site](#parts-of-a-site) are listed |
| `icon` | An [icon](../../ui/components/icon.md) before the name |
| `pages` | What it shows, in order |
| `pagesIndex` | The page or link its name leads to, in place of `index.md` |
| `defaultOpen` | `true` starts it open |
| `collapsible` | `false` keeps it open |
| `root` | `true` makes it a [part of the site](#parts-of-a-site) |
| `robots` | [Rules for search engines](../seo.md#noindex) on its pages that have none of their own |

In a part of the site with more than 40 rows, a page carries the folders that are open and the names of the others. What is in those
comes from one file, `assets/tree.json`, when a reader reaches for the sidebar, so a page stays small however many there are. For a
reader without JavaScript, a closed folder is a link to its first page.

## Change the order of the sidebar [#what-pages-can-hold]

`pages` lists what a folder shows, from top to bottom. An entry can be:

| Entry | Shows |
|---|---|
| `"first"` | The page `first.md`, or the folder `first` |
| `"../install"` | A page or folder from elsewhere. Its own folder then leaves it out |
| `"index"` | The folder's own page, as a row among the others |
| `"..."` | Everything the list does not name, by file name |
| `"z...a"` | The same in reverse, for release notes named by date |
| `"!internal"` | Nothing. It [hides](#hide-a-page-from-the-sidebar) `internal` |
| `"...commands"` | What the folder `commands` holds, without the folder around it |
| `"---Going further---"` | A separator: a label between groups. `"---[rocket]Label---"` adds an icon |
| `"[Releases](https://example.com)"` | A link. `"[tag][Releases](https://example.com)"` adds an icon |
| `"external:[Demo](/demo/)"` | A link that is marked, and opens, as one to another site |

### Group pages under a label

A separator starts a group in the sidebar, and the next one ends it:

```json title="content/docs/meta.json"
{
  "pages": ["index", "---Start---", "install", "first-steps", "---Reference---", "..."]
}
```

The [breadcrumb](../../ui/layouts/breadcrumb.md) of a page names the label it stands under.

### A name that is not there

It stops the build:

```console
$ bloody check
bloody: content/docs/meta.json: lists `instal` in `pages`, but there is no such page or folder; did you mean `install`?
```

### When a page does not show up in the sidebar

In a list without `"..."`, a page or folder that is not named is left out. Since that is often a mistake, `check`, `build` and `dev` say so:

```console
$ bloody check
bloody: note: content/docs/hidden.md: is not in `pages` of the `meta.json` beside it, so the sidebar leaves it out: add `hidden` there, or `!hidden` to say that it is meant
bloody: 5 pages, and nothing wrong with them, in 1 ms
```

A page with `draft: true` at its top, or with a file name that starts with `_`, is not on the site at all.

### Hide a page from the sidebar

Put `!` before its name. The page still has its address, and search finds it. [Other ways to hide one](./pages.md#hide-a-page) go
further.

```json title="content/docs/meta.json"
{
  "pages": ["index", "install", "...", "!internal"]
}
```

## The order of reading

The links to the previous and the next page, at the foot of each page, follow the sidebar from top to bottom.

## Parts of a site

`"root": true` makes a folder a part of the site with a sidebar of its own. With two or more, the
reader switches between them at the top of the sidebar, and search can keep to one.

```json title="content/docs/api/meta.json"
{
  "title": "API",
  "description": "Every function, by package",
  "icon": "code",
  "root": true
}
```

If one part is the main one and should have short addresses, put it in a folder in parentheses, which leaves no mark in
them: `content/docs/(guide)/install.md` is at `/docs/install`.

### Versions

A root folder can name the kind of choice it is, as `"root": "version"`. Folders of one kind get a menu of their own:

:::files
content/docs/
  v2/
    meta.json     "Version 2", root: version
    install.md
  v1/
    meta.json     "Version 1", root: version
    install.md
:::

The menu leads to the same page of the other version, when it has one: from `v2/install` to `v1/install`. The
kinds can be nested, versions inside a part of the site for example.

### Sections that are not folders

When the parts of your site do not match its folders, state them in `Site.tabs`. The reader gets the same menu:

```blood deps=bloody
let site = bloody.Site {
    title: "Tidy",
    theme: bloody.ui.theme(),
    tabs: [
        bloody.Tab { title: "Start", url: "/docs" },
        bloody.Tab { title: "Guides", url: "/docs/guides", icon: "book" },
    ],
}
```

A section holds the page at its address and every page under it, and `check` looks at the addresses. The sidebar is not divided by them: it
shows the same tree in each.

## Links around the docs

`Site.links` are the links of the header and, on a docs page, above the tree of the sidebar.

```blood deps=bloody
let site = bloody.Site {
    title: "Tidy",
    theme: bloody.ui.theme(),
    github: "https://github.com/you/tidy",
    links: [
        bloody.Link { text: "Docs", url: "/docs", icon: "book" },
        bloody.Link { text: "Community", items: [
            bloody.Link { text: "Chat", url: "https://example.com/chat", description: "Ask a question" },
            bloody.Link { text: "Blog", url: "https://example.com/blog", description: "What is new" },
        ] },
        bloody.Link { text: "Download", url: "/docs/install", button: true },
    ],
}
```

A link with `items` opens a menu. `button` draws it as the site's main button, and `icon_only` as its icon alone.
`github` is the repository: a button beside "Copy page" on a docs page, and an icon among the links elsewhere.

### An announcement

`Site.banner` is a line of HTML across the top of every page:

```blood deps=bloody
let site = bloody.Site {
    title: "Tidy",
    theme: bloody.ui.theme(),
    banner: "Tidy 2 is out. <a href=\"/docs/v2\">See what is new</a>",
}
```

A reader can close it, and it stays closed until the text changes. For news on a single page, there is
[a component](../../ui/components/banner.md).

### The footer

`Site.footer` is a line of text at the foot of every page. For one with a link or a picture in it, `Site.footer_html` takes HTML in its place:

```blood deps=bloody
let site = bloody.Site {
    title: "Tidy",
    theme: bloody.ui.theme(),
    footer_html: "Made by <a href=\"https://example.com\">the Tidy team</a>",
}
```

In `bloody.json` it is `footerHtml`: the HTML itself, or the name of a file such as `footer.html`.
