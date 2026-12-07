#!/usr/bin/env bash
# Compiles app/plan/planGenerator.ts to training/planGenerator.js for the static site (window.NOMA_PLANGEN).
set -euo pipefail
cd "$(dirname "$0")/.."
tmp="$(mktemp -d)"
tsc --ignoreConfig --target ES2019 --module commonjs --lib ES2020 --skipLibCheck --outDir "$tmp" app/plan/planGenerator.ts
{
  echo "/* Généré par scripts/build-plan-generator.sh à partir de app/plan/planGenerator.ts : ne pas modifier à la main. */"
  echo "(function () {"
  echo "var exports = {};"
  cat "$tmp/planGenerator.js"
  echo "window.NOMA_PLANGEN = exports;"
  echo "})();"
} > training/planGenerator.js
rm -rf "$tmp"
echo "training/planGenerator.js written"
