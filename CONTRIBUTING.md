# Working on Bloody

This repository holds the framework, and [bloodydocs.com](https://bloodydocs.com), which is built with it. The site is the quickest
way to see a change:

```sh
cd site
blood run site.main -- dev
```

Every page that shows a live view asks for the compiled one. Compile them first, and again after a change in
`site/ui`:

```sh
scripts/ui-views.sh site
```

That needs `wasm-ld` too, which comes with LLVM's linker, `lld`. The other pages work without it.

| Path | What it is |
|---|---|
| `packages/bloody` | The headless core: content, Markdown, search, the dev server, the build |
| `packages/ui` | The docs UI: `layouts`, `components`, `styles` and `scripts`, and the options of the theme |
| `packages/reference` | API pages from Blood code |
| `packages/openapi` | API pages from an OpenAPI file |
| `packages/otel` | Traces, metrics and logs of a site at work, for an OpenTelemetry collector |
| `packages/migrate` | `bloody migrate`: reads the docs of other tools and writes ours. `site/migrate` runs it in the browser |
| `packages/templates` | The sites that `bloody new --template` starts with |
| `packages/cli` | `new.blood`, the program that starts a site, and the files it writes |
| `new.blood` | A copy of `packages/cli/new.blood`, at a short address |
| `site` | bloodydocs.com: `main.blood`, the home page, its own components |
| `examples/own-ui` | A docs UI in one file, on the core alone |
| `examples/telemetry` | The smallest site with `bloody.otel`, for its tests |
| `site/content/docs` | The pages: `(guide)`, `ui` and `headless`. The API pages are made from `site/reference` |
| `site/ui` | The live views, one Blood file each |
| `site/reference` | What `scripts/reference.sh` captured, and the plan for it |
| `skills/bloody` | What an agent reads to write docs with Bloody. bloodydocs.com hands it out |
| `scripts` | What the tables below name |

## On Windows

Use WSL. It reads a Windows drive slowly, so `scripts/wsl.sh` copies the project into WSL, runs a command on the
copy, and brings back `package.lock` and captured API files. It needs `rsync` and Blood inside WSL. From PowerShell,
in this folder:

```powershell
wsl -d Ubuntu -- bash scripts/wsl.sh blood test
wsl -d Ubuntu -- bash scripts/wsl.sh bash scripts/ui-views.sh site
wsl -d Ubuntu -- env BLOODY_CD=site bash scripts/wsl.sh blood run site.main -- dev
```

The server shows the copy. After an edit on the Windows side, run the script again. A built site is in the copy too,
at `~/.cache/bloody/<name of this folder>/site/out`.

## Tests

| Command | What it checks |
|---|---|
| `blood check`, `blood test`, `blood lint` | The packages and the site's own code |
| `cd site && blood run site.main -- check` | Every page: links, pictures, components, settings. Compile the live views first |
| `scripts/check-examples.sh` | That the Blood examples in the pages compile, pass their tests and print what the page says |
| `scripts/otel-test.sh` | What `bloody.otel` sends, against a collector that is strict about the protocol. Needs Python 3 |
| `scripts/settings-test.sh` | The program `bloody` from `new` to `build`, and that `eject` changes no file of a site. Needs Python 3 and curl |
| `python3 scripts/skill-test.py` | That `skills/bloody` and the `AGENTS.md` of a new site fit the program: every example, command, component and setting. Needs Python 3 |
| `scripts/release.sh` | That the ready-made program builds, makes and serves a new site, and on Linux runs in a system with nothing else in it. Leaves it in `out/release`. Needs curl |
| `scripts/install-test.sh` | That `site/public/install.sh` installs what `release.sh` left, and nothing that was changed on the way |
| `scripts/new-test.sh` | That a stranger can start a site: from a tagged copy of this folder, with empty caches |
| `scripts/changelog.sh` | That `CHANGELOG.md` is in order. Lists the commits to the packages that came after its last change |
| `scripts/version.sh` | That every file names the same release and the same Blood |
| `scripts/reference.sh --check site` | That the captured API files match the code |
| `python3 scripts/serve-test.py PROGRAM site/out` | `serve` over the network: with callers that are slow, broken or up to no good, with few open files, and alone in an empty system. Needs Python 3 |
| `node scripts/repositories.mjs` | Renews the list of repositories that `/repos` searches, from GitHub. It is part of a release |
| `node scripts/hosting-test.mjs site/out RULES` | What `hosting` writes for Vercel, Cloudflare Pages and Netlify, with stand-ins for the hosts. With the address of a site in place of both, that site |
| `scripts/templates.sh FOLDER` | A site of every template, built. `node scripts/template-pictures.mjs FOLDER` takes the pictures on `/templates` from there, and needs Chrome |
| `node scripts/migrate-test.mjs` | What is behind `/tools/migrate`, which `scripts/migrate.sh` compiles first. With the folder of a project, how long that one takes |
| `node scripts/search-test.mjs` | The part of search that runs in the browser |
| `node --test site/functions/tests/*.test.mjs` | The server functions behind the tools under `/tools` and the addresses under `/github.com`: what they may ask, their limits, and what they find. All of it on your own computer. The docs of repositories need the engine that `scripts/repos.sh` compiles |
| `node scripts/dev-test.mjs http://localhost:3000/docs [<its file>]` | How a running dev server treats slow and idle connections and, with the file of the page, how it tells an open page of edits |

Only the last three need Node.js. One workflow runs on a server: `.github/workflows/program-mac.yml` builds and tries the program for the
Mac, at a tag or when somebody starts it. The rest runs where you do.

## Before you open a pull request

- `blood check`, `blood test` and the site's own `check` pass.
- A feature or a fix has a test beside it, in the `_tests.blood` file of what it changes.
- A change to a public name or its comment needs `scripts/reference.sh site`, which writes the API pages again.
- A change that an author or a reader can see has a sentence in `site/content/docs`.
- The same change has a line under `Unreleased` in [CHANGELOG.md](CHANGELOG.md), in the words of someone who uses Bloody. Say what they
  have to do when a site must change. A fault that no release had needs no line.
- After a change to `packages/cli/new.blood`, copy it to `new.blood`.

[Releasing Bloody](RELEASING.md) has the steps of a release.
