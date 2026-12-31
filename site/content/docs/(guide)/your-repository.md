---
title: Docs for your repository
description: How bloodydocs.com shows a repository on GitHub, how to give it your colors and menu, and what needs a site of your own.
icon: github
keywords: [github, readme, customize, own this project]
---

Every public repository on GitHub can be read as docs at `bloodydocs.com/github.com/owner/name`. When one of them is yours, a
small file in it decides how that looks. There is no account, and nothing to install.

## Make it yours

Put a `bloody.json` at the top of the repository, and name the folder that your pages are in:

```json title="bloody.json"
{
  "title": "Tidy",
  "content": "docs",
  "logo": "docs/logo.svg",
  "links": [{ "text": "Website", "url": "https://tidy.example.com" }],
  "theme": { "accent": "#0f766e" }
}
```

```md title="docs/index.md"
---
title: Tidy
description: Sorts the files in a folder.
---

What it does, and how to begin.
```

Push both. The new look is there after about five minutes. When you still see the old one, load the page once more.

:::note
With a `bloody.json`, your docs are the pages in that folder. The README is no longer one of them, so give the folder an `index.md`.

Readers start there. When the `meta.json` leaves that page out of the sidebar, as for a front page, they start at the first page in the sidebar.
:::

| To change | Use |
|---|---|
| The name, the logo and the links at the top | `title`, `logo` and `links` in [bloody.json](./reference/settings.md) |
| Colors, typefaces and the layout | [`theme`](../ui/theme/index.md) in the same file |
| The order of the sidebar | A [`meta.json`](./writing/navigation.md) in the folder |
| Notes, tabs, steps, cards and diagrams | The [built-in components](./writing/components.md), in Markdown |

Docs made with Docusaurus, Mintlify, MkDocs and others are shown without any of this, in our colors. [`bloody migrate`](./migrate.md) turns
them into files like the ones above.

## Look at it first

Push to a branch, and put its name behind the repository. It must have no slash in it:

```txt
bloodydocs.com/github.com/owner/name@my-branch
```

Or [install Bloody](./quick-start.md) and run `bloody dev` in the repository. It shows every change as you save it.

## What is left out there

These pages are at our address, and anybody can have theirs shown. So we run no code from a repository:

- **Components of your own**, whether they are written in Blood, React or Vue. The title and the text inside one are shown. Where there is no
  text, a line says what is missing.
- **Settings that are code.** [A site in Blood](./site-in-blood.md) has its name, logo and colors in `main.blood`, so its pages come in our
  colors here. To bring yours back, keep a `bloody.json` with them in the same folder. Your own site does not read it.
- **Pages and live views** that are made by code.
- **Scripts, forms, embedded sites** and what `head` adds.

Styles count too, but only for the text of a page and for the theme's colors.

## Have all of it

On a site of your own, nothing is left out. It is made from the same files, so you start with what you have:

```sh
bloody build
```

That writes a folder which [any host can show](./deploy.md), at your own address. For components of your own, [add a few lines of
Blood](./site-in-blood.md) and [write them](./customize/components.md).

Search engines are asked not to list the copy on bloodydocs.com, so people find your site.

## Take it away

If you do not want your repository here, [tell us](https://github.com/madster456/bloody/issues/new?title=Please%20do%20not%20show%20my%20repository), and it goes.
