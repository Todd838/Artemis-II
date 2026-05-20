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
"$GH" repo create Todd838/artemis-ii --public --source=. --remote=origin --description "Artemis II — lunar mission site selection (3D moon map + Robbins crater analysis)" --push
echo "Done: https://github.com/Todd838/artemis-ii"
