<template>
  <div class="page">
    <AppHeader />

    <main class="container">
      <h1 class="title">Detected anomalies - {{ cityTitle }}</h1>
      <p class="subtitle">Anomalies found in neighbourhoods of {{ cityTitle }} (last 12 months)</p>

      <div class="content">
        <section class="chart-card">
            <div class="anomaly-list" style="max-height: 590px; overflow-y: auto; overflow-x: hidden;">
              <div v-if="loading" class="anomaly-empty">Loading anomalies...</div>
              <div v-else-if="error" class="anomaly-empty">{{ error }}</div>
              <div v-else-if="!filteredAnomalies.length" class="anomaly-empty">
                No anomalies found for the current filters.
              </div>
              <div v-else v-for="item in filteredAnomalies" :key="item.id" class="anomaly-item">
                <span class="dot" :class="item.type"></span>
                <div class="anomaly-text">
                <div class="name">{{ item.name }}</div>
                <div class="meta">{{ item.neighbourhood }}</div>
                <div class="desc">{{ item.desc }}</div>
                </div>
              </div>
            </div>
        </section>

        <aside class="options-col">
          <div class="options-card">
            <h3>Caption</h3>
            <div class="legend-row">🔴 High occupancy (&gt;=300 days)</div>
            <div class="legend-row">
              🟠 Price spike anomaly
            </div>
          </div>
          <div class="options-card">
            <h3>Filters</h3>
            <div class="opt-group">
              <div class="opt-title">Type of anomaly</div>
              <label><input type="checkbox" v-model="draftFilters.types.high" /> High occupancy</label>
              <label><input type="checkbox" v-model="draftFilters.types.spike" /> Price spike</label>
            </div>
            <div class="opt-group">
              <div class="opt-title">Neighbourhood</div>
              <select v-model="draftFilters.neighbourhood">
                <option value="All">All</option>
                <option v-for="name in neighbourhoodOptions" :key="name" :value="name">
                  {{ name }}
                </option>
              </select>
            </div>
            <div class="opt-group">
              <div class="opt-title">Price Range</div>
              <div class="chip">{{ formattedPriceRange }}</div>
              <div class="range-dual">
                <div class="range-track" :style="priceTrackStyle"></div>
              <input
                :key="`min-${priceKey}`"
                type="range"
                :min="priceLimits.min"
                :max="priceLimits.max"
                v-model.number="draftFilters.minPrice"
                @input="syncMinPrice"
              />
              <input
                :key="`max-${priceKey}`"
                type="range"
                :min="priceLimits.min"
                :max="priceLimits.max"
                v-model.number="draftFilters.maxPrice"
                @input="syncMaxPrice"
              />
              </div>
            </div>
            <button class="apply-btn" :disabled="!hasPendingFilters" @click="applyFilters">
              Apply Filters
            </button>
          </div>
        </aside>
      </div>

      <div class="actions">
        <button class="nav-btn" @click="goBack">
          <span class="arrow">⬅</span>
          Back to city overview
        </button>
        <button class="nav-btn secondary">Generate report (PDF)</button>
      </div>
    </main>
  </div>
</template>

