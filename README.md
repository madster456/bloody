<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="site/public/logo-dark.svg">
    <img src="site/public/logo-light.svg" alt="Bloody" height="56">
  </picture>
</h1>

[![Listed on Built with Blood](https://builtwithblood.com/badge/madster456/bloody)](https://builtwithblood.com/p/madster456/bloody)

Bloody is the docs framework built on [Blood](https://github.com/anomalyco/blood): a headless core, and a docs UI that you can take, change
or replace. You write Markdown or AsciiDoc and say what your site is in a settings file, and it builds a folder of static files.

[bloodydocs.com](https://bloodydocs.com) has the documentation, and is made with it. If you know Fumadocs, it is that idea without React or
Node.

## Start a site

On Linux on x86-64, in WSL, and on a Mac with Apple silicon and macOS 15 or newer, `bloody` is one file that needs nothing else:

```sh
curl -fsSL https://bloodydocs.com/install.sh | sh
bloody new my-docs
cd my-docs
bloody dev
```

The [quick start](https://bloodydocs.com/docs/quick-start) goes on from there.

## A site in Blood

For components, pages and a theme of your own, a site is a small program. `bloody eject` makes one of a site you have, and this starts one
from nothing. You need Blood 0.0.26, Git, and Clang 16 or newer, on Linux or macOS. On Windows, use WSL.

```sh
curl -fsSLO https://raw.githubusercontent.com/madster456/bloody/v0.3.4/new.blood
blood new.blood my-docs
cd my-docs
blood run -- dev
```

The first line downloads [one file](new.blood), which writes the site to `my-docs` and fetches the packages with Git. In a clone of this
repository, `blood run bloody.cli.main -- new --blood ../my-docs` does the same.

[A site in Blood](https://bloodydocs.com/docs/site-in-blood) goes on from there.

## What a site is

Markdown, and a `bloody.json` that says what the site is:

```json
{
  "title": "My project",
  "theme": { "palette": "teal" }
}
```

Or, in place of that file, a small Blood program that describes the site and hands it to `bloody.run`:

```blood
namespace docs

pub fn main() -> u8 needs { bloody.System } {
    bloody.run(bloody.Site {
        title: "My project",
        theme: bloody.ui.theme(),
    })
}
```

Either way, `dev` serves the pages while you write them, `check` checks them, and `build` makes the files to publish. The pages are Markdown or AsciiDoc, with components
that you call by name:

```md
---
title: Install
description: Get My project onto your computer.
---

:::tip
It is one file. To remove it, delete that file.
:::
```

## What comes with it

- Highlighted code, footnotes, math, tabs, callouts, cards, steps, file trees, diagrams and more, and components of your own as Blood
  functions
- A UI with light and dark, four layouts, and pages that work on a phone and without JavaScript
- The core without any of that, for [a UI of your own](https://bloodydocs.com/docs/headless/own-ui)
- Search that is built with the site and runs in the browser
- Several languages, and several versions, in one site
- API pages made from the comments and signatures in Blood code, or from an OpenAPI file, with a playground that sends real requests
- `llms.txt`, and every page as Markdown
- `check`, which finds broken links, missing pictures and misspelt settings before you publish

## The packages

| Package | What it is |
|---|---|
| [`bloody`](packages/bloody) | The headless core: content, Markdown, search, the dev server, the build |
| [`bloody.ui`](packages/ui) | The docs UI: layouts, components, and the theme that joins them |
| [`bloody.reference`](packages/reference) | API pages from Blood code |
| [`bloody.openapi`](packages/openapi) | API pages from an OpenAPI file |
| [`bloody.otel`](packages/otel) | What builds and the dev server do, sent to an OpenTelemetry collector |
| [`bloody.settings`](packages/settings) | A site described by a settings file, `bloody.json`, in place of code |
| [`bloody.cli`](packages/cli) | The program `bloody`, for sites with a settings file, and `new.blood`, which starts a site in Blood |

[`examples/own-ui`](examples/own-ui) is a docs UI in one file, on the core alone.

## What to know first

- Bloody is a community project, and not made by the people who make Blood. For the language itself, see
  [blood-lang.org](https://blood-lang.org).
- Blood is pre-alpha. Each version of Bloody is written for one version of Blood, and names may still change.
- [Coming from Fumadocs](https://bloodydocs.com/docs/coming-from-fumadocs) lists what there is not.

The [changelog](CHANGELOG.md) says what each release changed, and
[Working on Bloody](CONTRIBUTING.md) explains how to build and test this repository.

## License

[MIT](LICENSE). The fonts of bloodydocs.com and a few other parts have licenses of their own, which
[the notices](THIRD-PARTY-NOTICES.md) list.
