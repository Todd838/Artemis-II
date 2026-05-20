#!/usr/bin/env node
/**
 * Artemis II — Challenges 1–5
 * Robbins lunar crater database analysis → output/mission_sites.json
 */
const fs = require('fs');
const path = require('path');
const readline = require('readline');

const ROOT = path.join(__dirname, '..');
const CSV_PATH =
  process.env.CRATER_CSV ||
  path.join(
    ROOT,
    'data/robbins_bundle/lunar_crater_database_robbins_2018_bundle/data/lunar_crater_database_robbins_2018.csv'
  );
const OUT_DIR = path.join(ROOT, 'output');

const LAT_COL = 'LAT_ELLI_IMG';
const LON_COL = 'LON_ELLI_IMG';
const DIAM_COL = 'DIAM_CIRC_IMG';
const MIN_DIAM_KM = 1;
const MAX_DIAM_KM = 500;
const BIN_SIZE = 10;
const SOUTH_POLE_LAT_MIN = -90;
const SOUTH_POLE_LAT_MAX = -60;

function binKey(lat, lon) {
  const latBin = Math.floor(lat / BIN_SIZE) * BIN_SIZE;
  const lonBin = Math.floor(lon / BIN_SIZE) * BIN_SIZE;
  return `${latBin},${lonBin}`;
}

function binLabel(latBin, lonBin) {
  return {
    latMin: latBin,
    latMax: latBin + BIN_SIZE,
    lonMin: lonBin,
    lonMax: lonBin + BIN_SIZE,
    label: `Lat [${latBin}, ${latBin + BIN_SIZE}), Lon [${lonBin}, ${lonBin + BIN_SIZE})`,
  };
}

function parseRow(line, headers) {
  const parts = line.split(',');
  if (parts.length < headers.length) return null;
  const row = {};
  headers.forEach((h, i) => {
    row[h] = parts[i];
  });
  const lat = parseFloat(row[LAT_COL]);
  const lon = parseFloat(row[LON_COL]);
  const diam = parseFloat(row[DIAM_COL]);
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || !Number.isFinite(diam)) return null;
  return { lat, lon, diam };
}

