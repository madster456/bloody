---
title: Quick start
description: Start a site on Linux, on a Mac or in WSL, change a page and build the files to publish.
icon: rocket
---

After this page you have a docs site running on your machine. It takes a minute.

## Set it up

:::steps
### Get the program

`bloody` is one file, for Linux on x86-64 and for Macs with Apple silicon and macOS 15 or newer. It holds all it needs, so there is no
Node.js, no compiler and no library to install. On Windows, use it inside WSL.

```sh
curl -fsSL https://bloodydocs.com/install.sh | sh
```

It checks the download, puts the program into `~/.local/bin` and changes nothing else. When that folder is not on your PATH, it says
what to do. `bloody --version` should answer then. The same command brings you the newest release later.

To choose the release or the folder, or to read [the script](https://bloodydocs.com/install.sh) first:

```sh
curl -fsSLO https://bloodydocs.com/install.sh
sh install.sh --version 0.3.4 --to /usr/local/bin
```

On another system, [build it yourself](#build-the-program-yourself).

### Start a site

```console
$ bloody new my-docs --title "My project"
bloody: wrote a site to my-docs. To see it:

  cd my-docs
  bloody dev

Its pages are in my-docs/content/docs, and its settings in my-docs/bloody.json.
```

It writes nowhere else, and never to a folder that has something in it. With `--template`, it starts from [an example that is like
yours](/templates). When you have docs already, [move them](./migrate.md) instead.

### Run it

```console
$ cd my-docs
$ bloody dev
bloody: serving http://localhost:3000/docs
bloody: pages show what you save; press Ctrl+C to stop
```

Open the address it prints.

### Change a page

Open `content/docs/index.md` in your editor, change a sentence and save. The page in the browser
shows it at once.

Add a file, `content/docs/install.md`:

```md title="content/docs/install.md"
---
title: Install
description: Get My project onto your computer.
---

Download it, then run it.
```

It is in the sidebar as soon as you save it.

### Change the site

`bloody.json` holds the title, the links in the header, the colors and everything else about the site. It is read again when you save it:

```json title="bloody.json"
{
  "title": "My project",
  "github": "https://github.com/you/my-project",
  "theme": { "palette": "teal", "layout": "notebook" }
}
```

[All settings](./reference/settings.md) have a page, and a mistake is reported with its line.

### Build it

Stop the server with :kbd[Ctrl+C]. `check` looks for mistakes, and `build` writes the site.

```console
$ bloody check
bloody: 4 pages, and nothing wrong with them, in 1 ms
$ bloody build
bloody: wrote 4 pages and 8 search records to out/ in 6 ms
```

`out` is the site. [Put it on any host](./deploy.md) that serves files.
:::

## In a project you have

In the project's folder:

```sh
bloody new docs
```

The folder `docs` is then the site, and your own code stays as it is. Go on from [Run it](#run-it), with `cd docs`.

## Add components of your own

Everything these pages show as Markdown works in such a site. For components, pages and a theme that you write yourself, one command
turns the settings into [a small program in Blood](./site-in-blood.md). There, a command such as
`bloody check` is `blood run -- check`.

## Build the program yourself

This needs [Blood](./site-in-blood.md#install-blood):

```sh
git clone --branch v0.3.4 https://github.com/madster456/bloody
cd bloody
blood build bloody.cli.main --release -o bloody
```
