#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
if [ "$#" -lt 2 ]; then
  printf 'Usage: %s /path/to/patch-194-checkout {pixels|walk|tiles-pixels|tiles-walk|tile-churn} [port]\n' "$0"
  exit 2
fi
game="$(realpath "$1")"
test "$(git -C "$game" rev-parse HEAD)" = 1f2c6793a750359a7bae8f210252dc0c73b3dac5
case "$2" in pixels|walk|tiles-pixels|tiles-walk|tile-churn) ;; *) exit 2;; esac
p="${3:-8961}"
: "${CHROMIUM_EXE:?provide the tested Chromium binary}" "${PLAYWRIGHT_MODULE:?provide Playwright}" "${JSZIP_FILE:?provide JSZip 3.10.1}"
export REBIRTH_QA_URL="http://127.0.0.1:$p/haigen.html"
export REBIRTH_QA_OUT="${REBIRTH_QA_OUT:-$PWD/evidence-$2}";mkdir -p "$REBIRTH_QA_OUT"
python3 -m http.server "$p" --bind 127.0.0.1 -d "$game" >"$REBIRTH_QA_OUT/server.log" 2>&1 &
pid=$!;trap 'kill "$pid" 2>/dev/null || true' EXIT
curl -fsS --retry 5 --retry-connrefused "$REBIRTH_QA_URL" -o /dev/null
node "$2.cjs"
