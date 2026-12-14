#!/usr/bin/env bash
# Copies only the files the website needs into a folder to upload (default: dist/).
# Upload that folder, never the whole project: it also holds planning notes, tests and tools.
set -euo pipefail
cd "$(dirname "$0")/.."
OUT=${1:-dist}
rm -rf "$OUT"
mkdir -p "$OUT"
cp -r index.html css js assets "$OUT"/
echo "site copied to $OUT/"
