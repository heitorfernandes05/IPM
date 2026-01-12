<template>
  <div class="page">
    <AppHeader />

    <main class="container">
      <div class="header">
        <div class="title-block">
          <h1 class="title">Compare cities</h1>
          <p class="subtitle">{{ subtitle }}</p>
        </div>
        <div class="selected-tags">
          <span
            v-for="slug in selectedCities"
            :key="slug"
            class="tag"
          >
            {{ cityLabel(slug) }}
            <button
              class="tag-remove"
              @click="removeCity(slug)"
            >
              x
            </button>
          </span>
        </div>
      </div>

      <div class="content">
        <section class="chart-card">
          <VChart ref="chartRef" v-if="chartReady" class="chart" :option="chartOption" autoresize />
          <div v-else class="placeholder">
            <span v-if="selectedCities.length === 0">
              Select cities to compare.
            </span>
            <span v-else-if="loading">Loading chart data...</span>
            <span v-else>No data available for the current filters.</span>
          </div>
        </section>

        <aside class="side">
          <section class="choose-card">
            <div class="panel-title">Choose cities</div>
            <div class="search-row">
              <input
                v-model="citySearch"
                type="text"
                placeholder="Search"
                aria-label="Search cities"
              />
              <span class="search-icon" aria-hidden="true"></span>
            </div>
            <div class="city-list">
              <button
                v-for="city in filteredCityOptions"
                :key="city.slug"
                class="city-option"
                :class="{ selected: selectionSet.has(city.slug) }"
                :disabled="limitReached && !selectionSet.has(city.slug)"
                :aria-pressed="selectionSet.has(city.slug)"
                @click="toggleCity(city.slug)"
              >
                <span class="city-option-label">{{ city.name }}</span>
                <span
                  v-if="selectionSet.has(city.slug)"
                  class="city-option-remove"
                  aria-hidden="true"
                >
                  x
                </span>
              </button>
            </div>
            <div class="limit-note">
              {{ selectedCities.length }}/{{ compareLimit }} selected
            </div>
          </section>

          <section class="options-card">
            <div class="panel-title">Options</div>
            <div class="options-grid">
              <div class="opt-group">
                <div class="opt-title">Type of Property</div>
                <label><input type="checkbox" v-model="roomFilters.entire" /> Entire Home</label>
                <label><input type="checkbox" v-model="roomFilters.private" /> Private Room</label>
                <label><input type="checkbox" v-model="roomFilters.shared" /> Shared Room</label>
                <label><input type="checkbox" v-model="roomFilters.hotel" /> Hotel Room</label>
              </div>
              <div class="opt-group">
                <div class="opt-title">Type of Graph</div>
                <label><input type="radio" value="price" v-model="metric" /> Price/night</label>
                <label><input type="radio" value="reviews" v-model="metric" /> Reviews per month</label>
                <label><input type="radio" value="occupancy" v-model="metric" /> Occupancy</label>
                <label><input type="radio" value="listings" v-model="metric" /> Listings</label>
              </div>
            </div>
            <div class="price-range">
              <div class="price-row">
                <div class="opt-title">Price Range</div>
                <div class="price-values">
                  {{ normalizedPriceRange.min }} - {{ normalizedPriceRange.max }} EUR
                </div>
              </div>
              <div class="price-slider">
                <div class="price-track"></div>
                <div class="price-fill" :style="priceFillStyle"></div>
                <input
                  v-model.number="priceRange.min"
                  class="price-thumb min"
                  type="range"
                  :min="priceMinLimit"
                  :max="priceMaxLimit"
                  :step="priceStep"
                  aria-label="Minimum price"
                  @input="handleMinInput"
                />
                <input
                  v-model.number="priceRange.max"
                  class="price-thumb max"
                  type="range"
                  :min="priceMinLimit"
                  :max="priceMaxLimit"
                  :step="priceStep"
                  aria-label="Maximum price"
                  @input="handleMaxInput"
                />
              </div>
            </div>
          </section>
        </aside>
      </div>

      <div class="actions">
        <button class="nav-btn" @click="goBack">&larr; Back to city overview</button>
        <button class="nav-btn" @click="generateReport">
          Generate report (PDF)
        </button>
      </div>

      <p v-if="error" class="err">{{ error }}</p>
    </main>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref, watch, nextTick } from "vue";
