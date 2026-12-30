---
title: Footer
description: The foot of the pages outside the docs, with the parts of the site and its links.
---

:::frame[Footer]{site=window part=".bd-footer" width=900 height=700 ground phone size=900x151 small=390x265}
```blood nocheck
bloody.ui.footer(site, src, bloody.Spot { url: "/", docs: false })
```
:::

It lists the parts of the site, then `Site.links` without those that are buttons. The links in a menu are a list of their own.
`Site.footer` is the line under the title. In the docs, that line stands alone at the end of each page. `Site.footer_html` is HTML in its
place, for a line with links.

## Keyboard and screen readers

It is the page's footer region, with a navigation named Pages.

## Restyle it

| Class | What it is |
|---|---|
| `.bd-footer` | The footer |
| `.bd-footer-in` | What is in it, as wide as the page |
| `.bd-footer-text` | The line under the title, when it is `Site.footer_html` |
| `.bd-foot` | The line at the end of a page of the docs |

## Replace it

`Options.footer` takes a function of yours:

```blood deps=bloody title="docs/footer.blood"
namespace docs

pub fn footer(site: bloody.Site, src: bloody.Source, at: bloody.Spot) -> str {
    "<footer class=\"mine\">${bloody.html.escape(site.footer)}</footer>"
}

pub fn theme() -> bloody.Theme {
    bloody.ui.with(bloody.ui.Options { footer: .Some(docs.footer) })
}
```
