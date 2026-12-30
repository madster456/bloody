---
title: OpenAPI
description: Make pages about an HTTP API from the file that describes it.
icon: globe
keywords: [swagger, rest api]
---

`bloody.openapi` reads an OpenAPI file and gives each operation a page. The page has its parameters, its body and its answers as
rows that open, and beside them the request as code and an example of each answer.

Two examples are part of this site:

- [Shelter API](shelter/index.md) has a page for each operation.
- [Files of this site](this-site/index.md) has one page for all of its operations, and a panel that sends the request.

## With a `bloody.json`

Name the file, seen from the folder with `bloody.json`:

```json title="bloody.json"
{ "openapi": "openapi/tidy.yaml" }
```

The pages are at `/docs/api`. [`openapi`](../reference/settings.md#openapi) takes an object with the options below too, or a list for several
APIs. The steps after the first are for [a site in Blood](../site-in-blood.md).

## Add an API

:::steps
### Save the file

It can be JSON or YAML, of OpenAPI 3.0 or 3.1. This one is enough to begin with:

```yaml title="docs/openapi/tidy.yaml"
openapi: 3.1.0
info:
  title: Tidy API
  version: 1.0.0
servers:
  - url: https://api.example.com/v1
paths:
  /rules:
    get:
      operationId: listRules
      tags: [rules]
      summary: List rules
      responses:
        "200":
          description: Every rule, in the order they are tried.
```

### Add the package

In the site's folder, the one with its `package.blood`:

```sh
blood pkg add github:madster456/bloody@v0.3.3 --path packages/openapi \
  --name bloody.openapi --caps Clock,Env,Fs,Net,Process,Stdio
```

`--caps` is the access it gets, and is that of the framework, which reads and serves files. If your site has
[a copy of the packages](../site-in-blood.md#change-the-framework-itself), the package is in `packages/openapi` already. Add
`Dep { name: "bloody.openapi", caps: [.Clock, .Env, .Fs, .Net, .Process, .Stdio] }` to `deps`, and run `blood pkg lock`.

### Call `add` before `run`

```blood title="docs/main.blood" deps=bloody
namespace docs

pub fn main() -> u8 needs { bloody.System } {
    let site = bloody.Site {
        title: "Tidy",
        theme: bloody.ui.theme(),
    }
    bloody.openapi.add(mut site, "openapi/tidy.yaml", "api", bloody.openapi.Options {})
    bloody.run(site)
}
```

The first text is the file, seen from where the program runs. The second is the folder of the content that the pages go in. Here they are at
`/docs/api`. No files are written there.

### Put it in the sidebar

A new site shows the folder by itself, because its `meta.json` ends with `"..."`. In a list without that, name it:

```json title="docs/content/docs/meta.json"
{
  "pages": ["index", "install", "api"]
}
```
:::

Build the program again, and start it. The file is read once, when the program starts: after a change to it, stop `dev` and start it again.

For a second API, call `add` again with another file and another folder.

## From the file to the pages

| In the file | On the site |
|---|---|
| `info` and `servers` | The first page, `/docs/api`, with a list of the operations |
| `tags` | A folder for each. An API with a single tag goes without. `x-displayName` names it |
| `summary` | The title of the operation's page |
| `operationId` | Its address: `listRules` is at `/docs/api/list-rules`. Without one, the address is made from the method and the path |
| `description` | Text, as Markdown |
| `example` and `examples` | The example request and answers. Without them, the values are made from the schema |
| `x-codeSamples` | Your own code for a request, in place of ours in the same language |
| `deprecated` | A mark on the operation or the field |

The pages are like any others: they are in `llms.txt`, they can be copied as Markdown, and a page beside the folder links to one as
`./api/list-rules.md`.

The description itself is published too, as JSON, for programs that make a client from it and for agents: the one of the API at `/docs/api` is at
`/docs/api.json`. The first page links to it, and so do `llms.txt` and `/.well-known/api-catalog`. Settings of your own in the file, whose names start with `x-`,
are left out, but for those that the pages show. With `publish: false`, it is not published.

## Settings

The last argument of `add` takes these:

::type[bloody.openapi.Options]

### One page for each tag

A small API reads better on a few pages. `per: .Tag` puts all operations of a tag on one, under one another:

```blood deps=bloody
let options = bloody.openapi.Options { per: .Tag, samples: ["curl", "blood"] }
```

### Keep it below the guides in search

A big API has many pages with the same few words. With `tags: ["reference"]`, search [ranks them below the
guides](../writing/search.md#pages-that-are-looked-up):

```blood deps=bloody
let options = bloody.openapi.Options { tags: ["reference"] }
```

## Let readers try it [#let-readers-send-requests]

`playground: true` adds a "Try it" button to each operation. It opens a form that has the examples of the file in it, and it sends
nothing until the reader presses Send. [Try one](this-site/index.md).

The request goes from the reader's browser straight to your API. There is no server of ours or yours between them, which has three
consequences:

- **The API has to allow it.** It must answer with the header `Access-Control-Allow-Origin` and the address of your site, and for most
  requests allow the method and the headers too. Otherwise the browser keeps the answer to itself, and the panel says so.
- **Cookies cannot be sent.** A page cannot set them for another site, so an API that lets callers in by a cookie cannot be tried here.
- **Nothing is stored.** Tokens and passwords stay in the page, and are gone when the reader leaves it.

The request is a real one. If your API has a test server, name that one in `server`.

## When something is wrong with the file

`check` and `build` stop, and say what it is:

```console
$ blood run -- check
bloody: content/docs/api/index.md: openapi/tidy.yaml: The file is not YAML: unterminated flow collection in line 3.
```

In `dev`, the API's first page shows the same. The file named first is the page that would have been made, and the second is yours. It is
also a problem when the file is missing, has no operations, or is of version 2, which was called Swagger. A converter can bring that one up
to date.

A `$ref` to another file is not followed. Make one file of them first, with a bundler such as `redocly bundle`.

## In another language

The file's texts are shown as they are. The words around them are in `Labels`, and those of the panel in its `panel`:

```blood deps=bloody
let options = bloody.openapi.Options {
    labels: bloody.openapi.Labels {
        responses: "Antworten",
        request_body: "Inhalt der Anfrage",
        panel: bloody.openapi.PanelLabels { try_it: "Ausprobieren", send: "Senden" },
    },
}
```

On a site [in several languages](../writing/languages.md#translate-the-site), call `add` once for each, with the language before the folder:
`"api"` for the first, and `"de/api"` for German.

## What there is not

- No proxy for the panel. An API that does not allow your site cannot be tried from it.
- No GraphQL, AsyncAPI or gRPC.
- No reload when the file changes.
