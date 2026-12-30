---
title: Documenting Blood code
description: Make API pages from the comments and signatures in your code, show a type's fields on any page, and keep examples true.
icon: hash
---

If your project is a Blood library, much of its reference is written already, in the `///` comments.
[An example](/blood-documentation-generator) shows what becomes of one. Bloody has four ways to use your code in the docs:

| To show | Use |
|---|---|
| Every type and function | [API pages](#api-pages), made from comments and signatures |
| The fields of one type, in the middle of a guide | [`::type`](#a-type-on-any-page) |
| A piece of a file | [`::include`](./writing/includes.md#include-code), with a region of that file |
| A user interface that runs in the page | [A live view](./writing/live-views.md) |

## API pages

The package `bloody.reference` makes one page for each topic you choose. It has every type and function with its comment, what it
needs, how it can fail, and a link to its line in the source. [The API of Bloody](/docs/api) is made by it, and
`site/reference/plan.json` in the repository is the plan behind it.

It works in two steps. A script asks the compiler what your packages declare, and saves that as JSON files, which you commit. The
site draws pages from those files, so building it needs neither the compiler nor your code.

:::steps
### Get the script

It is in the repository of Bloody, and works on the project it is run in. A checkout beside yours will do:

```sh
git clone --branch v0.3.3 https://github.com/madster456/bloody ../bloody
```

The script runs the package `bloody.reference`, and later the site draws with it. In the site's folder, add it:

```sh
blood pkg add github:madster456/bloody@v0.3.3 --path packages/reference \
  --name bloody.reference --caps Clock,Env,Fs,Net,Process,Stdio
```

The site can be a project of its own, such as the folder `docs` of the library it documents. It does not have to depend on your code.

### Plan the pages

`reference/plan.json`, in the site's folder, states which pages there are and what is on each.

```json title="docs/reference/plan.json"
{
  "title": "API",
  "description": "Every type and function of Tidy.",
  "origins": [
    {
      "name": "tidy",
      "here": true,
      "url": "https://github.com/you/tidy/blob/main/",
      "packages": ["tidy"]
    }
  ],
  "sections": [
    {
      "title": "Library",
      "groups": [
        {
          "topics": [
            {
              "path": "rules",
              "title": "Rules",
              "names": ["tidy.Rule", "tidy.folder_for"]
            },
            { "path": "errors", "title": "Errors", "names": ["tidy.Trouble"] }
          ]
        }
      ]
    }
  ]
}
```

A name brings everything under it: `tidy.Rule` its fields and its methods, and `tidy` the whole package.

A topic with the title of another page, such as `Search`, can have a `search_title` for search engines and link previews.

### Capture your code

In your project's folder, with the name of the site's:

```console
$ ../bloody/scripts/reference.sh docs
reference: wrote docs/capture.blood, the program that reads the code; commit it
reference: tidy: 3 public names, 0 of them on no page
reference: 3 declarations on 2 pages
reference: wrote errors.json, rules.json
```

With `--left` it lists the public names that are on no page.

### Draw the pages

Hand what the package makes to the site:

```blood title="docs/main.blood" deps=bloody
namespace docs

pub fn main() -> u8 needs { bloody.System } {
    let site = bloody.Site {
        title: "Tidy",
        theme: bloody.ui.theme(),
    }
    let reference = bloody.reference.load("reference", "/docs/reference")
    site.files = reference.files("reference")
    site.components = reference.components()
    site.theme.script.push(bloody.reference.SCRIPT)
    site.style.push(bloody.reference.STYLE)
    bloody.run(site)
}
```

`"reference"` is the folder with the plan in the call of `load`, and the folder in the content in that of `files`. The address goes
with the second. Name the folder in `meta.json`, or leave it to `"..."`.
:::

### In another language

Your comments are shown as they are. The headings and marks around them are in `Labels`. Set those before the calls of `files` and
`components`, which use them:

```blood title="docs/main.blood" deps=bloody
namespace docs

pub fn main() -> u8 needs { bloody.System } {
    let site = bloody.Site { title: "Tidy", theme: bloody.ui.theme(), lang: "de" }
    let reference = bloody.reference.load("reference", "/docs/reference")
    reference.labels = bloody.reference.Labels { types: "Typen", functions: "Funktionen", fields: "Felder" }
    site.files = reference.files("reference")
    site.components = reference.components()
    site.theme.script.push(bloody.reference.SCRIPT)
    site.style.push(bloody.reference.STYLE)
    bloody.run(site)
}
```

### Keep them up to date

Run the script again when the code changes. `--check` writes nothing, and fails when the saved files do not match the code, which
is a job for your tests:

```console
$ ../bloody/scripts/reference.sh --check docs
reference: tidy: 3 public names, 0 of them on no page
reference: 3 declarations on 2 pages
reference: rules.json no longer matches the code
reference: run scripts/reference.sh docs and commit what it writes
```

### Code in another place

An origin without `here` is code outside this project. The script captures it when you say where it is, as
`../bloody/scripts/reference.sh docs plotlib=../plotlib`, and otherwise leaves its files as they are.

The plan's settings are the fields of [`Plan`, `Section`, `Group` and
`Topic`](/docs/api/reference).

## A type on any page

`::type` shows the fields of a type, the cases of an enum or the functions of a service, with their comments. It knows every type that is
in the plan.

:::demo
::type[bloody.Link]{only="text, url, icon"}
:::

| Setting | What it does |
|---|---|
| `only="text, url"` | Shows these fields |
| `skip="items"` | Shows all but these |
| `doc` | Adds the comment of the type itself |

[`:::fields`](../ui/components/fields.md) looks similar, and takes the fields from the page's own text. Use it for what is
not a Blood type.

## Examples that keep working

An example that is typed into a page can stop compiling without anyone noticing. Put it into a test of your package, between two
`#region` comments, and [include that region](./writing/includes.md#include-code). `blood test` then runs what the page shows.