import { use } from "echarts/core";
import { BarChart } from "echarts/charts";
import { GridComponent, TooltipComponent } from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";
import VChart from "vue-echarts";
import AppHeader from "../components/AppHeader.vue";
import { apiGet } from "../services/api";
import { useCitiesStore } from "../store/store";
import { formatCityName } from "../utils/city";
import { useRoute, useRouter } from "vue-router";

use([CanvasRenderer, BarChart, GridComponent, TooltipComponent]);

const props = defineProps({ city: String });
const route = useRoute();
const router = useRouter();
const store = useCitiesStore();
const chartRef = ref(null);

const compareLimit = 5;
const priceMinLimit = 0;
const priceMaxLimit = 1000;
const priceStep = 10;
const citySearch = ref("");
const selectedCities = ref([]);
const metric = ref("price");
const roomFilters = reactive({
  entire: true,
  private: true,
  shared: true,
  hotel: true,
});
const priceRange = reactive({
  min: priceMinLimit,
  max: priceMaxLimit,
});

const metricsByCity = ref({});
const loading = ref(false);
const error = ref("");

const listingsCache = new Map();
let refreshId = 0;

const normalizeCity = (name) =>
  name ? name.toString().toLowerCase().replace(/\s+/g, "") : "";

const cityOptions = computed(() => {
  return store.cityStatsList
    .map((c) => {
      const slug = normalizeCity(c.city);
      const name = c.city ? formatCityName(c.city) : "Unknown";
      return {
        slug,
        name,
        country: c.country,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
});

const selectionSet = computed(() => new Set(selectedCities.value));
const limitReached = computed(() => selectedCities.value.length >= compareLimit);
const normalizedPriceRange = computed(() => {
  const minRaw = Number(priceRange.min);
  const maxRaw = Number(priceRange.max);
  const minValue = Number.isFinite(minRaw) ? minRaw : priceMinLimit;
  const maxValue = Number.isFinite(maxRaw) ? maxRaw : priceMaxLimit;
  const min = Math.max(priceMinLimit, Math.min(minValue, maxValue));
  const max = Math.min(priceMaxLimit, Math.max(minValue, maxValue));
  return { min, max };
});
const priceFilterActive = computed(() => {
  const { min, max } = normalizedPriceRange.value;
  return min > priceMinLimit || max < priceMaxLimit;
});
const priceFillStyle = computed(() => {
  const { min, max } = normalizedPriceRange.value;
  const range = priceMaxLimit - priceMinLimit || 1;
  const left = ((min - priceMinLimit) / range) * 100;
  const right = 100 - ((max - priceMinLimit) / range) * 100;
  return { left: `${left}%`, right: `${right}%` };
});

const filteredCityOptions = computed(() => {
  const q = citySearch.value.trim().toLowerCase();
  return q
    ? cityOptions.value.filter((c) => c.name.toLowerCase().includes(q))
    : cityOptions.value;
});

const cityLabel = (slug) =>
  cityOptions.value.find((c) => c.slug === slug)?.name || slug;

const metricMeta = {
  price: { label: "average price per night", unit: " EUR", digits: 0 },
  occupancy: { label: "average occupancy", unit: "%", digits: 1 },
  reviews: { label: "reviews per month", unit: "", digits: 2 },
  listings: { label: "listings", unit: "", digits: 0 },
};

const subtitle = computed(() => {
  const metricLabel = metricMeta[metric.value]?.label || "metric";
  const primary = selectedCities.value.length
    ? cityLabel(selectedCities.value[0])
    : "selected cities";
  return `Comparison of ${metricLabel} between ${primary} and other cities.`;
});

const chartReady = computed(() => {
  if (!selectedCities.value.length) return false;
  return selectedCities.value.every((slug) => metricsByCity.value[slug]);
});

const formatMetricValue = (value) => {
  const meta = metricMeta[metric.value] || { unit: "", digits: 0 };
  if (!Number.isFinite(value)) return "n/a";
  const digits = meta.digits ?? 0;
  const formatted = digits ? Number(value).toFixed(digits) : Math.round(value).toString();
  return meta.unit ? `${formatted}${meta.unit}` : formatted;
};

const chartOption = computed(() => {
  const labels = selectedCities.value.map((slug) => cityLabel(slug));
  const values = selectedCities.value.map((slug) => {
    const data = metricsByCity.value[slug];
    return data ? data[metric.value] : 0;
  });
  const meta = metricMeta[metric.value] || { label: "" };
  return {
    grid: { left: 52, right: 18, top: 20, bottom: 40 },
    tooltip: {
      trigger: "axis",
      formatter: (params) => {
        const p = Array.isArray(params) ? params[0] : params;
        return `${p.axisValue}<br/>${formatMetricValue(p.value)}`;
      },
    },
    xAxis: {
      type: "category",
      data: labels,
      axisLabel: { color: "#1b2d4b", fontWeight: 700, fontSize: 12 },
      axisTick: { alignWithLabel: true },
    },
    yAxis: {
      type: "value",
      name: meta.label,
      nameLocation: "middle",
      nameGap: 40,
      nameTextStyle: { color: "#1b2d4b", fontWeight: 700, fontSize: 12 },
      axisLabel: {
        color: "#1b2d4b",
        fontWeight: 700,
        fontSize: 11,
        formatter: (value) => formatMetricValue(value),
      },
      splitLine: { lineStyle: { color: "rgba(0, 0, 0, 0.08)" } },
    },
    series: [
      {
        type: "bar",
        data: values,
        barWidth: 38,
        itemStyle: { color: "#2b6d73" },
        emphasis: { itemStyle: { color: "#1c4f54" } },
      },
    ],
  };
});

const parseCitiesFromRoute = () => {
  const raw = route.query.cities;
  let list = [];
  if (typeof raw === "string") list = raw.split(",");
  if (Array.isArray(raw)) list = raw.flatMap((entry) => entry.split(","));
  if (!list.length && props.city) list = [props.city];
  return list.map(normalizeCity).filter(Boolean);
};

const ensureSelection = (list) => {
  const unique = Array.from(new Set(list));
  let result = unique;
  if (cityOptions.value.length) {
    const available = new Set(cityOptions.value.map((c) => c.slug));
    result = result.filter((slug) => available.has(slug));
  }
  return result.slice(0, compareLimit);
};

const applyRouteSelection = () => {
  const list = ensureSelection(parseCitiesFromRoute());
  if (list.length) {
    selectedCities.value = list;
  }
};

const syncRoute = () => {
  if (!selectedCities.value.length) return;
  router.replace({
    name: "compare",
    params: { city: selectedCities.value[0] },
    query: { ...route.query, cities: selectedCities.value.join(",") },
  });
};

const toggleCity = (slug) => {
  if (!slug) return;
  if (selectionSet.value.has(slug)) {
    selectedCities.value = selectedCities.value.filter((s) => s !== slug);
  } else {
    if (selectedCities.value.length >= compareLimit) return;
    selectedCities.value = [...selectedCities.value, slug];
  }
  syncRoute();
};

const removeCity = (slug) => {
  if (!selectionSet.value.has(slug)) return;
  selectedCities.value = selectedCities.value.filter((s) => s !== slug);
  syncRoute();
};

const roomTypeKey = (value) => {
  const v = String(value || "").toLowerCase();
  if (v.includes("entire")) return "entire";
  if (v.includes("private")) return "private";
  if (v.includes("shared")) return "shared";
  if (v.includes("hotel")) return "hotel";
  return "other";
};

const parsePrice = (value) => {
  if (typeof value === "number") return value;
  if (!value) return Number.NaN;
  const cleaned = String(value).replace(/[^0-9.,-]/g, "");
  if (!cleaned) return Number.NaN;
  const normalized = cleaned.replace(",", ".");
  const num = Number(normalized);
  return Number.isFinite(num) ? num : Number.NaN;
};

const computeMetrics = (rows) => {
  let priceSum = 0;
  let priceCount = 0;
  let occSum = 0;
  let occCount = 0;
  let reviewsSum = 0;
  let reviewsCount = 0;

  for (const row of rows) {
    const price = parsePrice(row.price);
    if (Number.isFinite(price)) {
      priceSum += price;
      priceCount += 1;
    }
    const occ = Number(row.estimated_occupancy_l365d);
    if (Number.isFinite(occ)) {
      occSum += occ;
      occCount += 1;
    }
    const reviews = Number(row.reviews_per_month);
    if (Number.isFinite(reviews)) {
      reviewsSum += reviews;
      reviewsCount += 1;
    }
  }

  return {
    price: priceCount ? priceSum / priceCount : 0,
    occupancy: occCount ? occSum / occCount : 0,
    reviews: reviewsCount ? reviewsSum / reviewsCount : 0,
    listings: rows.length,
  };
};

const getCityListings = async (slug) => {
  if (listingsCache.has(slug)) return listingsCache.get(slug);
  const qp = new URLSearchParams();
  qp.set("city", slug);
  const rows = await apiGet(`/listings?${qp.toString()}`);
  listingsCache.set(slug, rows);
  return rows;
};

const refreshMetrics = async () => {
  if (!selectedCities.value.length) {
    metricsByCity.value = {};
    loading.value = false;
    return;
  }
  loading.value = true;
  error.value = "";
  const current = ++refreshId;
  const { min, max } = normalizedPriceRange.value;
  const applyPriceFilter = priceFilterActive.value;

  try {
    const results = {};
    await Promise.all(
      selectedCities.value.map(async (slug) => {
        const rows = await getCityListings(slug);
        const filtered = rows.filter((row) => {
          const key = roomTypeKey(row.room_type);
          if (key !== "other" && !roomFilters[key]) return false;
          if (!applyPriceFilter) return true;
          const price = parsePrice(row.price);
          if (!Number.isFinite(price)) return false;
          return price >= min && price <= max;
        });
        results[slug] = computeMetrics(filtered);
      })
    );
    if (current !== refreshId) return;
    metricsByCity.value = results;
  } catch (e) {
    if (current !== refreshId) return;
    error.value = String(e);
  } finally {
    if (current === refreshId) loading.value = false;
  }
};

const clampPrice = (value) => Math.min(priceMaxLimit, Math.max(priceMinLimit, value));

const handleMinInput = () => {
  const minValue = clampPrice(Number(priceRange.min));
  if (!Number.isFinite(minValue)) {
    priceRange.min = priceMinLimit;
    return;
  }
  if (minValue > priceRange.max) {
    priceRange.max = minValue;
  }
  priceRange.min = minValue;
};

const handleMaxInput = () => {
  const maxValue = clampPrice(Number(priceRange.max));
  if (!Number.isFinite(maxValue)) {
    priceRange.max = priceMaxLimit;
    return;
  }
  if (maxValue < priceRange.min) {
    priceRange.min = maxValue;
  }
  priceRange.max = maxValue;
};

const goBack = () => {
  const primary = selectedCities.value[0] || normalizeCity(props.city);
  if (primary) {
    router.push(`/city/${primary}`);
  } else {
    router.push("/");
  }
};

const getChartInstance = () => {
  const comp = chartRef.value;
  return comp?.getInstance?.() || comp?.getEchartsInstance?.() || comp?.chart || null;
};

async function generateReport() {
  await nextTick();
  const inst = getChartInstance();
  if (!inst) {
    alert("Chart is not available to export right now. Try again after it loads.");
    return;
  }

  const dataUrl = inst.getDataURL({ pixelRatio: 3, backgroundColor: "#ffffff" });
  if (!dataUrl) {
    alert("Could not render chart for export.");
    return;
  }

  const title = `City Comparison - ${metric.value}`;
  const popup = window.open("", "_blank", "width=1000,height=800");
  if (!popup) {
    alert("Please allow pop-ups to export the PDF.");
    return;
  }

  popup.document.write(`
    <html>
      <head><title>${title}</title></head>
      <body style="margin:0;padding:16px;display:flex;flex-direction:column;align-items:center;gap:12px;background:#f3f6fa;font-family:Arial,sans-serif;color:#1b2d4b;">
        <h2 style="margin:0 0 8px;">${title}</h2>
        <img src="${dataUrl}" style="max-width:100%;height:auto;border:1px solid #d0d7de;border-radius:10px;box-shadow:0 10px 28px rgba(16,40,73,0.18);" />
        <script>
          window.onload = function() {
            setTimeout(function() { window.print(); }, 250);
          };
        <\/script>
      </body>
    </html>
  `);
  popup.document.close();
}

watch(
  [() => route.query.cities, () => props.city, () => cityOptions.value.length],
  applyRouteSelection,
  { immediate: true }
);

watch(
  () => selectedCities.value.slice(),
  () => {
    refreshMetrics();
  },
  { immediate: true }
);

watch(
  roomFilters,
  () => {
    refreshMetrics();
  },
  { deep: true }
);

watch(
  priceRange,
  () => {
    refreshMetrics();
  },
  { deep: true }
);

onMounted(() => {
  if (!store.cityStatsList.length) {
    store.loadCityStats().catch((e) => {
      console.error("Erro ao carregar city stats", e);
    });
  }
});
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

.header {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
}

.title-block {
  max-width: 520px;
}

.title {
  margin: 10px 0 8px;
  font-size: 34px;
  color: #c04c36;
  font-weight: 800;
}

.subtitle {
  margin: 0 0 18px;
  color: #1b2d4b;
  font-size: 16px;
  font-weight: 700;
}

.selected-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  justify-content: flex-end;
}

.tag {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 10px;
  border-radius: 14px;
  background: #e1f0f4;
  color: #1b2d4b;
  font-weight: 700;
  box-shadow: 0 10px 20px rgba(16, 40, 73, 0.12);
}

.tag-remove {
  border: none;
  background: rgba(40, 132, 139, 0.2);
  color: #1b2d4b;
  width: 18px;
  height: 18px;
  border-radius: 9px;
  font-size: 12px;
  font-weight: 800;
  cursor: pointer;
  padding: 0;
}

.tag-remove:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.content {
  display: grid;
  grid-template-columns: 2.1fr 1fr;
  gap: 18px;
  align-items: stretch;
}

.chart-card {
  background: #f8fbfd;
  border-radius: 18px;
  padding: 14px;
  min-height: 420px;
  height: 100%;
  box-shadow: 0 12px 24px rgba(16, 40, 73, 0.12);
  display: flex;
  align-items: center;
  justify-content: center;
}

.chart {
  width: 100%;
  height: 100%;
  min-height: 380px;
  border-radius: 14px;
}

.placeholder {
  color: #1b2d4b;
  font-weight: 700;
  opacity: 0.7;
  text-align: center;
  padding: 24px;
}

.side {
  display: grid;
  gap: 14px;
}

.choose-card {
  background: #cfe4ea;
  border-radius: 18px;
  padding: 14px;
  box-shadow: 0 12px 24px rgba(16, 40, 73, 0.12);
  color: #1b2d4b;
}

.panel-title {
  font-weight: 800;
  font-size: 18px;
  margin-bottom: 10px;
  text-align: center;
}

.search-row {
  display: flex;
  align-items: center;
  gap: 8px;
  background: rgba(255, 255, 255, 0.6);
  border-radius: 12px;
  padding: 6px 10px;
  box-shadow: inset 0 0 10px rgba(255, 255, 255, 0.4);
}

.search-row input {
  flex: 1;
  border: none;
  background: transparent;
  outline: none;
  font-weight: 700;
  color: #1b2d4b;
}

.search-icon {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  border: 2px solid #1b2d4b;
  position: relative;
}

.search-icon::after {
  content: "";
  position: absolute;
  width: 8px;
  height: 2px;
  background: #1b2d4b;
  right: -6px;
  bottom: -3px;
  transform: rotate(45deg);
}

.city-list {
  margin-top: 10px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 240px;
  overflow: auto;
  padding-right: 2px;
}

.city-option {
  display: flex;
  align-items: center;
  text-align: left;
  padding: 10px 12px;
  border: none;
  border-radius: 12px;
  background: rgba(99, 164, 175, 0.6);
  box-shadow: inset 0 0 12px rgba(255, 255, 255, 0.3);
  color: #102849;
  font-weight: 700;
  cursor: pointer;
  transition: transform 120ms ease, box-shadow 120ms ease, background 120ms ease;
}

.city-option-label {
  padding-right: 10px;
}

.city-option-remove {
  margin-left: auto;
  width: 18px;
  height: 18px;
  border-radius: 9px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: rgba(16, 40, 73, 0.18);
  color: #102849;
  font-size: 12px;
  font-weight: 800;
}

.city-option:hover {
  transform: translateY(-1px);
  box-shadow: inset 0 0 12px rgba(255, 255, 255, 0.3), 0 6px 12px rgba(16, 40, 73, 0.12);
}

.city-option.selected {
  background: rgba(95, 140, 214, 0.55);
  color: #102849;
}

.city-option:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  box-shadow: none;
}

.limit-note {
  margin-top: 10px;
  font-size: 12px;
  font-weight: 700;
  text-align: right;
  opacity: 0.8;
}

.options-card {
  background: #d7e6ec;
  border-radius: 18px;
  padding: 16px;
  box-shadow: 0 12px 24px rgba(16, 40, 73, 0.12);
  color: #1b2d4b;
}

.options-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px 16px;
}

