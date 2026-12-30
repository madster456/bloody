---
title: Theme
description: Choose a layout, corners, colors and typefaces, and change the rest with CSS.
icon: sliders
keywords: [dark mode]
---

`bloody.ui.theme()` is the usual look. `with` takes options:

```blood deps=bloody
let theme = bloody.ui.with(bloody.ui.Options {
    layout: .Notebook,
    radius: .Small,
    accent: "light-dark(#0a7a4b, #3ddc97)",
})
```

Every option has a default, and [the reference](./options.md) lists them all.

## Layout

| Value | What it looks like |
|---|---|
| `.Window` | [Docs](../layouts/docs.md), the usual one: the title, the menu of parts and search are on top of the sidebar, and the page is a panel beside it |
| `.Notebook` | [Notebook](../layouts/notebook.md): a header across the top holds them, with the parts of the site as tabs |
| `.Floating` | [Floating](../layouts/floating.md): the page fills the window, and the sidebar and the bar float over it |
| `.Dock` | [Dock](../layouts/dock.md): nothing beside the text, and one bar at the foot of the window |

More of `Options` is about the layout:

| Option | What it does |
|---|---|
| `width: .Wide` | Sets the text wider, for pages that are mostly tables and code |
| `lede: .Paragraph` | Shows the first paragraph of a page large under its title, in place of the `description`. `.None` shows neither |
| `open_level: 1` | Starts with the outermost folders of the sidebar open |
| `folded: true` | Starts with the sidebar hidden, until the reader shows it |
| `system_theme: false` | Leaves the theme switch with light and dark alone |
| `language_name: true` | Writes the name of the language on the button of the language menu |
| `banner: .Dithered` | Draws [`Site.banner`](../components/banner.md#across-the-whole-site) with square cells at both ends |

In a language written from right to left, all of it is mirrored.

## Presets

Three functions give a set of options at once:

| Function | Look |
|---|---|
| `Options.ink()` | Black and white |
| `Options.square()` | Square corners |
| `Options.notebook()` | The header with tabs, and small corners |

A preset is a value like any other, so you can go on from one:

```blood deps=bloody
let theme = bloody.ui.with(bloody.ui.Options {
    open_level: 1,
    ..bloody.ui.Options.ink()
})
```

## Colors

A palette colors the marks: the current page, links under the pointer, the main button, keywords in code. A neutral tints the
rest. Choose, and this page follows:

::palettes

Every palette goes with every neutral: text has a contrast of at least 4.5 to 1 in both themes.

### A color of your own

`accent` takes any color in the place of the palette's. `light-dark(a, b)` is plain CSS, and gives the light and the dark theme each their
own. Check that the light one is dark enough to read on white.

White text stands on `accent_fill`, for which a deeper color may be better. Without it, that is `accent`.

## Typefaces

The theme uses what the reader's system has, and asks no other server for anything. To bring your own, put
a variable WOFF2 file in `public` and name it:

```blood deps=bloody
let theme = bloody.ui.with(bloody.ui.Options {
    sans: bloody.ui.Face.geist("/fonts/Geist.woff2"),
    mono: bloody.ui.Face { name: "Commit Mono", file: "/fonts/CommitMono.woff2" },
})
```

`Face.geist` and `Face.geist_mono` know the measures of Geist, so that the text does not move when the file arrives. The
file itself is yours to add. For another typeface, `stand_in` holds such rules.

The letters of headings are set closer than those of the text, which suits most typefaces at that size. For one that is drawn that way
already, set `--bd-heading-tight` lower: `0` leaves the letters as they are, and `1` is the usual. `--bd-heading-weight` says how bold
headings are.

```css
:root { --bd-heading-tight: 0.5; --bd-heading-weight: 600; }
```

## Your own CSS

`Site.style` comes after the theme's stylesheet. The theme draws with custom properties, so setting one again changes it
everywhere:

```blood deps=bloody
let site = bloody.Site {
    title: "Tidy",
    theme: bloody.ui.theme(),
    style: ":root { --bd-article: 48rem; --bd-panel: light-dark(#fffdf8, #161412); }",
}
```

These are the ones to know. `bloody.ui.TOKENS` has them all, with their values.

| Property | What it colors or measures |
|---|---|
| `--bd-ground` `--bd-panel` `--bd-raised` `--bd-inset` | Surfaces: the window, the page, what stands out of it, what is set into it |
| `--bd-ink` `--bd-muted` `--bd-faint` | Text, from the strongest |
| `--bd-line` `--bd-line-strong` | Borders |
| `--bd-accent` `--bd-accent-fill` `--bd-accent-ink` `--bd-accent-soft` | The accent: as text, as a surface, the text on that surface, and a tint |
| `--bd-note` `--bd-tip` `--bd-important` `--bd-warning` `--bd-danger` | The tones of callouts and badges |
| `--bd-tk-k` `-s` `-n` `-t` `-f` `-c` | Code: keywords, strings, numbers, types, functions, comments |
| `--bd-font-sans` `--bd-font-mono` | Typefaces |
| `--bd-heading-weight` `--bd-heading-tight` | How bold headings are, and how closely their letters are set |
| `--bd-radius-window` `-panel` `-card` `-control` `-chip` | Corners, from the largest |
| `--bd-article` `--bd-sidebar` `--bd-toc` | Widths of the text, the sidebar and the list of headings |

Properties that hold a color use `light-dark()`, so one rule covers both themes. The names of the theme's classes are not a
promise: they may change with a version.

## Light and dark

A site follows the reader's system. The switch at the foot of the sidebar offers light, dark and the system's own, and the choice is
remembered. There is no option to hold the site to one theme. This in `Site.style` does it for the colors, and
hides the switch:

```css
:root, :root[data-theme] { color-scheme: dark; }
.bd-theme { display: none; }
```

## The logo and the icon

`Site.logo` is an inline SVG, drawn next to the site's name. Use `currentColor` or a `--bd-` property in it, and it follows the
theme.

`Site.favicon` names the icons for browser tabs and bookmarks, from `public`. With several, a browser takes the one that suits it:

```blood deps=bloody
let site = bloody.Site {
    title: "Tidy",
    theme: bloody.ui.theme(),
    favicon: ["/favicon.svg", "/apple-icon.png"],
}
```
