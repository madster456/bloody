# Releasing Bloody

A release has two parts:

- **The Git tag**, such as `v0.1.0`, for sites that are programs in Blood. Blood has no registry: a site names this
  repository and a tag in its `package.blood`, and `blood pkg lock` fetches the packages at that tag. People start
  such a site with `new.blood`, at an address that has the tag in it, and that file names the same tag.
- **The program `bloody`**, for sites with a `bloody.json`. It is a file of the release on GitHub, which has to be
  built and uploaded. `install.sh` downloads it.

## The steps

`0.2.0` stands for the number of the release.

1. Merge what goes into the release to `main`. Its `workspace.blood` pins the version of Blood that every new
   site gets.
2. Read what is under `Unreleased` in [CHANGELOG.md](CHANGELOG.md). This lists the commits to the packages that came
   after its last change, in case one of them needs a line:

   ```sh
   scripts/changelog.sh
   ```

   Then set the number. This changes the packages, `new.blood` and every page that names a release, and gives what is
   unreleased that number and today's date. It stops when nothing is written down:

   ```sh
   scripts/version.sh 0.2.0
   ```

3. Check it, from the root of the repository. [CONTRIBUTING.md](CONTRIBUTING.md) says what each of these needs.

   ```sh
   scripts/version.sh
   scripts/changelog.sh
   blood check && blood test && blood lint
   (cd site && blood run site.main -- check)
   scripts/reference.sh --check site
   scripts/check-examples.sh
   scripts/otel-test.sh
   scripts/settings-test.sh
   python3 scripts/skill-test.py
   scripts/new-test.sh
   ```

   The last one tags a copy of this folder on your machine, and starts a site from it with empty caches. If it
   passes, the release will work for a stranger too.
4. Renew the list of repositories that `/repos` searches, and write down the days the site's pages changed, for a build of the site
   without the Git history. Then commit, tag, and push both at once, so that no page names a tag that is not there:

   ```sh
   GITHUB_TOKEN="$(gh auth token)" node scripts/repositories.mjs
   (cd site && blood run site.main -- dates)
   git commit -am "Release 0.2.0"
   git tag -a v0.2.0 -m "Bloody 0.2.0"
   git push --atomic origin main v0.2.0
   ```

5. Build the program on Linux on x86-64, and put what it wrote on the release. `out/release` has the packed
   program and its checksum. The tag also started the workflow "Program for the Mac", which builds the one for macOS 15 and
   newer on Apple silicon, and tries it there. Fetch it beside the other when the run has passed. If it has not, release
   without it: `install.sh` then tells people on a Mac that there is none.

   ```sh
   scripts/release.sh
   scripts/install-test.sh
   run="$(gh run list --workflow program-mac.yml --branch v0.2.0 --limit 1 --json databaseId --jq '.[0].databaseId')"
   gh run watch "$run" --exit-status
   gh run download "$run" --name bloody-macos-arm64 --dir out/release
   (cd out/release && sha256sum -c bloody-0.2.0-macos-arm64.tar.gz.sha256)
   scripts/changelog.sh 0.2.0 > out/notes.md
   gh release create v0.2.0 out/release/bloody-0.2.0-* --verify-tag --title "Bloody 0.2.0" --notes-file out/notes.md
   ```

6. Do what the quick start says, and this in an empty folder:

   ```sh
   curl -fsSLO https://raw.githubusercontent.com/madster456/bloody/v0.2.0/new.blood
   blood new.blood my-docs
   cd my-docs && blood run -- check
   ```

7. Publish the site: `cd site && blood run site.main -- build`, and put `site/out` on its host. This comes last, because its
   `install.sh` installs the new release for everybody from then on.

## Rules

- **Never move or delete a tag.** The `package.lock` of each site holds the commit that the tag was on, so
  sites that name the same release would run different code. Put a mistake right in the next release.
- **The repository has to stay public**, or people need Git credentials to start a site.
- **A new Blood needs a release.** The pages name its version too, and `git grep` finds the old one. A site gets the version of Blood that its release was tested with. When
  someone has another one, Blood asks whether to download it.
- **The number is `0.MINOR.PATCH`.** A release that asks for a change in people's sites raises `MINOR`.

A site moves to another release when its owner changes the two tags in `package.blood`, and `toolchain` if
the release is for another Blood, and runs `blood pkg lock`.
