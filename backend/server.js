const fs = require("fs");
const path = require("path");
const express = require("express");
const cors = require("cors");

const ALL_YEAR_KEY = "ALL YEAR";
const ALL_YEAR_ALIASES = new Set([
  "all",
  "all-year",
  "all_year",
  "all year",
  ALL_YEAR_KEY.toLowerCase(),
]);

const DATA_PATH =
  process.env.DB_PATH || path.join(__dirname, "build_jsondb", "db.json");

function loadData() {
  const raw = fs.readFileSync(DATA_PATH, "utf-8");
  return JSON.parse(raw);
}

const normalizeCity = (name) =>
  name ? name.toString().toLowerCase().replace(/\s+/g, "") : "";

const normalizeQuarter = (value) =>
  value ? value.toString().toLowerCase() : "";

const isAllYearQuarter = (value) =>
  ALL_YEAR_ALIASES.has(normalizeQuarter(value));

function flattenListings(db, options = {}) {
  const { quarter, preferAllYear = false, excludeAllYear = false } = options;
  const result = [];
  for (const [country, cities] of Object.entries(db || {})) {
    for (const [city, quarters] of Object.entries(cities || {})) {
      const entries = Object.entries(quarters || {});
      const normalizedQuarter = isAllYearQuarter(quarter) ? ALL_YEAR_KEY : quarter;
      let selectedEntries = entries;

      if (normalizedQuarter) {
        const q = normalizeQuarter(normalizedQuarter);
        selectedEntries = entries.filter(([key]) => normalizeQuarter(key) === q);
      } else if (preferAllYear && quarters[ALL_YEAR_KEY]) {
        selectedEntries = [[ALL_YEAR_KEY, quarters[ALL_YEAR_KEY]]];
      }

      if (excludeAllYear) {
        selectedEntries = selectedEntries.filter(([key]) => key !== ALL_YEAR_KEY);
      }

      for (const [quarterKey, files] of selectedEntries) {
        for (const rows of Object.values(files || {})) {
          if (!Array.isArray(rows)) continue;
          for (const row of rows) {
            result.push({
              country,
              city,
              quarter: quarterKey,
              ...row,
            });
          }
        }
      }
    }
  }
  return result;
}

function buildCityStats(listings) {
  const byCity = new Map();
  for (const row of listings) {
    const key = `${row.country}|${row.city}`;
    if (!byCity.has(key)) {
      byCity.set(key, {
        id: key,
        country: row.country,
        city: row.city,
        listingCount: 0,
        occSum: 0,
        occCount: 0,
        has_anomaly: false,
      });
    }
    const entry = byCity.get(key);
    entry.listingCount += 1;
    const occ = Number(row.estimated_occupancy_l365d);
    const avail = Number(row.availability_365);
    if (!Number.isNaN(occ)) {
      entry.occSum += occ;
      entry.occCount += 1;
    }

    const hasOccValue = !Number.isNaN(occ);
    const occAnomaly = hasOccValue && occ >= 300;
    const shouldCheckAvail = !hasOccValue; // only when occupancy is null/absent
    const availAnomaly = shouldCheckAvail && !Number.isNaN(avail) && avail < 65;
    if (occAnomaly || availAnomaly) entry.has_anomaly = true;
  }

  return Array.from(byCity.values()).map((c) => ({
    ...c,
    avg_occupancy: c.occCount ? c.occSum / c.occCount : null,
  }));
}

function createApp() {
  const app = express();
  app.use(cors());

  const db = loadData();
  const listingsByQuarter = flattenListings(db, { excludeAllYear: true });
  const listingsAllYear = flattenListings(db, { preferAllYear: true });
  const cityStats = buildCityStats(listingsAllYear);

  app.get("/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.get("/listings", (req, res) => {
    const { country, city, quarter, limit } = req.query;
    const useAllYear = !quarter || isAllYearQuarter(quarter);
    const baseList = listingsAllYear.length ? listingsAllYear : listingsByQuarter;
    let filtered = useAllYear ? baseList : listingsByQuarter;

    if (country) {
      const c = country.toLowerCase();
      filtered = filtered.filter((r) => (r.country || "").toLowerCase() === c);
    }
    if (city) {
      const c = normalizeCity(city);
      filtered = filtered.filter((r) => normalizeCity(r.city) === c);
    }
    if (quarter && !useAllYear) {
      const q = quarter.toLowerCase();
      filtered = filtered.filter((r) => (r.quarter || "").toLowerCase() === q);
    }
    if (limit) {
      const n = Number(limit);
      if (!Number.isNaN(n) && n > 0) {
        filtered = filtered.slice(0, n);
      }
    }
    res.json(filtered);
  });

  app.get("/city-stats", (_req, res) => {
    res.json(cityStats);
  });

  app.get("/cities", (_req, res) => {
    res.json(
      cityStats.map((c) => ({
        id: c.id,
        country: c.country,
        city: c.city,
        has_anomaly: c.has_anomaly,
      }))
    );
  });

  return app;
}

const PORT = process.env.PORT || 3000;
createApp().listen(PORT, () => {
  console.log(`API running on http://localhost:${PORT}`);
  console.log(`Using data from ${DATA_PATH}`);
});
