#!/usr/bin/env bash
# Puts into the built site of bloodydocs.com what its host needs besides the files: vercel.json, which is
# what `hosting vercel` prints with what site/hosting/vercel.json adds, and the function that is the MCP
# server and the search for programs. Publishes nothing.
#
#   scripts/stress.sh && scripts/migrate.sh && scripts/repos.sh
#   blood build site.main --release -o /tmp/docs && cd site && /tmp/docs build && cd ..
#   scripts/site-hosting.sh /tmp/docs [FOLDER]     FOLDER is the built site (default: site/out)
#
# The functions in site/functions/api, behind the tools and the docs of repositories, are copied beside it. All belong to one
# release: a site whose pages name an MCP server needs the function, and the function needs files of that build.
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."
[[ $# -gt 0 ]] || { sed -n '2,13s/^# \{0,1\}//p' "${BASH_SOURCE[0]}" >&2; exit 2; }
program="$(cd "$(dirname "$1")" && pwd)/$(basename "$1")"
out="$(cd "${2:-site/out}" && pwd)"
[[ -f "$out/assets/docs-server.json" ]] || { echo "site-hosting: $out is no built site, or one without serve.online" >&2; exit 1; }
[[ -s "$out/migrate/engine.wasm" ]] || { echo "site-hosting: $out has no migrate/engine.wasm, so /tools/migrate would only say how to get it. Run scripts/migrate.sh, build the site again, and then this" >&2; exit 1; }
[[ -s site/functions/api/_repo/engine.wasm ]] || { echo "site-hosting: there is no engine for the docs of repositories. Run scripts/repos.sh, and then this" >&2; exit 1; }

rules="$(cd site && "$program" hosting vercel 2>/dev/null)"
RULES="$rules" python3 - site/hosting/vercel.json "$out/vercel.json" <<'PY'
import json, os, sys

rules, more = json.loads(os.environ["RULES"]), json.load(open(sys.argv[1], encoding="utf-8"))
for name, value in more.items():
    if isinstance(value, list):
        rules[name] = rules.get(name, []) + value
    elif isinstance(value, dict):
        rules[name] = {**rules.get(name, {}), **value}
    else:
        rules[name] = value
with open(sys.argv[2], "w", encoding="utf-8", newline="\n") as f:
    json.dump(rules, f, indent=2, ensure_ascii=False)
    f.write("\n")
PY
mkdir -p "$out/api"
cp -R site/functions/api/. "$out/api/"
(cd site && "$program" hosting vercel --mcp 2>/dev/null) > "$out/api/mcp.mjs"
echo "site-hosting: $out has vercel.json and $(cd "$out/api" && ls -- *.mjs | tr '\n' ' ')"
