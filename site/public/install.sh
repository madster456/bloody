#!/bin/sh
# Installs `bloody`, which makes a docs site from Markdown and a settings file.
#
#   curl -fsSL https://bloodydocs.com/install.sh | sh
#   curl -fsSL https://bloodydocs.com/install.sh | sh -s -- --version 0.3.4 --to /usr/local/bin
#
# It downloads one release from GitHub, compares it with its checksum, and puts one file into
# ~/.local/bin, or into the folder after --to. It asks for no password and changes nothing else.
set -eu

version=0.3.4
to="${HOME:-}/.local/bin"
# Where the releases are. The tests of this script have theirs somewhere else.
from="${BLOODY_RELEASES:-https://github.com/madster456/bloody/releases/download}"
docs=https://bloodydocs.com/docs/quick-start

fail() { echo "install: $*" >&2; exit 1; }
has() { command -v "$1" >/dev/null 2>&1; }

get() { # ADDRESS FILE
    if has curl; then curl -fsSL -o "$2" "$1"; elif has wget; then wget -qO "$2" "$1"; else fail "this needs curl or wget"; fi
}

sum() { # FILE
    if has sha256sum; then sha256sum "$1"; elif has shasum; then shasum -a 256 "$1"; else fail "this needs sha256sum or shasum, to check the download"; fi | cut -d ' ' -f 1
}

# All of it is in one function, so that a download of this script that stops halfway does nothing.
main() {
    while [ $# -gt 0 ]; do
        case "$1" in
            --version) [ $# -gt 1 ] || fail "--version needs a number, such as $version"; version="${2#v}"; shift 2 ;;
            --to) [ $# -gt 1 ] || fail "--to needs a folder"; to="$2"; shift 2 ;;
            *) fail "unknown option $1; there are --version NUMBER and --to FOLDER" ;;
        esac
    done
    case "$version" in ''|*[!0-9.]*) fail "a version is a number such as 0.1.0, not $version" ;; esac
    [ "$to" != /.local/bin ] || fail "there is no home folder; say where to put it with --to FOLDER"

    system="$(uname -s)"
    chip="$(uname -m)"
    # A terminal that runs under Rosetta says x86_64 on a Mac that is not.
    if [ "$system $chip" = "Darwin x86_64" ] && [ "$(sysctl -n hw.optional.arm64 2>/dev/null || true)" = 1 ]; then chip=arm64; fi
    case "$system $chip" in
        "Linux x86_64"|"Linux amd64") kind=linux-x64 ;;
        "Darwin arm64")
            kind=macos-arm64
            mac="$(sw_vers -productVersion 2>/dev/null || true)"
            case "${mac%%.*}" in ''|*[!0-9]*) fail "cannot tell which macOS this is" ;; esac
            [ "${mac%%.*}" -ge 15 ] || fail "bloody needs macOS 15 or newer, and this is macOS $mac" ;;
        Darwin*) fail "bloody needs a Mac with Apple silicon, and this one has an Intel processor" ;;
        MINGW*|MSYS*|CYGWIN*) fail "bloody runs on Windows inside WSL. Open Ubuntu there and run this again" ;;
        *) fail "there is no ready-made program for $system on $chip yet. You can build it yourself: $docs#build-the-program-yourself" ;;
    esac

    name="bloody-$version-$kind"
    work="$(mktemp -d)"
    trap 'rm -rf "$work"' EXIT
    trap 'exit 1' HUP INT TERM
    get "$from/v$version/$name.tar.gz" "$work/$name.tar.gz" || fail "could not download $name.tar.gz. Is there a release $version for this system?"
    get "$from/v$version/$name.tar.gz.sha256" "$work/sum" || fail "could not download the checksum of $name.tar.gz"
    wanted="$(cut -d ' ' -f 1 < "$work/sum")"
    [ "${#wanted}" -eq 64 ] || fail "the checksum of $name.tar.gz is not one"
    [ "$(sum "$work/$name.tar.gz")" = "$wanted" ] || fail "the download is not what was released. Nothing was installed"

    tar -xzf "$work/$name.tar.gz" -C "$work"
    [ "$("$work/$name/bloody" --version)" = "bloody $version" ] || fail "the program does not run here"
    mkdir -p "$to" 2>/dev/null && [ -w "$to" ] || fail "cannot write to $to; choose another folder with --to FOLDER"
    # Beside its place first, so that a bloody that is running, or a full disk, leaves the old one whole.
    cp "$work/$name/bloody" "$to/.bloody-new-$$" && chmod 755 "$to/.bloody-new-$$" && mv -f "$to/.bloody-new-$$" "$to/bloody" || {
        rm -f "$to/.bloody-new-$$"
        fail "could not write $to/bloody"
    }

    echo "bloody $version is in $to"
    case ":${PATH:-}:" in
        *":$to:"*) ;;
        *) echo "That folder is not on your PATH yet. For this terminal:"
           echo
           echo "  export PATH=\"$to:\$PATH\""
           echo
           echo "Put the same line into ~/.profile to keep it." ;;
    esac
    other="$(command -v bloody 2>/dev/null || true)"
    if [ -n "$other" ] && [ "$other" != "$to/bloody" ]; then echo "Another bloody comes first on your PATH: $other"; fi
    echo "Start a site with: bloody new my-docs"
}

main "$@"
