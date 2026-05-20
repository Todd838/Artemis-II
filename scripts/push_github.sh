#!/usr/bin/env bash
# Create github.com/Todd838/artemis-ii and push (run after: gh auth login)
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
GH="${GH:-$HOME/.local/bin/gh}"
if ! command -v "$GH" >/dev/null 2>&1; then
  GH="$(command -v gh || true)"
fi
if [ -z "$GH" ] || [ ! -x "$GH" ]; then
  echo "Install GitHub CLI: https://cli.github.com/  or run: brew install gh"
  exit 1
fi
cd "$ROOT"
"$GH" auth status
git push -u origin main
echo "Done: https://github.com/Todd838/Artemis-II"