<script setup>
import { computed, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { formatCityName } from "../utils/city";
import AppHeader from "../components/AppHeader.vue";
import { apiGet } from "../services/api";

const props = defineProps({ city: String });
const router = useRouter();

const cityTitle = computed(() => formatCityName(props.city));

const listings = ref([]);
const loading = ref(false);
const error = ref("");

const createFilters = () => ({
  types: {
    high: true,
    spike: true,
  },
  neighbourhood: "All",
  minPrice: 0,
  maxPrice: 0,
});

const draftFilters = ref(createFilters());
const appliedFilters = ref(createFilters());
const priceLimits = ref({ min: 0, max: 0 });

const hasPendingFilters = computed(() => {
  const d = draftFilters.value;
  const a = appliedFilters.value;
  return (
    d.neighbourhood !== a.neighbourhood ||
    d.types.high !== a.types.high ||
    d.types.spike !== a.types.spike ||
    d.minPrice !== a.minPrice ||
    d.maxPrice !== a.maxPrice
  );
});

const applyFilters = () => {
  appliedFilters.value = {
    types: { ...draftFilters.value.types },
    neighbourhood: draftFilters.value.neighbourhood,
    minPrice: draftFilters.value.minPrice,
    maxPrice: draftFilters.value.maxPrice,
  };
};

const priceKey = computed(
  () => `${priceLimits.value.min}-${priceLimits.value.max}`
);

const formattedPriceRange = computed(() => {
  const min = Math.round(draftFilters.value.minPrice);
  const max = Math.round(draftFilters.value.maxPrice);
  return `${min}€ - ${max}€`;
});

const priceTrackStyle = computed(() => {
  const min = priceLimits.value.min;
  const max = priceLimits.value.max;
  const span = max - min || 1;
  const start = ((draftFilters.value.minPrice - min) / span) * 100;
  const end = ((draftFilters.value.maxPrice - min) / span) * 100;
  return {
    background: `linear-gradient(90deg, #d0dbe3 ${start}%, #2c8a8d ${start}%, #2c8a8d ${end}%, #d0dbe3 ${end}%)`,
  };
});

const clampFilters = (filters, limits) => {
  const minLimit = Number.isFinite(limits.min) ? limits.min : 0;
  const maxLimit = Number.isFinite(limits.max) ? limits.max : minLimit;
  const minValue = Number.isFinite(filters.minPrice) ? filters.minPrice : minLimit;
  const maxValue = Number.isFinite(filters.maxPrice) ? filters.maxPrice : maxLimit;
  const clampedMin = Math.max(minLimit, Math.min(minValue, maxLimit));
  const clampedMax = Math.min(maxLimit, Math.max(maxValue, minLimit));
  return {
    ...filters,
    minPrice: Math.min(clampedMin, clampedMax),
    maxPrice: Math.max(clampedMin, clampedMax),
  };
};

const syncMinPrice = () => {
  const clamped = clampFilters(draftFilters.value, priceLimits.value);
  draftFilters.value.minPrice = clamped.minPrice;
  if (draftFilters.value.minPrice > draftFilters.value.maxPrice) {
    draftFilters.value.maxPrice = draftFilters.value.minPrice;
  }
};

const syncMaxPrice = () => {
  const clamped = clampFilters(draftFilters.value, priceLimits.value);
  draftFilters.value.maxPrice = clamped.maxPrice;
  if (draftFilters.value.maxPrice < draftFilters.value.minPrice) {
    draftFilters.value.minPrice = draftFilters.value.maxPrice;
  }
};

const neighbourhoodOptions = computed(() => {
  const names = new Set();
  listings.value.forEach((row) => {
    const name = row.neighbourhood_cleansed || row.neighbourhood;
    if (name) names.add(name);
  });
  return Array.from(names).sort((a, b) => a.localeCompare(b));
});

const parseNumber = (value) => {
  if (value === null || value === undefined || value === "") return Number.NaN;
  const num = Number(value);
  return Number.isFinite(num) ? num : Number.NaN;
};

const parsePrice = (value) => {
  if (value === null || value === undefined) return Number.NaN;
  const cleaned = String(value).replace(/[^0-9.,-]/g, "");
  if (!cleaned) return Number.NaN;
  const normalized = cleaned.replace(/,/g, "");
  const num = Number(normalized);
  return Number.isFinite(num) ? num : Number.NaN;
};

const computePriceStats = (rows) => {
  const values = rows
    .map((row) => parsePrice(row.price))
    .filter((v) => Number.isFinite(v));
  if (!values.length) {
    return { mean: 0, std: 0, threshold: 0 };
  }
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const variance =
    values.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / values.length;
  const std = Math.sqrt(variance);
  const threshold = Math.max(mean * 3, mean + std * 2);
  return { mean, std, threshold };
};

const filterRows = (rows, filters) => {
  const minPrice = Number(filters.minPrice);
  const maxPrice = Number(filters.maxPrice);
  return rows.filter((row) => {
    const neighbourhood = row.neighbourhood_cleansed || row.neighbourhood || "Unknown";
    if (filters.neighbourhood !== "All" && neighbourhood !== filters.neighbourhood) {
      return false;
    }
    if (Number.isFinite(minPrice) && Number.isFinite(maxPrice)) {
      const price = parsePrice(row.price);
      if (!Number.isFinite(price)) return false;
      if (price < minPrice || price > maxPrice) return false;
    }
    return true;
  });
};

const anomalies = computed(() => {
  const results = [];
  const baseRows = listings.value;
  const filteredRows = filterRows(baseRows, appliedFilters.value);
  const { mean, threshold } = computePriceStats(filteredRows);

  filteredRows.forEach((row) => {
    const id = row.id || `${row.listing_url || row.name || Math.random()}`;
    const name = row.name || `Listing ${id}`;
    const neighbourhood = row.neighbourhood_cleansed || row.neighbourhood || "Unknown";
    const occ = parseNumber(row.estimated_occupancy_l365d);
    const price = parsePrice(row.price);
    const nameLower = String(name).toLowerCase();

    const hasOcc = Number.isFinite(occ);

    const occAnomaly = hasOcc && occ >= 300;
    const highOccupancy = nameLower.includes("high occupancy") || occAnomaly;
    const priceSpike =
      nameLower.includes("price spike") ||
      (Number.isFinite(price) && threshold > 0 && price >= threshold);
    if (highOccupancy) {
      results.push({
        id: `${id}-high`,
        type: "high",
        name,
        neighbourhood,
        price,
        desc: `High occupancy (${hasOcc ? Math.round(occ) : "?"} days)`,
      });
    }

    if (priceSpike && !highOccupancy) {
      results.push({
        id: `${id}-spike`,
        type: "spike",
        name,
        neighbourhood,
        price,
        desc: `Price spike (€${Math.round(price)} vs avg €${Math.round(mean)})`,
      });
    }
  });

  return results;
});

const filteredAnomalies = computed(() => {
  const { types, neighbourhood, minPrice, maxPrice } = appliedFilters.value;
  return anomalies.value.filter((item) => {
    if (neighbourhood !== "All" && item.neighbourhood !== neighbourhood) return false;
    if (item.type === "high" && !types.high) return false;
    if (item.type === "spike" && !types.spike) return false;
    if (Number.isFinite(minPrice) && Number.isFinite(maxPrice)) {
      if (!Number.isFinite(item.price)) return false;
      if (item.price < minPrice || item.price > maxPrice) return false;
    }
    return true;
  });
});

const loadListings = async () => {
  if (!props.city) return;
  loading.value = true;
  error.value = "";
  try {
    const qp = new URLSearchParams();
    qp.set("city", props.city);
    listings.value = await apiGet(`/listings?${qp.toString()}`);
    const pricesAll = listings.value
      .map((row) => parsePrice(row.price))
      .filter((v) => Number.isFinite(v));
    const minPrice = pricesAll.length ? Math.floor(Math.min(...pricesAll)) : 0;
    const maxPrice = pricesAll.length ? Math.ceil(Math.max(...pricesAll)) : 0;
    priceLimits.value = { min: minPrice, max: maxPrice };
    draftFilters.value = {
      ...draftFilters.value,
      minPrice,
      maxPrice,
    };
    appliedFilters.value = {
      ...appliedFilters.value,
      minPrice,
      maxPrice,
    };
    const names = new Set(neighbourhoodOptions.value);
    if (!names.has(draftFilters.value.neighbourhood)) {
      draftFilters.value.neighbourhood = "All";
    }
    if (!names.has(appliedFilters.value.neighbourhood)) {
      appliedFilters.value.neighbourhood = "All";
    }
  } catch (err) {
    error.value = "Unable to load anomalies for this city.";
  } finally {
    loading.value = false;
  }
};

watch(
  () => props.city,
  () => {
    loadListings();
  },
  { immediate: true }
);

const goBack = () => {
  router.push(`/city/${props.city}`);
};
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: #f6fbfb;
}
.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px 20px 40px;
}
.title {
  margin: 10px 0 8px;
  font-size: 32px;
  color: #c04c36;
  font-weight: 800;
}
.subtitle {
  margin: 0 0 18px;
  color: #1b2d4b;
  font-size: 18px;
  font-weight: 800;
}
.content {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 16px;
  align-items: start;
}
.chart-card {
  background: #b7d6d8;
  border-radius: 16px;
  padding: 14px;
  box-shadow: 0 12px 24px rgba(16, 40, 73, 0.12);
}
.anomaly-list {
  background: #f5f8fa;
  border-radius: 14px;
  padding: 12px;
  box-shadow: 0 14px 28px rgba(31, 120, 130, 0.2);
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.anomaly-item {
  background: #d7e6ec;
  border-radius: 14px;
  padding: 10px 12px;
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 10px;
  align-items: center;
  box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.05);
}
.icon {
  width: 28px;
  height: 28px;
}
.anomaly-text .name {
  font-weight: 800;
  color: #1b2d4b;
}
.anomaly-text .desc {
  font-weight: 600;
  color: #1b2d4b;
  font-size: 13px;
}
.anomaly-text .meta {
  font-weight: 700;
  color: rgba(27, 45, 75, 0.7);
  font-size: 12px;
  margin-top: 2px;
}
.options-card {
  background: #b7d6d8;
  border-radius: 18px;
  padding: 16px;
  box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.04), 0 12px 24px rgba(16, 40, 73, 0.12);
  color: #1b2d4b;
}