.opt-group {
  margin-bottom: 0;
  font-weight: 800;
}

.opt-title {
  margin-bottom: 6px;
}

.opt-group label {
  display: block;
  margin: 6px 0;
  font-size: 14px;
  font-weight: 700;
}

.opt-group input {
  margin-right: 8px;
  accent-color: #28848b;
}

.price-range {
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid rgba(16, 40, 73, 0.12);
}

.price-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
}

.price-row .opt-title {
  margin-bottom: 0;
}

.price-values {
  font-size: 12px;
  font-weight: 700;
  color: #1b2d4b;
  opacity: 0.8;
}

.price-slider {
  position: relative;
  height: 26px;
  display: flex;
  align-items: center;
}

.price-track {
  position: absolute;
  left: 0;
  right: 0;
  height: 4px;
  border-radius: 999px;
  background: rgba(27, 45, 75, 0.2);
  z-index: 1;
}

.price-fill {
  position: absolute;
  height: 4px;
  border-radius: 999px;
  background: #2c8a8d;
  z-index: 2;
}

.price-thumb {
  position: absolute;
  left: 0;
  right: 0;
  width: 100%;
  height: 26px;
  background: none;
  pointer-events: none;
  appearance: none;
  -webkit-appearance: none;
  z-index: 3;
}

