#!/usr/bin/env bash
# Runs every test: Node unit tests, then the browser tests in headless Chrome.
set -euo pipefail
cd "$(dirname "$0")/.."

node --test tests/unit/

PORT=8765
python3 -m http.server "$PORT" --bind 127.0.0.1 >/dev/null 2>&1 &
SERVER=$!
PROFILE=$(mktemp -d)
trap 'kill "$SERVER" 2>/dev/null; rm -rf "$PROFILE"' EXIT
for _ in $(seq 50); do curl -sf "http://127.0.0.1:$PORT/" >/dev/null && break; sleep 0.1; done

OUT=$(google-chrome --headless=new --disable-gpu --autoplay-policy=no-user-gesture-required \
  --user-data-dir="$PROFILE" --virtual-time-budget=30000 \
  --dump-dom "http://127.0.0.1:$PORT/tests/browser/run.html" 2>/dev/null)
RESULTS=$(sed -n '/<pre id="results">/,/<\/pre>/p' <<<"$OUT" | sed 's/<[^>]*>//g')
echo "$RESULTS"
grep -qE '^# pass [0-9]+ fail 0$' <<<"$RESULTS"
