---
title: Changelog
description: Every release of Bloody, the newest first.
icon: clock
updated: 2027-01-01
keywords: [releases, versions, what is new, breaking changes]
---

::include(../../../../CHANGELOG.md#changelog)

## Move to another release

For a site with a `bloody.json`, [get the program](./quick-start.md#get-the-program) again. A site that is a program in Blood names its
release:

::::steps
### Read what changed

Look at everything above the release that your site is on.

### Name the new one

Change the two tags in `package.blood`. When the release is for another version of Blood, change `toolchain` too.

### Fetch it and check

```sh
blood pkg lock
blood run -- check
```
::::
