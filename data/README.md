# Data (not in git)

**Clone this repo?** Run from the project root:

```bash
npm run download
```

That downloads and extracts the Robbins lunar crater database (~92 MB) from USGS.

- **Dataset page:** https://astrogeology.usgs.gov/search/map/Moon/Research/Craters/lunar_crater_database_robbins_2018  
- **Direct download (~92 MB zip):** https://astrogeology.usgs.gov/ckan/dataset/f89f5478-b69a-486c-b9b5-30d7b0c5ad2b/resource/c4f25cc2-4f8a-4207-a845-5e176da3ac5a/download/lunar_crater_database_robbins_2018

Then run `npm run analyze` to generate `output/mission_sites.json`.