.options-col {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.options-card h3 {
  text-align: left;
  margin: 0 0 12px;
  font-size: 22px;
  color: #18325a;
}
.opt-group {
  margin-bottom: 12px;
  font-weight: 800;
}

.opt-group input{
  accent-color: #28848b;
}

.opt-title {
  margin-bottom: 6px;
}
.legend-row {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 700;
  margin: 4px 0;
}
.dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  display: inline-block;
}
.dot.high {
  background: #e82121;
}
.dot.spike {
  background: #f89c27;
}
.dot.inactive {
  background: #f6d433;
}
.options-card label {
  display: flex;
  align-items: center;
  gap: 6px;
  font-weight: 700;
}
.options-card input[type="checkbox"] {
  width: 16px;
  height: 16px;
}
.options-card select {
  padding: 8px 10px;
  border-radius: 10px;
  border: none;
  background: rgba(255, 255, 255, 0.4);
  font-weight: 700;
  color: #1b2d4b;
}
.chip {
  display: inline-flex;
  padding: 8px 12px;
  background: #e1f0f2;
  border-radius: 12px;
  font-weight: 700;
  color: #1b2d4b;
  margin-bottom: 6px;
}
.range-dual {
  position: relative;
  height: 26px;
}
.range-track {
  position: absolute;
  left: 4px;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  height: 10px;
  border-radius: 8px;
  background: #d0dbe3;
}
.range-dual input[type="range"] {
  position: absolute;
  left: 0;
  right: 8px;
  top: 0;
  bottom: 0;
  width: calc(100% - 4px);
  background: transparent;
  pointer-events: none;
  appearance: none;
  -webkit-appearance: none;
}
.range-dual input[type="range"]::-webkit-slider-thumb {
  pointer-events: auto;
  appearance: none;
  -webkit-appearance: none;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #2c8a8d53;
  backdrop-filter: blur(3px);
  border: none;
  box-shadow: 0 6px 12px rgba(44, 138, 141, 0.35);
  cursor: pointer;
}
.range-dual input[type="range"]::-moz-range-thumb {
  pointer-events: auto;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #2c8a8d;
  border: none;
  box-shadow: 0 6px 12px rgba(44, 138, 141, 0.35);
  cursor: pointer;
}
.range-dual input[type="range"]::-moz-range-track {
  background: transparent;
}
.apply-btn {
  margin-top: 8px;
  width: 100%;
  padding: 12px 10px;
  border: none;
  border-radius: 14px;
  background: #2c8a8d;
  color: #fff;
  font-weight: 800;
  cursor: pointer;
  transition: opacity 120ms ease;
}
.apply-btn:disabled {
  cursor: not-allowed;
  opacity: 0.7;
}
.anomaly-empty {
  padding: 12px;
  font-weight: 700;
  color: #1b2d4b;
  opacity: 0.7;
}

.actions {
  margin-top: 18px;
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.nav-btn {
  border: none;
  background: #2c8a8d;
  color: #fff;
  padding: 12px 16px;
  border-radius: 16px;
  font-weight: 800;
  box-shadow: 0 12px 24px rgba(44, 138, 141, 0.2);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.nav-btn.secondary {
  background: #1b2d4b;
}

.arrow {
  font-size: 18px;
}

@media (max-width: 900px) {
  .content {
    grid-template-columns: 1fr;
  }
}
</style>
