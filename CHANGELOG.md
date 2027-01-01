# Changelog

What changed in each release of Bloody, for people who write docs with it or build on its packages. A site stays on
its release until you move it to another one.

## Unreleased

Nothing yet.

## 0.3.4 - 2027-01-01

[All commits since 0.3.3](https://github.com/madster456/bloody/compare/v0.3.3...v0.3.4)

### Added

- [Docs for any repository](https://bloodydocs.com/repos): search the repositories about Blood, or put `bloodydocs.com/` before the address
  of any public one on GitHub, and read its docs as a site, such as `bloodydocs.com/github.com/orhun/batatui`. A repository with docs for Bloody keeps its colors, its logo
  and its menu, those of nine other tools keep their sidebar, and any other is shown with its README and its folder of docs.
  [Docs for your repository](https://bloodydocs.com/docs/your-repository) tells owners how to give theirs a look of its own.
- For programs that show pages by people they do not know: `Site.guarded` in Blood renders a site without what could act in it, such as
  scripts, forms, and styles outside of the text. `bloody.html.clean` does so for a piece of HTML, `bloody.html.clean_svg` for a
  drawing, and `bloody.settings.make_guarded` for a `bloody.json` with its pages.
- A [playground](https://bloodydocs.com/docs/openapi#let-readers-send-requests) for APIs, in place of the "Try it" panel: a form for the whole request with lists, files, forms to choose from and
  JSON. It opens in the page, under the address. The page's own code follows what is typed, and the answer with its headers comes where
  the example of one was. It loads when a reader opens it.
- `proxy` in `openapi`, `Options.proxy` in Blood: an address of your own that requests of the playground go through, for an API that does not
  let a site call it.
- The fields of a body in the pages of an API can be copied as TypeScript, and filtered by name when there are many.
- `migrate.Options.online` lets links and pictures lead to where a project is online, in place of copies, and `migrate.Options.readme` makes
  the README the first page where the docs have none.
- `Server.begin` answers where readers of the docs begin: at the first page in the sidebar when the first page of all is a front page.

### Changed

- The playground of an API is on, where the "Try it" panel was off. `"playground": false` in `openapi` turns it off, which is right for an API
  that readers should not call from your docs. It sends nothing until somebody presses Send.
- The pages of an API have a new look: the request in a bar with its address to copy, limits and examples of a field as small tags, methods
  in their colors in the lists and the sidebar, and every example in one kind of box.
- In `PanelLabels`, `list_hint` and `object_hint` are gone. There are new words, such as `add`, `remove` and `clear`.

### Fixed

- A page that stays open while you publish a new version no longer mixes the two. The search opens on the new page then, with what was typed, and
  so does the next page that a reader goes to when only the styles have changed.
- An apostrophe in a list at the top of a page, such as `keywords: [the team's work, notes]`, no longer stops the build.
- A build no longer breaks off at a type in `:::fields` that has letters outside of English, at a relation in an `erDiagram` that ends in
  one, or at one in the braces of a component that AsciiDoc calls.
- `bloody migrate` no longer breaks off at brackets, tags, scripts or drawings that are never closed, or at a `%` before other letters. In
  pages of GitBook, `{% … %}` in code stays as it is written.
- `bloody migrate` calls a page without a title `Changelog` when its file is `CHANGELOG.md`.

## 0.3.3 - 2026-12-30

[All commits since 0.3.2](https://github.com/madster456/bloody/compare/v0.3.2...v0.3.3)

### Added

- `footerHtml` in `bloody.json`, `Site.footer_html` in Blood: a footer in HTML, for a line with a link or a mark in it. It takes the place
  of `footer`, which stays text, and each language can have its own ([#1](https://github.com/madster456/bloody/pull/1), thanks to [@atticusofsparta](https://github.com/atticusofsparta)).
- `systemTheme: false` in `theme`, `Options.system_theme` in Blood: a theme switch with light and dark alone. A page still follows the
  reader's system until they choose ([#2](https://github.com/madster456/bloody/pull/2), thanks to [@atticusofsparta](https://github.com/atticusofsparta)).
- `languageName: true` in `theme`, `Options.language_name` in Blood: the button of the language menu says which language the page is in,
  beside its icon ([#2](https://github.com/madster456/bloody/pull/2), thanks to [@atticusofsparta](https://github.com/atticusofsparta)).

### Changed

- On a host that has only files, such as GitHub Pages, a redirect with `/*` now works for every address that it leads to an address of the
  site from: a build writes a page there, as it does for single addresses. Before, such a host answered `404`
  ([#3](https://github.com/madster456/bloody/pull/3), thanks to [@atticusofsparta](https://github.com/atticusofsparta)).
- For a site on GitLab Pages, or on Netlify without `bloody hosting netlify-redirects`, that has such redirects: those addresses now answer
  with that page in place of a `301`, as single ones do, because both hosts take a file before a rule. On Netlify, write the rules for the
  host to have the `301`.

## 0.3.2 - 2026-12-30

[All commits since 0.3.1](https://github.com/madster456/bloody/compare/v0.3.1...v0.3.2)

### Added

- **`bloody migrate FOLDER`** moves the docs of another tool to Bloody, into a new folder: Docusaurus, Mintlify, Fumadocs,
  Nextra, Starlight, VitePress, MkDocs with Material, GitBook, mdBook, and any other folder of Markdown. It translates
  pages and their components, the sidebar, the settings, versions, languages and redirects, and keeps addresses and the ids
  of headings. It never changes the old folder. What it cannot translate is marked in the page and listed in a
  `MIGRATION.md`, with file and line. [The guide](https://bloodydocs.com/docs/migrate) has a part for each tool, and
  [a page](https://bloodydocs.com/tools/migrate) does the same in the browser, without an upload.
- Not moved by it: components of your own, in React, Vue or Python. Settings that code works out are named and not run.
  Pages in AsciiDoc are copied as they are, since Bloody reads them, and a book made with Antora is not moved.
- **`bloody new my-docs --template NAME`** starts from an example: `library`, `api` for an HTTP API with OpenAPI,
  `handbook` for a team, or `languages` for a site in English, German and Spanish.
  [What they look like](https://bloodydocs.com/templates).
- `short` at the top of a page: its name in the sidebar, when the title is too long there.
- For sites in Blood: a `Route` with `markdown`, a function that says in Markdown what the page shows, is found by search,
  after the pages of the docs. It has a `.md` address, and `llms.txt` and the MCP server name it. `updated` is its day in the
  sitemap.
- `bloody.markdown.slug`: the id that a heading gets.

### Changed

- The footer of the docs UI lists the links of a menu too, in a list of their own. Before, a page that was only in a menu
  was in no footer.
- The program is about 1.4 MB larger, 0.7 MB packed: the part that migrates, and the templates.

## 0.3.1 - 2026-12-30

[All commits since 0.3.0](https://github.com/madster456/bloody/compare/v0.3.0...v0.3.1)

### Added

**AsciiDoc**

- **Pages in AsciiDoc.** Files that end in `.adoc` or `.asciidoc` are pages, beside Markdown ones or alone, with the
  same sidebar, search, components, checks, translations and Markdown for agents. Pages of both kinds link to each other
  by file. The engine reads the language itself, with tables, callouts, footnotes, conditions, formulas in AsciiMath and
  LaTeX, and `include::` for files in the site's folder. [The guide](https://bloodydocs.com/docs/writing/asciidoc) says
  what is read and what is not.
- Every component can be called from AsciiDoc: `[tabs]` above a block, `[tab,Linux]` above a part of it, `badge:[New]`
  in a line.
- `check` names what a page in AsciiDoc has that is not known or not read here, with its line: attributes, macros,
  styles, blocks that are never closed, and names of Antora.
- Colors for AsciiDoc in code blocks, as `asciidoc` or `adoc`.
- For your own UI: `bloody.ui.ASCIIDOC_STYLE`, and `bloody.markdown.render` reads AsciiDoc when `Options.file` ends in
  `.adoc`.

**Search engines and link previews**, with [a guide](https://bloodydocs.com/docs/seo)

- **A picture for link previews for every page,** drawn by the build: 1200 by 630, with the page's title, its folder,
  and the site's name, logo, colors and typeface. `cards` changes how they look or turns them off, and in a site in
  Blood `Cards.draw` makes them. A page's own `image` wins. They need `origin`. Titles in Arabic, Hebrew and the scripts
  of India have the site's picture and none of their own.
- **Redirects.** `redirects` in the settings is for one address or a whole folder with `*`, and `redirectFrom` at the
  top of a page for its old addresses. `serve`, `dev` and `preview` answer `308` or `307`, `hosting` writes rules for
  Vercel, Cloudflare Pages and Netlify, and other hosts get a page that leads on. `check` finds loops, chains, and those
  that lead nowhere.
- `crawlers`: `"training": false` keeps crawlers for AI training out of the site and lets search in, `"index": false` or
  `build --noindex` keeps a preview out of search, and rules for one crawler and lines of your own go into `robots.txt`.
- At the top of a page: `searchTitle`, `robots` (`nofollow`, `max-snippet:120` and the rest, also for a folder in
  `meta.json`), `canonical`, `imageAlt` and `structuredData`. For the site: `titleTemplate`, `trailingSlash`, `imageAlt`
  and `structuredData`.
- `check` has advice for search: titles and descriptions that are missing, repeated or too long, pages without a link,
  pictures without words, a second `h1`, no `origin`. `--strict` makes advice and notes count as errors, in `check` and
  `build`.
- `bloody dates` writes the day each page changed to a file, for builds in a container or without the Git history. The
  sitemap and "Last updated" then work there too.
- Structured data: `BreadcrumbList` on the pages in a folder, and `WebSite` with `Organization` on the home page.

**Agents**

- **MCP server and search on Vercel, Cloudflare Pages and Netlify:** `bloody hosting HOST --mcp` prints one function
  without packages that answers as `bloody serve` does. `"serve": { "online": true }` says that the site has it.
  `llms.txt`, the skill, each Markdown page and `/.well-known` then name it. For Cloudflare Pages and Netlify it is
  tested with a stand-in for the host only, and on Cloudflare's free plan, 10 ms of computing time can be too little for
  big sites.
- "Add to your coding agent" in the menu of a page, on a site with an MCP server: links for Cursor and VS Code, and
  commands to copy for Claude Code and Codex.
- `/.well-known/search?q=` answers a search as Markdown, for agents without MCP.
- `/.well-known/ai-catalog.json` lists what a site has for programs, `/.well-known/api-catalog` its APIs, and
  `/.well-known/mcp/server-card.json` describes the MCP server. `"catalogs": false` leaves the two lists out.
- OpenAPI: the description of an API is published as JSON at the address of its first page with `.json`.
  `publish: false` keeps it to yourself.
- `llms: false` at the top of a page leaves it out of `llms.txt`, and `llms: optional` lists it at the end, under
  "Optional", with older versions of the docs.
- Hosting rules: each page has a `Link` header that names `llms.txt`. The `<head>` of every page does too.

**The program**

- A program for Macs with Apple silicon and macOS 15 or newer, on the release 0.3.0 too: `install.sh` puts it there.

### Changed

- **Write the hosting files again** with `bloody hosting HOST` to get the redirects and the new headers, and on Netlify
  also `bloody hosting netlify-redirects > public/_redirects`. Netlify and hosts that only read `_redirects` answer
  `301` and `302`.
- The address of a folder without a page of its own, such as `/docs/guides`, and of the top of a site without a home
  page answer with a redirect in place of a page that leads on, wherever the host can.
- A page without a `description` tells search engines the start of its first paragraph, and no longer the site's
  description.
- `image` in the settings is for the home page, and for pages whose picture cannot be drawn.
- Link previews say the size of the picture and what it shows, the language, and the days of a page.
- A sitemap with more than 50,000 addresses is split. Pages that are copies of another are not in it.
- `llms.txt`: a page without a description has its first sentences beside its name, and APIs have a section.
- Markdown of a page: `::type` is the type as it is declared, with its comments, and no longer only its name. The
  Markdown of an API's operation says what its keys are for and has the examples of fields.
- `check` looks at links that stand inside `<code>` in what a component draws, too.
- For sites in Blood: `Site.hosting` takes the pages of the site as a second argument, for its redirects. `Theme` has
  `card_font` and `card_colors`. A component's `markdown` function is given whole addresses, and the text that its label
  names. Labels of your own language: `connect` and `copy_command` are new.
- A stylesheet of your own UI that has `PROSE_STYLE` needs `ASCIIDOC_STYLE` beside it for pages in AsciiDoc. The
  built-in themes have it.
- `packages/bloody` depends on two more of Blood's packages, `brotli` and `svg`.

### Fixed

- Markdown of a page: a link whose words go over two lines kept the path of the file and led nowhere.
- `get_doc` found no page whose address has letters other than English ones.
- `get_doc` refused addresses that `search_docs` names when they lead to a function or a setting in a reference, and not
  to a heading. It answers with the page.
- Hosting rules: `Accept: text/markdown` works at addresses that end in a version, such as `/docs/v1.2`.

## 0.3.0 - 2026-12-29

[All commits since 0.2.0](https://github.com/madster456/bloody/compare/v0.2.0...v0.3.0)

### Added

- **`bloody serve`** serves a built site in production, on a server of your own or alone in an empty container. It needs the folder that
  `build` wrote and nothing else. It answers with Markdown at a page's own address when a program asks for that, compresses, and ends in
  order when it is told to.
- **An MCP server** in it, at `/mcp` and `/api/mcp`, with which agents search, read and list the docs. `llms.txt` names it.
- `/api/search?q=words` in it answers a search as JSON.
- `serve` in `bloody.json`, and `Site.serve`, set or leave out these addresses.
- **Agents get Markdown at a page's own address** on Vercel, Cloudflare Pages and Netlify too, with the rules that `bloody hosting vercel`,
  `cloudflare` or `netlify` prints. Put them where it says. `bloody serve` needs none.
- **Skills.** Every site with an `origin` and a `description` has a `/skill.md`, which tells an agent what the docs are about and how to
  read them. `skills` names a folder of your own ones, which are published with the site for `npx skills add`. `docsSkill: false`, or
  `Site.docs_skill`, leaves out the first.
- **Folders and the home page as Markdown:** `/docs/guides.md` lists the pages of a folder, and `/index.md` those of the site.
- `404.md`, for programs that ask for Markdown that is not there. `serve`, `preview` and `dev` send it, and hosts with the rules above.
- `/.well-known/mcp.json` in `bloody serve`, with the address of the MCP server, for a site with an `origin`.
- Each page of the docs says what it is as JSON-LD. `publisher`, with `name`, `url` and `logo`, says whose it is.
- "List of all pages" in the menu beside "Copy page" leads to `llms.txt`.
- **A skill for writing docs with Bloody**, at `https://bloodydocs.com/skill.md` and in `skills/bloody` of the repository.
- `bloody new` writes an `AGENTS.md`, which tells coding agents how to work on the site.
- `bloody check --json` prints what it found for programs, with the file and the line.
- `--host` takes its address after a space too: `--host 0.0.0.0`.
- For programs of your own: `bloody.serve_built`, `bloody.serve_folder`, and `bloody.search.Library`, which answers whole questions.
- `lede` in the theme's options says what stands under the title of a page: its `description` as before, its first
  `paragraph`, or `none`. A page that opens with a sentence of its own no longer says it twice.
- The title of a page has an `id`, as headings do, so a link such as `/docs/install#install-and-update` from another docs tool still
  leads to it. A heading with the same one keeps it.
- The tokens `--bd-heading-weight` and `--bd-heading-tight`, for headings in a typeface of your own.
- Eleven icons: `apple`, `monitor`, `smartphone`, `panel-left`, `palette`, `puzzle`, `plug`, `life-buoy`, `settings`,
  `history` and `import`.
- Colors for AppleScript.
- `install.sh` knows Macs with Apple silicon and macOS 15 or newer, for releases that have a program for them. On another Mac it says
  what is missing.

### Changed

- A build writes `.bloody-site.json` to its folder, which `serve` reads. A static host does not need it.
- Links in the published Markdown are whole addresses and lead to Markdown. Each page of it names the list of all pages in its first lines.
- `llms.txt` says how long the text of all pages is. With more than 50,000 bytes it is split into a list for each folder, since agents cut
  off what is longer than they read at once.
- The address of a folder without a page has a preview of its own in chats, and names the page it leads to with a whole address.
- `check` names the right line for a link to a heading that is not on the page of a folder.
- A program that calls `bloody.run` from a function with its own list of services needs `std.sys.Signals` there too. With
  `needs { bloody.System }`, as new sites have it, nothing changes.
- The sitemap has the `date` of a page when neither Git nor `updated` tells when it changed, as in a container that
  builds the site.

### Fixed

- `:::fields` takes options of a command, such as `--dry-run: bool`, and names with capitals, such as `baseUrl`. It left them out without a
  word. A name that it cannot read is reported now, which can stop a build that lost a row before.
- The explanation of `math` in the schema shows both ways to write a formula.
- A table with long code in a cell stays inside the page. The code takes as many lines as it needs, and no longer
  squeezes the columns beside it. On a phone, a table with long text in three columns or more scrolls sideways.
- When a telemetry collector is too slow, the message names the limit that was set, and not a few milliseconds less.

## 0.2.0 - 2026-12-29

[All commits since 0.1.0](https://github.com/madster456/bloody/compare/v0.1.0...v0.2.0)

### Added

- **The program `bloody`.** It makes a site from Markdown and a settings file, `bloody.json`, with nothing to compile
  and no Blood to install. A site of 100 pages builds in less than a tenth of a second. Its commands are `new`, `dev`,
  `build`, `check`, `preview`, `eject` and `schema`.
- **`install.sh`** puts that program on Linux on x86-64, and in WSL, with one command. It checks the download first.
- **`bloody eject`** turns the settings into a program in Blood, for a site that needs components of its own. The
  built site stays the same.
- **A JSON Schema of `bloody.json`**, so that editors complete the settings and explain them. A mistake in the file is
  reported with its line and with what is allowed there.
- **OpenTelemetry.** The new package `bloody.otel` sends traces, metrics and logs of builds and of the dev server to a
  collector. The standard `OTEL_` variables switch it on, and without them nothing is sent. The program `bloody` has it
  built in.
- Search finds a word whose first letter is wrong, missing or swapped, such as `nistall`.
- For scripts of your own: `bloody.ui.in_place` and the attribute `data-bd-page` say that a script can follow a change
  of page. The event `bd-arrive` comes with new content, `bd-page` after every change of page, and `bd-heading` when the
  contents mark other headings. Fire `bd-arrive` yourself on what your script adds, and components in it work.
- `whole_assets`, or `"wholeAssets"` in `bloody.json`, keeps all styles and scripts on every page. The attribute
  `data-bd-whole` does it for one page.
- For themes and UIs of your own: `Theme.files`, `Theme.page_scripts`, `Theme.prefixes`, `Site.has_asset`,
  `bloody.first_styles`, `bloody.PAGE_SCRIPTS`, and `bloody.live_part`, which marks what `dev` can change in place.
- `bloody.Watch`, a service that is told what a build or the dev server does and when.
- `bloody.openapi.add_text` takes an OpenAPI file as text.

### Changed

These can ask for a change in your site:

- **`bloody.serve` and `bloody.preview` need `std.sys.Poll` too.** Only a program that calls one of them itself has to
  change, and only when it lists what it needs one by one: add `std.sys.Poll`, or write `needs { bloody.System }`. A
  site that calls `bloody.run`, as every site does that `new.blood` made, stays as it is.
- **A search box of your own:** `query` answers a promise, so write `await search.query(...)`. `load()` is optional, and
  `full` is gone. `query` also takes the `signal` of an `AbortController`.
- **A script that reads the search index itself:** `assets/search.json` is only a directory now, and the words and texts
  are in many small files under `assets/search/`. `search-text.json` and `search-more.json` are gone. This format can
  change again, so ask `bloodySearch`, or read the pages as Markdown.
- **An index made in Blood:** `Index.files()` answers all files to serve, in place of `Index.finish()` and
  `Index.text()`. `Index.new_brief()` is gone.
- **A script that adds HTML with components in it:** a built page has only the styles and scripts it uses. Fire
  `bd-arrive` on the new element. When no page of the site has that component, set `whole_assets` too. The browser's
  console names what was missing. Class names of your own always stay.
- **A script that sets up blocks when a page loads** has to listen for `bd-arrive` too, because in `dev` an edit no longer
  loads the page again.
- **A program that reads the sidebar from the HTML of built pages:** closed folders of a long sidebar are in one shared
  file now. Read `sitemap.xml` or `llms.txt` instead.

These do not:

- A click on a link to another page of the docs changes only the article. The sidebar, its open folders and its place
  stay. Sites with a script of their own, for counting visits for example, load each page as before, until the script
  has `data-bd-page`. So do the dock layout and browsers without the Navigation API.
- A page gets only the styles and scripts it uses. A typical one is about 34 kB instead of 56, and shows on a phone
  before the stylesheet has arrived.
- Search loads what a question needs: 10 to 30 kB of the index before the first result, where a site of 1,000 pages
  loaded 1.4 MB. On a slow connection that result comes in 0.7 seconds instead of 2.8. Results appear with their
  excerpts at once. The first letters of a word find guides before API pages.
- `dev` shows an edit in the open page as soon as the file is saved, and leaves the rest of the page as it was: where
  you scrolled to, what you opened and what you typed. It loads the page again when more than its text changed. On
  systems other than Linux, and in a Windows folder used from WSL, an edit takes a fraction of a second to show, and a
  new page about a second.
- `dev` and `preview` use no processor time while nothing happens. Only where the system does not tell of changes, such
  as in a Windows folder used from WSL, `dev` looks at the files while a page is open.
- Large sites build faster, and a single page of 100 MB needs less than half the memory.
- From a checkout, `blood run bloody.cli.main -- new` starts a site with a `bloody.json`. Add `--blood` for a site that
  is a program in Blood. `new.blood` starts such a site as before.

### Fixed

- When the stylesheet or the script of a page does not arrive, icons keep their size, all text shows and the menu works.
- Line numbers above 9999 have room beside the code.
- When a component names an address that the page has already, the second one gets a number, as headings do.

## 0.1.0 - 2026-12-29

The first release, for Blood 0.0.26.

### Added

- The headless core, `bloody`: content, Markdown, navigation, search, the dev server, `check` and the static build.
- The docs UI, `bloody.ui`: four layouts, light and dark, and components such as tabs, callouts, cards, steps, file
  trees and diagrams.
- API pages from Blood code with `bloody.reference`, and from an OpenAPI file with `bloody.openapi`.
- Sites in several languages and several versions.
- `llms.txt`, and every page as Markdown.
- `new.blood`, one file that starts a site.