async function loadAndAnalyze() {
  if (!fs.existsSync(CSV_PATH)) {
    console.error(`CSV not found: ${CSV_PATH}\nRun: npm run download`);
    process.exit(1);
  }

  const stats = {
    totalRows: 0,
    validRows: 0,
    droppedMissing: 0,
    droppedSize: 0,
    diameters: [],
    southPoleCraters: 0,
  };

  const globalBins = new Map();
  const southBins = new Map();
  const mediumCraters = []; // for mining — south pole, 5–25 km

  const rl = readline.createInterface({
    input: fs.createReadStream(CSV_PATH, { encoding: 'utf8' }),
    crlfDelay: Infinity,
  });

  let headers = null;
  let latIdx = -1;
  let lonIdx = -1;
  let diamIdx = -1;

  for await (const line of rl) {
    if (!headers) {
      headers = line.split(',');
      latIdx = headers.indexOf(LAT_COL);
      lonIdx = headers.indexOf(LON_COL);
      diamIdx = headers.indexOf(DIAM_COL);
      if (latIdx < 0 || lonIdx < 0 || diamIdx < 0) {
        throw new Error(`Missing required columns in ${CSV_PATH}`);
      }
      continue;
    }

    stats.totalRows++;
    const parts = line.split(',');
    const lat = parseFloat(parts[latIdx]);
    const lon = parseFloat(parts[lonIdx]);
    const diam = parseFloat(parts[diamIdx]);

    if (!Number.isFinite(lat) || !Number.isFinite(lon) || !Number.isFinite(diam)) {
      stats.droppedMissing++;
      continue;
    }

    if (diam < MIN_DIAM_KM || diam > MAX_DIAM_KM) {
      stats.droppedSize++;
      continue;
    }

    stats.validRows++;
    if (stats.diameters.length < 500000) stats.diameters.push(diam);

    const key = binKey(lat, lon);
    if (!globalBins.has(key)) globalBins.set(key, { count: 0, latSum: 0, lonSum: 0 });
    const g = globalBins.get(key);
    g.count++;
    g.latSum += lat;
    g.lonSum += lon;

    if (lat >= SOUTH_POLE_LAT_MIN && lat < SOUTH_POLE_LAT_MAX) {
      stats.southPoleCraters++;
      if (!southBins.has(key)) southBins.set(key, { count: 0, diameters: [], latSum: 0, lonSum: 0 });
      const s = southBins.get(key);
      s.count++;
      s.latSum += lat;
      s.lonSum += lon;
      if (diam >= 5 && diam <= 25) s.diameters.push(diam);
      if (diam >= 5 && diam <= 25 && mediumCraters.length < 2000) {
        mediumCraters.push({ lat, lon, diam });
      }
    }

    if (stats.totalRows % 200000 === 0) {
      process.stderr.write(`  …${(stats.totalRows / 1e6).toFixed(1)}M rows\r`);
    }
  }

  const diamSorted = [...stats.diameters].sort((a, b) => a - b);
  const mean = diamSorted.reduce((a, b) => a + b, 0) / diamSorted.length;
  const craterStats = {
    count: stats.validRows,
    meanDiameterKm: mean,
    minDiameterKm: diamSorted[0],
    maxDiameterKm: diamSorted[diamSorted.length - 1],
    medianDiameterKm: diamSorted[Math.floor(diamSorted.length / 2)],
  };

  const southRanked = [...southBins.entries()]
    .map(([key, v]) => {
      const [latBin, lonBin] = key.split(',').map(Number);
      const areaFactor = Math.cos((latBin + BIN_SIZE / 2) * (Math.PI / 180));
      const density = v.count / (BIN_SIZE * BIN_SIZE * Math.max(areaFactor, 0.1));
      const medDiam =
        v.diameters.length > 0
          ? v.diameters.sort((a, b) => a - b)[Math.floor(v.diameters.length / 2)]
          : null;
      return {
        ...binLabel(latBin, lonBin),
        centerLat: v.latSum / v.count,
        centerLon: v.lonSum / v.count,
        craterCount: v.count,
        densityPerDeg2: density,
        medianMediumCraterKm: medDiam,
      };
    })
    .filter((b) => b.craterCount >= 5);

  const landingSites = [...southRanked]
    .sort((a, b) => a.densityPerDeg2 - b.densityPerDeg2)
    .slice(0, 8)
    .map((s, i) => ({
      rank: i + 1,
      role: 'landing',
      ...s,
      rationale: 'Lowest crater density in South Pole bins → smoother terrain for landing.',
      dataBacked: true,
    }));

  const miningSites = [...southRanked]
    .sort((a, b) => b.densityPerDeg2 - a.densityPerDeg2)
    .slice(0, 6)
    .map((s, i) => ({
      rank: i + 1,
      role: 'mining',
      ...s,
      rationale:
        'Higher crater density suggests more impact exposure; medium craters may expose subsurface material. Requires external ice/element maps for resource claims.',
      dataBacked: 'partial',
    }));

  const habitationSites = [...southRanked]
    .map((s) => ({
      ...s,
      score:
        -s.densityPerDeg2 * 0.6 +
        (s.medianMediumCraterKm ? 0.2 : 0) +
        (s.latMin >= -70 ? 0.15 : 0),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 6)
    .map((s, i) => ({
      rank: i + 1,
      role: 'habitation',
      ...s,
      rationale:
        'Balances moderate density (not highest hazard) with polar latitude band; illumination/ice/relay need external datasets.',
      dataBacked: 'partial',
    }));

  const heatmap = [...globalBins.entries()]
    .map(([key, v]) => {
      const [latBin, lonBin] = key.split(',').map(Number);
      return { latBin, lonBin, count: v.count };
    })
    .sort((a, b) => b.count - a.count)
    .slice(0, 5000);

  const challengeSummaries = {
    challenge1: {
      title: 'Loading and Inspecting the Dataset',
      columns: [LAT_COL, LON_COL, DIAM_COL, 'CRATER_ID'],
      totalRecords: stats.totalRows,
      validAfterClean: stats.validRows,
      droppedMissing: stats.droppedMissing,
      droppedOutOfSizeRange: stats.droppedSize,
    },
    challenge2: {
      title: 'Basic Crater Statistics and Cleaning',
      filters: { minDiameterKm: MIN_DIAM_KM, maxDiameterKm: MAX_DIAM_KM },
      statistics: craterStats,
    },
    challenge3: {
      title: 'Mapping Crater Density',
      binSizeDegrees: BIN_SIZE,
      topDenseBinsGlobal: heatmap.slice(0, 15),
    },
    challenge4: {
      title: 'Selecting Safe Lunar Base Sites (South Pole)',
      constraint: { latMin: SOUTH_POLE_LAT_MIN, latMax: SOUTH_POLE_LAT_MAX, binSize: BIN_SIZE },
      landingSites,
    },
    challenge5: {
      title: 'Identifying Meteorite Mining Opportunities',
      miningSites,
      note: 'Impact flux and water-ice claims require external sources — see EVIDENCE_TABLE.md',
    },
  };

  const mission = {
    generatedAt: new Date().toISOString(),
    mission: 'Artemis II — Lunar Site Selection',
    dataset: 'Robbins et al. 2018 Lunar Crater Database',
    csvPath: CSV_PATH,
    sites: {
      landing: landingSites,
      habitation: habitationSites,
      mining: miningSites,
    },
    heatmapSample: heatmap,
    mediumCraterSample: mediumCraters.slice(0, 500),
    summaries: challengeSummaries,
    hallucinationWarnings: [
      'Water ice / PSR abundance — needs LOLA + neutron / PSR maps',
      'Solar illumination persistence — needs illumination model',
      'Slope / terrain hazards — needs LOLA DEM slope',
      'Earth visibility / relay — needs comm geometry model',
      'Meteoroid flux (impacts/year) — needs flux model, not crater CSV',
      'Weighted scores (e.g. Sverdrup-Henson 8.9) — needs explicit rubric + fused data',
    ],
  };

  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(path.join(OUT_DIR, 'mission_sites.json'), JSON.stringify(mission, null, 2));
  fs.writeFileSync(path.join(OUT_DIR, 'challenge_reports.json'), JSON.stringify(challengeSummaries, null, 2));

  console.log('\nArtemis II analysis complete');
  console.log(`  Valid craters: ${stats.validRows.toLocaleString()}`);
  console.log(`  South pole craters: ${stats.southPoleCraters.toLocaleString()}`);
  console.log(`  Landing sites: ${landingSites.length}`);
  console.log(`  Habitation sites: ${habitationSites.length}`);
  console.log(`  Mining sites: ${miningSites.length}`);
  console.log(`  → ${path.join(OUT_DIR, 'mission_sites.json')}`);
}

loadAndAnalyze().catch((err) => {
  console.error(err);
  process.exit(1);
});
