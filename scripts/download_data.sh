#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DATA="$ROOT/data"
mkdir -p "$DATA"

ZIP="$DATA/lunar_crater_database_robbins_2018.zip"
CSV="$DATA/robbins_bundle/lunar_crater_database_robbins_2018_bundle/data/lunar_crater_database_robbins_2018.csv"

if [[ -f "$CSV" ]]; then
  echo "Dataset already extracted: $CSV"
  exit 0
fi

echo "Downloading Robbins lunar crater database (~92 MB)..."
curl -L -o "$ZIP" \
  "https://astrogeology.usgs.gov/ckan/dataset/f89f5478-b69a-486c-b9b5-30d7b0c5ad2b/resource/c4f25cc2-4f8a-4207-a845-5e176da3ac5a/download/lunar_crater_database_robbins_2018"

echo "Extracting..."
unzip -q "$ZIP" -d "$DATA/robbins_bundle"
echo "Ready: $CSV"