.price-thumb::-webkit-slider-runnable-track {
  background: transparent;
}

.price-thumb::-webkit-slider-thumb {
  pointer-events: auto;
  appearance: none;
  -webkit-appearance: none;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #2c8a8d;
  border: 2px solid #e7f2f5;
  box-shadow: 0 4px 10px rgba(16, 40, 73, 0.2);
  cursor: pointer;
}

.price-thumb::-moz-range-thumb {
  pointer-events: auto;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #2c8a8d;
  border: 2px solid #e7f2f5;
  box-shadow: 0 4px 10px rgba(16, 40, 73, 0.2);
  cursor: pointer;
}

.price-thumb::-moz-range-track {
  background: transparent;
}

.price-thumb.max {
  z-index: 4;
}

.actions {
  margin-top: 24px;
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.nav-btn {
  border: none;
  border-radius: 18px;
  background: #2c8a8d;
  color: #fff;
  font-weight: 800;
  padding: 12px 18px;
  cursor: pointer;
  box-shadow: 0 12px 22px rgba(40, 132, 139, 0.35);
}

.nav-btn.secondary {
  background: #1b2d4b;
}

.err {
  margin-top: 18px;
  color: #b34637;
  font-weight: 700;
}

@media (max-width: 980px) {
  .content {
    grid-template-columns: 1fr;
  }

  .selected-tags {
    justify-content: flex-start;
  }

  .chart-card {
    min-height: 360px;
  }

  .options-grid {
    grid-template-columns: 1fr;
  }
}
</style>
