#!/usr/bin/env bash
# Serial REA scenario runner (guest public read-only).
# Usage: ./tools/run.sh <scenario_id> [<scenario_id> ...]
set -u
REA_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PKG="$REA_DIR/tool/package"
SC="$REA_DIR/evidence/scenarios"
OUT="$REA_DIR/evidence/results"
export REA_BROWSER_NO_SANDBOX=true
mkdir -p "$OUT"

for id in "$@"; do
  src="$SC/${id}.json"
  if [ ! -f "$src" ]; then echo "MISSING scenario: $src"; exit 2; fi
  echo "=== $id $(date -Iseconds) ==="
  start=$(date +%s)
  node "$PKG/scripts/rea.mjs" capture-browser-scenario "$src" --json \
      > "$OUT/${id}_result.json" 2> "$OUT/${id}_stderr.txt"
  code=$?
  end=$(date +%s)
  echo "$id exit=$code duration=$((end-start))s"
  echo -e "${id}\t${code}\t${start}\t${end}" >> "$OUT/run_codes.tsv"
done
