---
title: Languages
description: Write the site in more than one language, with an address, a sidebar and a search index for each.
icon: globe
keywords: [i18n, rtl, internationalization]
---

## One language that is not English

Set the language, and the words the interface uses:

```blood deps=bloody
let site = bloody.Site {
    title: "Tidy",
    theme: bloody.ui.theme(),
    lang: "de",
    labels: bloody.Labels.of("de"),
}
```

`Labels.of` has the words in German, French, Spanish, Portuguese, Chinese, Japanese, Korean and Arabic. For another language, or to say
something differently, write them yourself:

```blood deps=bloody
let words = bloody.Labels {
    search: "Cerca",
    on_this_page: "In questa pagina",
    day: "{day} {month} {year}",
    months: "gennaio febbraio marzo aprile maggio giugno luglio agosto settembre ottobre novembre dicembre",
}
```

What you leave out stays in English. [`Labels`](../reference/site.md#words) lists every word.

## Translate the site

Name the languages in `locales`, the default one first:

```blood deps=bloody
let site = bloody.Site {
    title: "Tidy",
    theme: bloody.ui.theme(),
    locales: [
        bloody.Locale.of("en"),
        bloody.Locale.of("de"),
        bloody.Locale { code: "it", name: "Italiano", labels: bloody.Labels { search: "Cerca" } },
    ],
}
```

`Locale.of` fills in the name and the words of the languages above.

A language can have a title, a description, links, a banner and a footer of its own. What you leave out is what the site has:

```blood deps=bloody
let german = bloody.Locale {
    description: "Räumt Ordner auf.",
    links: [bloody.Link { text: "Doku", url: "/de/docs", icon: "book" }],
    ..bloody.Locale.of("de")
}
```

Then put a translation beside its page, with the language before the ending, or in a folder named after the
language:

| File | Address |
|---|---|
| `install.md` | `/docs/install` |
| `install.de.md` or `de/install.md` | `/de/docs/install` |
| `install.de.adoc` | the same, in [AsciiDoc](./asciidoc.md), also when the page is in Markdown |
| `guides/meta.json` | names the folder in English |
| `guides/meta.de.json` or `de/guides/meta.json` | names it in German |

Choose one of the two ways. The same page twice in one language stops the build.

The readers of each language get:

- the default language's page where a translation is missing, marked as being in that language
- a menu that leads to the same page in another language
- a search index of their own
- `hreflang` links between translations, for search engines

A link to `./install.md` leads to the translation that the reader is in.

A [route](../customize/pages.md) is drawn once for each language. Its function finds
the current one in `site.lang`.

### The title, the links and the banner

These are settings of the site and not of a page, so a translation of them goes in the language:

```blood deps=bloody
let german = bloody.Locale {
    title: "Tidy auf Deutsch",
    description: "Sortiert Ordner.",
    links: [bloody.Link { text: "Doku", url: "/de/docs", icon: "book" }],
    banner: "Tidy 2 ist da.",
    ..bloody.Locale.of("de")
}
```

`footer`, `footer_html` and [`tabs`](./navigation.md#sections-that-are-not-folders) work the same way. What you leave out is taken from `Site`. `links` replaces
all of the site's links, and their addresses name the language.

### Right to left

Arabic, Hebrew, Persian and other languages that are written from right to left turn the layout around. The code of the language decides it, and
there is nothing to set.

## What is not translated

The title and the description of a [route](../customize/pages.md) have one value for all languages. Leave them out, and each language shows the
title and the description that the site has in it.
