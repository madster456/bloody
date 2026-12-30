---
title: Live views
description: Run Blood's own ui components inside a page, so readers can use what the code draws.
icon: play
---

A live view is a small Blood program, written with Blood's `ui` package, that runs in the
page. The reader can click it, tab through it and watch it move. Use one where a picture of
an interface would do less than the interface itself.

:::demo
::ui[counter]{height=72}
:::

## Show a view

`::ui[name]` on a line of its own shows the view called `name`.

| Setting | Does |
|---|---|
| `height=200` | Sets the height in pixels. Without it a view is 240 tall. The reader can drag the lower edge |
| `title="A counter"` | The title over the view. Without it, the view's name |
| `source` | Shows the view's Blood source from the start. Without it a button does |
| `nosource` | Leaves out the source and its button |
| `theme=light` | Holds the view to one theme, `light` or `dark`. Without it the view [follows the page](#light-and-dark) |

The buttons over a view show its source, switch its theme and start it again.

A page that names a view the site lacks, or one that has not been compiled, shows the
problem where the view would be, and `build` stops.

## Write a view

A view is one Blood file in the site's `ui` folder. Its file name is the name pages call it
by. This is `ui/counter.blood`, running, with `source`:

::ui[counter]{height=72 title="A counter" source}

Every view has the same four parts, in `namespace preview`:

| Part | Is |
|---|---|
| `Model` | What the view remembers. Every field has a default, which is how the view starts |
| `Msg` | What can happen: one case for each thing the reader can do |
| `draw` | Declares what is on screen for a model. `ui.kit` holds the ready-made widgets |
| `on` | Changes the model when a message arrives |

The `ui` folder also holds `package.blood`. It names the packages the views are built with,
and it keeps the views out of the site's own program.

A view beside `package.blood` is compiled to a module of its own. The views in a folder there
share one module, which the browser fetches once. Pages call both by their file name alone, so
no two views may have the same one.

:::files
docs/
  main.blood
  ui/
    package.blood       What the views are built with
    counter.blood       A view
    checklist.blood     Another view
    kit/                Views that share a module
      button.blood
      dialog.blood
  .bloody/ui/         The compiled views
:::

```blood title="docs/ui/package.blood"
Package {
    name: "preview"
    deps: [
        Dep { name: "ui", source: .Blood, allow_ffi: true, allow_callbacks: ["blood_ui_live_relayout_cb"] }
        Dep { name: "ui.tokens", source: .Blood }
        Dep { name: "ui.web", source: .Blood }
    ]
    ffi: Ffi { symbols: ["open_surface", "close_surface", "theme_surface", "step_surface", "edit_surface", "read_surface_*"] }
}
```

## Light and dark

A view follows the page's theme when its `Model` has this field, which the page sets:

```blood nocheck
struct Model {
    theme: ui.tokens.Theme = .Dark
}
```

`draw` hands it to the widgets:

```blood nocheck
ui.kit.button(mut v, "add", "Add one", ui.kit.ButtonStyle { kind: .Primary }, s.theme, Msg.Add)
```

The view changes with the page and keeps its state. A view without the field is drawn on a dark
ground in both themes, and has no button to switch it.

## Compile the views

Views are compiled to WebAssembly by a script, apart from the site itself. The script is in the repository of Bloody, and works on the
project it is run in. With a checkout beside yours, and your site in the folder `docs`:

```sh
git clone --branch v0.3.3 https://github.com/madster456/bloody ../bloody
../bloody/scripts/ui-views.sh docs
```

In the site's own folder, write `.` instead of `docs`.

It compiles what changed and writes the result to `.bloody/ui` in the site's
folder. `build` copies that into the built site, and `dev` serves it and reloads the page
when a view is compiled again.

It needs `wasm-ld`, which is in LLVM's linker, `lld`: `sudo apt install lld` on Ubuntu, `brew install llvm lld` on
macOS. We have tried version 18 of `lld` and Clang, and none older. The first run fetches Blood's `ui` packages.

## What the reader gets

- **Blood draws the view.** It uses WebGPU where the browser has it and a 2D canvas where it
  does not.
- **Every control is also an HTML button.** The keyboard and screen readers reach it like any
  other.
- **A view loads when the reader scrolls near it.** A module with one view is about 590 KB,
  or 225 KB compressed. A folder of 30 views shares one of 860 KB, or 325 KB
  compressed. All views on a site share one host of 180 KB, or 50 KB compressed.
- **Without JavaScript** the page says the example needs it. The rest of the page reads as
  usual.

## Limits

- A view is drawn, so its words are not text in the page: they cannot be selected, found
  with the browser's search, or found by the site's search. Keep prose and code in Markdown.
- Two views on a page do not share a model, even when they share a module.
- In a folder, write messages in full, `Msg.Add` and not `.Add`. The script renames them, so
  that the views can share one `Msg`. For the same reason `on` has one `match msg { .. }`, whose
  arms return nothing.
- Blood's browser host does not draw canvases and images.
