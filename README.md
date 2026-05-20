# Artemis II

[![GitHub](https://img.shields.io/badge/GitHub-Todd838%2FArtemis--II-181717?logo=github)](https://github.com/Todd838/Artemis-II)

Lunar mission site selection for **Artemis II**: analyze the **Robbins 2018 lunar crater database** (~1.3M craters) to recommend **habitation**, **landing**, and **mining** sites at the lunar South Pole.

Originally built for the ADMI hackathon; recreated with data-backed rankings and an interactive 3D moon map.

## Quick start

```bash
cd ADMI
npm run download    # if data/ not present (~92 MB zip)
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

## Hallucination guardrails

Do **not** claim water ice, illumination, slope, relay, or impact flux from the crater CSV alone. See `EVIDENCE_TABLE.md`.

## Requirements

- Node.js 18+ (for analysis)
- Optional: `unzip`, `curl` for `npm run download`

Python notebooks are not required; the original workflow is replicated in `src/run_analysis.js`.
