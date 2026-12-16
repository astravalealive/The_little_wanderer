#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
if [ "$#" -lt 2 ]; then
 printf 'Usage: %s /path/to/clean/patch194-checkout {tiles-pixels|tiles-walk|portrait-walk|composed} [port]\n' "$0"
 exit 2
fi
game="$(realpath "$1")";test "$(git -C "$game" rev-parse HEAD)" = 1f2c6793a750359a7bae8f210252dc0c73b3dac5
case "$2" in tiles-pixels|tiles-walk|portrait-walk|composed) ;; *) exit 2;; esac
p="${3:-8970}"
: "${CHROMIUM_EXE:?Set tested Chromium executable}" "${PLAYWRIGHT_MODULE:?Set Playwright path}" "${JSZIP_FILE:?Set JSZip 3.10.1 path}"
export REBIRTH_QA_OUT="${REBIRTH_QA_OUT:-$PWD/evidence-$2}"
export REBIRTH_QA_URL="http://127.0.0.1:$p/haigen.html"
mkdir -p "$REBIRTH_QA_OUT"
python3 -m http.server "$p" --bind 127.0.0.1 -d "$game" >"$REBIRTH_QA_OUT/server.log" 2>&1 &
pid=$!;trap 'kill "$pid" 2>/dev/null || true' EXIT
curl -fsS --retry 5 --retry-connrefused "$REBIRTH_QA_URL" -o /dev/null
node "$2.cjs"
