---
title: Command line
description: The commands of the program bloody and of a site in Blood, and the one that starts a new site.
icon: terminal
---

`bloody` runs in the folder that holds `bloody.json`:

```console
$ bloody help
usage: bloody <command> [options]

commands:
  new FOLDER  start a site in a new folder
  migrate FOLDER
              make a site of docs that were written for another tool, in a new folder
  dev         serve the site and show in the open pages what you save
  build       write the site as static files
  check       look for content errors, broken links and wrong components, and write nothing
  preview     serve the files `build` wrote
  serve       serve a built site in production, with search and an MCP server:
              `bloody serve FOLDER` needs that folder and nothing else
  hosting HOST
              write the rules with which a host sends Markdown to who asks for it,
              and minds redirects: vercel, cloudflare or netlify. With --mcp,
              write the function that is the site's MCP server and search there
  dates       write the days that pages changed to a file, for builds without Git
  eject       turn bloody.json into a program in Blood, for components of your own
  schema      write the JSON Schema of bloody.json, for editors
  help        show this text

options:
  --port N         the port to listen on (default 3000; `dev` and `preview` take
                   the next one that is free, and `serve` minds $PORT)
  --host ADDRESS   listen on that address and not only for this machine;
                   without ADDRESS, or with 0.0.0.0, on all of them
  --out FOLDER     where `build` writes and `preview` reads (default: the site's `out`)
  --json           with `check`: print what it found as JSON, for programs
  --strict         with `check` and `build`: advice and notes are errors too
  --noindex        with `build`: ask search engines to leave the site out, for a
                   preview of it
  --mcp            with `hosting`: write the function and not the rules
  --version        show which release this is

`new`, `migrate` and `eject` have options of their own: see `bloody new --help` and so on. Every
command but `new`, `migrate` and `serve FOLDER` runs in the folder that holds bloody.json.
```

## In a site written in Blood [#in-blood]

[A site in Blood](../site-in-blood.md) is a program that calls `bloody.run`, and takes `dev`, `build`, `check`, `preview`, `serve`, `hosting` and `dates` itself. Start
it in the site's folder, the one that holds `main.blood` and `content`. What follows `--` goes to the program:

```console
$ blood run -- help
usage: <program> <command> [options]

commands:
  dev       serve the site and show in the open pages what you save
  build     write the site as static files
  check     look for content errors, broken links and wrong components, and write nothing
  preview   serve the files `build` wrote
  serve [FOLDER]
            serve a built site in production, with search and an MCP server
  hosting HOST
            write the rules with which a host sends Markdown to who asks for
            it, and minds redirects: vercel, cloudflare or netlify. With --mcp,
            write the function that is the site's MCP server and search there
  dates     write the days that pages changed to a file, for builds without Git
  help      show this text

options:
  --port N         the port to listen on (default 3000; `dev` and `preview` take
                   the next one that is free, and `serve` minds $PORT)
  --host ADDRESS   listen on that address and not only for this machine;
                   without ADDRESS, or with 0.0.0.0, on all of them
  --out FOLDER     where `build` writes and `preview` reads (default: the site's `out`)
  --json           with `check`: print what it found as JSON, for programs
  --strict         with `check` and `build`: advice and notes are errors too
  --noindex        with `build`: ask search engines to leave the site out, for a
                   preview of it
  --mcp            with `hosting`: write the function and not the rules

An option's value can also follow `=`, as in --port=4000.
```

`-p` is short for `--port`, and `-o` for `--out`. These pages say `blood run -- check` in some places: with a `bloody.json`, that is
`bloody check`.

## dev

Reads the pages from the disk when they are asked for, and puts what you save into those that are open. The rest of such a page stays
as you have it: where you are, the rows you opened, the tab you chose. The page loads again, at the same place, when more than its text
changed: a title, which is in the sidebar too, a file in `public`, or a live view. A change to `bloody.json`, or to a file
that it names, shows at once too.

Linux tells the server when a file changes. On other systems, and in a Windows folder that you use from WSL, the server looks at the
files itself while a page is open. A new page can take a second to show there.

When the content cannot be read, for a typo in a `meta.json` say, the page shows what is wrong and where until it is
fixed. Broken links are printed in the terminal a moment after a change.

### Change the port

The server uses port 3000, or the next one that is free. To choose one yourself: `bloody dev --port 4000`.

### After a change to the program

After a change to a `.blood` file, stop it with :kbd[Ctrl+C] and start it again. `blood run` compiles what has changed first.

### Without Blood

`blood build -o site` makes a program of its own, for a machine without Blood. It takes the same commands: `./site dev`.

:::warning[On a network]
Without `--host`, only your own computer reaches the server. With it, anyone on your network can read the site while it
runs.
:::

## check

