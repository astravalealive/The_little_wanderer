#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
if [ "${#}" -lt 2 ]; then
  printf 'Usage: %s /path/to/clean/patch-193-checkout {pixels|walk} [port]\n' "$0"
  exit 2
fi
game="$(realpath "$1")"; test "$(git -C "$game" rev-parse HEAD)" = 47f7d70805497cce2f9a4e47e3a85694abb818cc
[[ "$2" == pixels || "$2" == walk ]]
p="${3:-8944}"
: "${CHROMIUM_EXE:?pin the test Chromium binary}" "${PLAYWRIGHT_MODULE:?provide the test Playwright module}" "${JSZIP_FILE:?provide the jszip 3.10.1 bundle}"
test -f pixi.min.js || bash fetch-pixi.sh
export REBIRTH_QA_URL="http://127.0.0.1:$p/haigen.html"
export REBIRTH_QA_OUT="${REBIRTH_QA_OUT:-$PWD/evidence}"
mkdir -p "$REBIRTH_QA_OUT"
python3 -m http.server "$p" --bind 127.0.0.1 -d "$game" >"$REBIRTH_QA_OUT/server-$p.log" 2>&1 &
pid=$!; trap 'kill "$pid" 2>/dev/null || true' EXIT
curl -fsS --retry 5 --retry-connrefused "$REBIRTH_QA_URL" -o /dev/null
node "$2.cjs"
