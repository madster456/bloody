# Third-party notices

Bloody is under the [MIT License](LICENSE). It also holds work by others, and builds programs from work by others. This file
says what, where it is, and under which license.

## In this repository

### Blood

Copyright (c) 2026 Anomaly. [MIT License](#mit-license). <https://github.com/anomalyco/blood>

Parts of this repository and its history come from Blood:

- `scripts/wasm/frame.html`, and the Blood file `frame` beside it, follow Blood's `tools/ui-preview`.
- `site/public/art/field.wgsl` and `site/public/art/horizon.wgsl` are written by Blood's `shader` package, which puts code of its
  own before ours.
- Earlier commits hold guides to the Blood language and its libraries that were adapted from Blood's documentation.

### Octicons

Copyright (c) 2026 GitHub Inc. [MIT License](#mit-license). <https://github.com/primer/octicons>

The icon `github` in `packages/bloody/icon.blood` is the 16 pixel `mark-github`, at 95 percent of its size. It is a trademark of GitHub, and
Bloody uses it for links to GitHub only. The other icons are drawn for Bloody.

### Geist and Geist Mono

Copyright 2026 The Geist Project Authors. SIL Open Font License 1.1, in
[`site/public/fonts/OFL.txt`](site/public/fonts/OFL.txt). <https://github.com/vercel/geist-font>

The words in `site/logo/word.blood`, and in the pictures made from them, are set in Geist and kept as outlines.

`site/public/fonts` has both, unchanged. They are for bloodydocs.com. A site made with `new.blood` has no font files.

`packages/bloody/card_letters.blood` has 397 letters of Geist at the weight 500, for the pictures in link previews of sites that name no
typeface. They are in every program made with Bloody, as outlines in a form of their own.

### Redaction 50

Copyright 2019 The Redaction Project Authors. SIL Open Font License 1.1, in
[`site/public/fonts/Redaction50-OFL.txt`](site/public/fonts/Redaction50-OFL.txt). <https://github.com/jeremymickel/Redaction>

`site/public/fonts/Redaction50.woff2` is the Latin part of the regular weight, as Fontsource has it, unchanged. It is for the headline
of bloodydocs.com. The name in `site/logo/cells.blood`, and in the pictures `name.png` and `name-small.png`, is set in the bold weight.

## Fetched when you build

These packages are not in this repository. Blood fetches them from its own, at the commit in `package.lock`, and compiles them into the
programs you build. All are Copyright (c) 2026 Anomaly, under the [MIT License](#mit-license).

| Used by | Packages |
|---|---|
| `bloody` | `brotli`, `md`, `svg`, `syntax`, and through them `ansi`, `color`, `html` and `xml` |
| `bloody.ui` | `color`, `mermaid`, and through them `xml` |
| `bloody.openapi` | `yaml` |
| `bloody.otel` | `http`, `otel`, and through them `proto`, `schedule`, `tls` and others of Blood's own |
| The program that draws our pictures, in `site/art` | `shader`, `image`, `color`, `svg`, and through it `xml` |
| Live views | `ui`, `ui.tokens`, `ui.web` and what they need |

Blood itself holds and follows work by others, in its standard library too, such as the data tables of Unicode. Its
[own notices](https://github.com/anomalyco/blood/blob/HEAD/THIRD-PARTY-NOTICES.md) list all of it. They matter to you when you give
others a program that Blood compiled, or publish a site with live views, which are such programs.

On Linux, the program that `scripts/release.sh` builds also holds the GNU C Library, under the GNU Lesser General Public License 2.1 or
later. The script and this repository are all it takes to link the program with another version of that library.

## MIT License

This text applies to each work above that is marked "MIT License", with the copyright line given there.

> Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the
> "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish,
> distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to
> the following conditions:
>
> The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
> MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR
> ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH
> THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