Prints every problem with its file, and for a link the line too. It writes nothing. [What it looks for](../deploy.md#check-it).

With `--json` it prints the same for a program, such as an editor or an agent:

```console
$ bloody check --json
{
  "ok": false,
  "pages": 4,
  "problems": [
    {"path": "content/docs/index.md", "line": 12, "message": "links to `/docs/instal`, but there is no page or file at `/docs/instal`; did you mean `/docs/install`?"}
  ],
  "notes": []
}
```

`path` is a file, or a setting such as `Site.image` in a site in Blood. `line` is there when it is known. The exit status is the same as without
the option.

Notes and [advice for search engines](../seo.md#check) do not stop a build. With `--strict` they do, here and in `build`.

## build

Makes the same checks, then writes the site. Nothing is written when there is a problem.

`--noindex` is for [a preview or a staging site](../seo.md#noindex): every page asks search engines to leave it out, and there is no sitemap.

## preview

Serves the folder that `build` wrote, with `404.html` for addresses that lead nowhere.

## serve

Serves a built site for good, on a server of your own or in a container: `bloody serve out`. It needs the folder and nothing else, no
`bloody.json` and no content. Without a folder it takes the one that `build` writes to. [Deploying](../deploy.md#serve-it-yourself) says
what it answers and how it runs in a container.

It listens on port 3000, on the one in the variable `PORT`, or on that of `--port`. It never takes another one. Only this machine reaches
it without `--host`, which is right behind a proxy and not in a container.

The signals `TERM` and `INT` end it: it takes no new connections, finishes the answers it began, for 5 seconds at most, and leaves with
status 0.

## hosting

Prints the rules with which a host sends the Markdown of a page to a program that asks for it: `bloody hosting vercel`, `cloudflare` or
`netlify`. It writes no file and says where the rules go. [Deploying](../deploy.md#hosting-rules) has the rest. They hold the site's redirects, but for
those of Netlify, which has them in a file of their own: `bloody hosting netlify-redirects`.

With `--mcp` it prints the function that is the site's MCP server and its search for programs on that host, where `bloody serve` does not run.
[Pages for language models](../language-models.md#on-a-host-for-files) says how to publish it.

## dates

Asks Git for the day each page last changed and writes them to `bloody.dates`, for builds where there is no Git history.
[When to use it](../seo.md#dates).

## Exit status

| Status | Means |
|---|---|
| `0` | All went well |
| `1` | Something is wrong with the site, or it could not be written or served |
| `2` | The command or an option was not understood |

## new

Writes a site to a folder that is new or empty: `bloody.json`, three pages, a `README.md`, a `.gitignore`, and an
`AGENTS.md` that tells coding agents how to work on the site. It needs no network.

| Option | What it does |
|---|---|
| `--title TEXT` | The site's title. Without it, one is made of the folder's name |
| `--template NAME` | Starts with the pages of an example in place of those three: `library`, `api` for an HTTP API, `handbook` for a team, or `languages` for a site in more than one. [What they look like](/templates) |
| `--blood` | Writes a program in Blood in place of `bloody.json`, as [`new.blood`](#newblood) does. It takes the options `--repository` and `--from` of that one |

## migrate

Reads docs that were written for another tool, and writes them as a site into a new folder: `bloody migrate my-docs` writes to `my-docs-bloody`, and
`bloody migrate my-docs elsewhere` to a folder that you name, which has to be new or empty. It changes nothing in the old folder and needs no network.
[Move to Bloody](../migrate.md) says what it does for each tool.

| Option | What it does |
|---|---|
| `--from TOOL` | The tool, when it is not found out: `fumadocs`, `docusaurus`, `mintlify`, `nextra`, `starlight`, `vitepress`, `mkdocs`, `gitbook` or `markdown` |
| `--title TEXT` | The site's title, in place of the one it has |

The exit status is `0` also when places are left to do. They are in the `MIGRATION.md` that it writes, and marked in the pages.

## eject

Turns `bloody.json` into the program in Blood that writes the same site: see [A site in Blood](../site-in-blood.md#from-a-site-you-have).
It writes `main.blood` and `package.blood`, fetches the packages, and then deletes `bloody.json`. When there is a `main.blood` or a
`package.blood` already, it writes nothing.

## schema

Prints the JSON Schema of `bloody.json`, the one at `https://bloodydocs.com/bloody.schema.json`, for an editor without a network.

## new.blood

One file that starts a site. It is a program that needs nothing but Blood, and Blood runs it without a project around it.
[Read it](https://github.com/madster456/bloody/blob/v0.3.4/new.blood) before you run it: it writes a site to a folder that is new
or empty, runs `blood pkg lock` there to fetch Bloody, and writes nowhere else.

```console
$ curl -fsSLO https://raw.githubusercontent.com/madster456/bloody/v0.3.4/new.blood
$ blood new.blood --help
usage: blood new.blood <folder> [options]

Writes a docs site into <folder>, which has to be new or empty: a program that is the site, its
first pages, and a package.blood that takes Bloody from Git.

options:
  --title TEXT      the site's title (default: the folder's name)
  --repository URL  the Git repository to take Bloody from, such as a fork
  --from FOLDER     copy Bloody's packages out of this checkout into the site instead, where you
                    can change them
```

The address names a release, and the site gets the packages of that release. In a checkout of Bloody, this is the same program:

```sh
blood run bloody.cli.main -- new --blood ../my-docs
```

:::note[In a folder with Blood code]
Blood compiles every `.blood` file of a project, so do not leave `new.blood` in one. Save it elsewhere, with
`curl -fsSL -o /tmp/new.blood` and the address, and run `blood /tmp/new.blood docs`.
:::

### When the packages cannot be fetched

The site is written first, so nothing is lost. What Blood says is above the last lines, and `blood pkg lock` in the site's folder
tries again.

| Blood says | Do this |
|---|---|
| `Could not resolve host` | Connect to the network |
| `Git revision 'refs/tags/...' not found` | Look for a typing error in `--repository`, or whether that fork has the release's tag |
| `toolchain 0.0.26 is not installed` | Install that version with `blood toolchain install`. In a terminal, Blood offers to do it for you |

## Scripts

These are in the `scripts` folder of the repository. They work on the project they are run in, so you can leave them in a checkout:

```sh
git clone --branch v0.3.4 https://github.com/madster456/bloody ../bloody
../bloody/scripts/ui-views.sh docs
```

| Script | What it does |
|---|---|
| `scripts/ui-views.sh docs` | Compiles the [live views](../writing/live-views.md) of the site in the folder `docs`, or `.` for the one you are in |
| `scripts/reference.sh docs` | Captures your code for [the API reference](../blood-code.md) |
| `scripts/wsl.sh COMMAND` | On Windows, runs a command on a copy of the project inside WSL |
