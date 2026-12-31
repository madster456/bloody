#!/usr/bin/env bash
# Compiles the docs of repositories for the function api/repo, to site/functions/api/_repo/engine.wasm.
#
#   scripts/repos.sh
#
# Needs Blood, and Clang and wasm-ld 18 or newer. The site builds without it; the addresses under /github.com then say so.
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."
out=site/functions/api/_repo/engine.wasm
mkdir -p site/functions/api/_repo
"${BLOOD:-blood}" build repos --cdylib --target wasm32-unknown-unknown --opt=z -o repos.new.wasm
mv repos.new.wasm "$out"
echo "repos: built $out ($(wc -c < "$out") bytes)"
