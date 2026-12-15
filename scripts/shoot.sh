#!/usr/bin/env bash
# Takes screenshots of every state of the page into shots/ (git-ignored), for checking the look by eye.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p shots

PORT=8768
python3 -m http.server "$PORT" --bind 127.0.0.1 >/dev/null 2>&1 &
SERVER=$!
trap 'kill "$SERVER" 2>/dev/null' EXIT
for _ in $(seq 50); do curl -sf "http://127.0.0.1:$PORT/" >/dev/null && break; sleep 0.1; done

# shoot <state> <width> <height> <out> [extra chrome flags...]
shoot() {
  local state=$1 w=$2 h=$3 out=$4; shift 4
  # The screenshot is taken when the virtual time budget runs out; the finale budget lands mid-confetti.
  local budget=6000
  [ "$state" = finale ] && budget=5600
  local profile; profile=$(mktemp -d)
  google-chrome --headless=new --disable-gpu --hide-scrollbars --autoplay-policy=no-user-gesture-required \
    --user-data-dir="$profile" --window-size="$w,$h" --virtual-time-budget="$budget" "$@" \
    --screenshot="$PWD/shots/$out" "http://127.0.0.1:$PORT/tests/visual/shoot.html?state=$state" >/dev/null 2>&1
  rm -rf "$profile"
  echo "shots/$out"
}

for s in countdown closed open memories letter cake finale; do shoot "$s" 412 915 "$s-412.png"; done
shoot closed 360 740 closed-360.png
shoot open 360 740 open-360.png
shoot closed 1440 900 closed-1440.png
shoot open 412 915 open-reduced.png --force-prefers-reduced-motion
