# Artemis II

[![GitHub](https://img.shields.io/badge/GitHub-Todd838%2FArtemis--II-181717?logo=github)](https://github.com/Todd838/Artemis-II)

Lunar mission site selection for **Artemis II**: analyze the **Robbins 2018 lunar crater database** (~1.3M craters) to recommend **habitation**, **landing**, and **mining** sites at the lunar South Pole.

Originally built for the ADMI hackathon; recreated with data-backed rankings and an interactive 3D moon map.

## For other users — download the dataset first

**The crater dataset is not stored in this repo** (it is ~92 MB). After you clone or fork the project, you must download it before analysis will work.

```bash
git clone https://github.com/Todd838/Artemis-II.git
cd Artemis-II
npm run download    # downloads & extracts Robbins 2018 CSV from USGS (~2–5 min)
npm run analyze     # rebuilds output/mission_sites.json from the full catalog
```

**Requirements:** Node.js 18+, plus `curl` and `unzip` (macOS/Linux usually have these).

**What `npm run download` does:**
- Fetches the official zip from USGS ([direct link](https://astrogeology.usgs.gov/ckan/dataset/f89f5478-b69a-486c-b9b5-30d7b0c5ad2b/resource/c4f25cc2-4f8a-4207-a845-5e176da3ac5a/download/lunar_crater_database_robbins_2018))
- Extracts to `data/robbins_bundle/.../lunar_crater_database_robbins_2018.csv`

**If you skip download:** `npm run analyze` will fail with a message pointing you to run `npm run download`. The 3D map and visual guide still load, but they use the committed `output/mission_sites.json` from the last analysis until you regenerate it.

## Quick start

```bash
git clone https://github.com/Todd838/Artemis-II.git
cd Artemis-II
npm run download    # required on a fresh clone
npm run analyze     # Challenges 1–5 → output/mission_sites.json
npm run serve       # http://localhost:8080
```

Then open:

- [challenge_5_3d_moon_mission_map.html](http://localhost:8080/challenge_5_3d_moon_mission_map.html) — interactive 3D moon with site markers
- [challenge_6_visual_guide.html](http://localhost:8080/challenge_6_visual_guide.html) — mission briefing & evidence table

## Project layout

| Path | Description |
|------|-------------|
| `data/` | Robbins crater CSV (from USGS; extracted from zip) |
| `src/run_analysis.js` | Node pipeline: load, clean, density bins, site ranking |
| `output/mission_sites.json` | Generated sites + challenge summaries |
| `challenge_5_3d_moon_mission_map.html` | Three.js 3D mission map |
| `challenge_6_visual_guide.html` | Presentation / briefing guide |
| `EVIDENCE_TABLE.md` | Audit: data-backed vs external-source claims |

## Challenges

1. **Load & inspect** — Pandas-style inspection via Node (columns, counts, missing data)
2. **Statistics & cleaning** — Diameter filters (1–500 km), mean/median/min/max
3. **Density mapping** — 10°×10° lat/lon bins, heatmap sample in JSON
4. **Safe landing** — South Pole (lat −90 to −60), lowest density bins
5. **Mining** — Highest density bins + medium crater proxy (5–25 km)
6. **Visual guide** — Mission briefing HTML

## Top landing bins (matches original ADMI ranking)

From latest analysis on full Robbins CSV:

1. Lat [-70, -60), Lon [270, 280)
2. Lat [-70, -60), Lon [260, 270)
3. Lat [-70, -60), Lon [120, 130) — and additional low-density polar bins

See `output/mission_sites.json` for full ranked lists.

## Data source

[Robbins et al. 2018 Lunar Crater Database](https://astrogeology.usgs.gov/search/map/Moon/Research/Craters/lunar_crater_database_robbins_2018) — USGS Astrogeology.

**Direct download (zip, ~92 MB):**  
https://astrogeology.usgs.gov/ckan/dataset/f89f5478-b69a-486c-b9b5-30d7b0c5ad2b/resource/c4f25cc2-4f8a-4207-a845-5e176da3ac5a/download/lunar_crater_database_robbins_2018

Or run `npm run download` from this repo to fetch and extract the CSV automatically.

## Hallucination guardrails

Do **not** claim water ice, illumination, slope, relay, or impact flux from the crater CSV alone. See `EVIDENCE_TABLE.md`.

## Requirements

- Node.js 18+ (for analysis)
- Optional: `unzip`, `curl` for `npm run download`

Python notebooks are not required; the original workflow is replicated in `src/run_analysis.js`.
