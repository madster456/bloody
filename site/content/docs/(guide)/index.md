---
title: What is Bloody?
searchTitle: What is Bloody? The docs framework built on Blood
description: An open-source documentation framework and static site generator, built on Blood. Write Markdown, and publish a folder of static files.
---

Your docs site is a folder of Markdown and a file that says what the site is:

```json title="docs/bloody.json"
{
  "title": "Tidy",
  "github": "https://github.com/you/tidy"
}
```

The pages are in a folder beside it:

```md title="docs/content/docs/install.md"
---
title: Install
description: Get Tidy onto your computer.
---

:::tip
Tidy is one file. To remove it, delete that file.
:::
```

That is a whole site, with a sidebar, search, light and dark, and highlighted code. The program `bloody` has three commands you will
use: `dev` serves the pages while you write, `check` finds broken links and typos, and `build` writes static files for
any host.

When you want components, pages or a theme of your own, the settings become [a small program in Blood](./site-in-blood.md), which can do all
of that:

```blood title="docs/main.blood" deps=bloody
namespace docs

pub fn main() -> u8 needs { bloody.System } {
    bloody.run(bloody.Site {
        title: "Tidy",
        theme: bloody.ui.theme(),
        github: "https://github.com/you/tidy",
    })
}
```

This site is such a program.

## Two layers

- **The core**, `bloody`, loads the content, renders it, makes the search index and builds the site. It draws nothing. [The headless
  core](../headless/index.md) describes it.
- **The docs UI** draws the pages. It has the layouts, the search dialog, and the components that pages call, such as tabs and
  callouts. [The UI](../ui/index.md) has a section of its own.

Our UI is there from the start. Take it as it is, change its options, or [bring your own](../headless/own-ui.md) in under ninety
lines.

## Where to look

:::cards{cols=2}
::card[Quick start](./quick-start.md){icon=rocket}
From nothing to a site on your machine.
::card[Pages](./writing/pages.md){icon=file-text}
Files, addresses, titles and drafts.
::card[Navigation](./writing/navigation.md){icon=list}
Order the sidebar, and divide a big site.
::card[Components](./writing/components.md){icon=box}
Tabs, callouts, steps, diagrams and more.
::card[Documenting Blood code](./blood-code.md){icon=hash}
API pages from your comments and signatures.
::card[OpenAPI](./openapi/index.md){icon=code}
Pages for an HTTP API, from the file that describes it.
::card[Theme](../ui/theme/index.md){icon=sliders}
Your colors, typefaces and layout.
::card[Deploying](./deploy.md){icon=globe}
Build it, check it, put it on a host.
::card[Headless](../headless/index.md){icon=cpu}
The core alone, for a UI of your own.
::card[Coming from Fumadocs](./coming-from-fumadocs.md){icon=arrow-right}
What is called what, and what there is not.
:::

If you are still choosing a tool, see [Bloody next to other docs tools](/alternatives), and when each one is the better choice.

## What you need

Linux on x86-64, a Mac with Apple silicon and macOS 15 or newer, or Windows with WSL. The program `bloody` is one file and needs nothing else, not even Node.js.

A site that is a program in Blood needs Blood 0.0.26, Git, and Clang 16 or newer, on Linux or macOS. With these you can also
[build `bloody` yourself](./quick-start.md#build-the-program-yourself) where there is no ready-made one.

Your readers need a browser. A built site is static files, and its pages can be read with JavaScript
off.

## The packages

| Package | What it is |
|---|---|
| `bloody` | Loads the content, renders Markdown, builds the search index, serves and builds the site |
| `bloody.ui` | [The docs UI](../ui/index.md): layouts, the [components](./writing/components.md) that pages call, and the theme that joins them |
| `bloody.reference` | [API pages](./blood-code.md) made from Blood code |
| `bloody.openapi` | [API pages](./openapi/index.md) made from an OpenAPI file |
| `bloody.settings` | Sites that a [`bloody.json`](./reference/settings.md) describes |
| `bloody.cli` | The program [`bloody`](./reference/cli.md), and the one that starts [a site in Blood](./site-in-blood.md) |

## Before you build on it

- Bloody is at version 0.3.4, and names may still change.
- Blood is pre-alpha, and a new version of it can break code. Each release of Bloody is written for one version of Blood, which your
  `package.blood` names.
- Blood has no package registry. A site takes the framework from its Git repository, at a release that `package.blood` names too, or
  [carries a copy](./site-in-blood.md#change-the-framework-itself).
- It is under the [MIT License](https://github.com/madster456/bloody/blob/main/LICENSE). You may use it, change it and ship it, also in
  something you sell, as long as a copy keeps the license.
