#!/usr/bin/env bash
# Static server for ADMI HTML (avoids npx / file:// CORS issues)
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PORT="${PORT:-8080}"
NODE="${NODE:-node}"

if ! command -v node >/dev/null 2>&1; then
  NODE="/Volumes/Cursor Installer 1/Cursor.app/Contents/Resources/app/resources/helpers/node"
fi

cd "$ROOT"
exec "$NODE" scripts/static_server.js
