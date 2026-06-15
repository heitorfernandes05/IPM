<template>
  <div class="page">
    <AppHeader />

    <main class="container">
      <h1 class="title">Temporal Analysis - {{ cityTitle }}</h1>
      <p class="subtitle">
        Evolution of {{ metricLabelLower }} in {{ cityTitle }}
      </p>

      <div class="content">
        <section class="chart-card">
          <VChart
            v-if="points.length"
            ref="chartRef"
            class="chart"
            :option="temporalOption"
            autoresize
          />
          <div v-else class="placeholder">Loading temporal data…</div>
        </section>

        <aside class="options-card">
          <h3>Filters</h3>
          <div class="opt-row">
            <div class="opt-group">
              <div class="opt-title">Type of Property</div>
              <label><input type="checkbox" v-model="propertyFilters.entire" /> Entire Home</label>
              <label><input type="checkbox" v-model="propertyFilters.shared" /> Shared Room</label>
              <label><input type="checkbox" v-model="propertyFilters.private" /> Private Room</label>
              <label><input type="checkbox" v-model="propertyFilters.hotel" /> Hotel Room</label>
            </div>
            <div class="opt-group">
              <div class="opt-title">Type of Graph</div>
              <label><input type="radio" value="price" v-model="graphType" /> Price/night</label>
              <label><input type="radio" value="reviews" v-model="graphType" /> Reviews per month</label>
              <label><input type="radio" value="occupancy" v-model="graphType" /> Occupancy</label>
            </div>
          </div>
          <div class="divider"></div>
          <div class="opt-group">
            <div class="opt-title">Price Range</div>
            <div class="chip">{{ formattedPriceRange }}</div>
            <div class="range-dual">
              <div class="range-track" :style="priceTrackStyle"></div>
              <input
                type="range"
                :min="priceLimits.min"
                :max="priceLimits.max"
                v-model.number="draftFilters.minPrice"
                @input="syncMinPrice"
              />
              <input
                type="range"
                :min="priceLimits.min"
                :max="priceLimits.max"
                v-model.number="draftFilters.maxPrice"
                @input="syncMaxPrice"
              />
            </div>
          </div>
          <button class="apply-btn" :disabled="!anyPropertySelected" @click="applyOptions">Apply Filters</button>
        </aside>
      </div>

      <div class="actions">
        <button class="nav-btn" @click="goBack">
          <span class="arrow">⬅</span>
          Back to city overview
        </button>
        <button class="nav-btn" @click="generateReport">
          Generate report (PDF)
        </button>
      </div>

      <p v-if="error" class="err">{{ error }}</p>
    </main>
  </div>
</template>

<script setup>
import { onMounted, ref, computed, reactive, watch, nextTick } from "vue";
import { use } from "echarts/core";
import { LineChart } from "echarts/charts";
import { GridComponent, TooltipComponent } from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";
import VChart from "vue-echarts";
import AppHeader from "../components/AppHeader.vue";
import { apiGet } from "../services/api";
import { useRoute, useRouter } from "vue-router";
import { formatCityName } from "../utils/city";

use([CanvasRenderer, LineChart, GridComponent, TooltipComponent]);

const props = defineProps({ city: String });
const router = useRouter();
const route = useRoute();

const chartRef = ref(null);
const points = ref([]);
const error = ref("");
const graphType = ref("occupancy");
const rawListings = ref([]);

const cityTitle = computed(() => formatCityName(props.city));

const propertyFilters = reactive({
  entire: true,
  private: true,
  shared: true,
  hotel: true,
});

const priceLimits = ref({ min: 0, max: 1000 });
const draftFilters = ref({
  minPrice: 0,
  maxPrice: 1000,
});
const appliedFilters = ref({
  minPrice: 0,
  maxPrice: 1000,
});

const anyPropertySelected = computed(
  () =>
    propertyFilters.entire ||
    propertyFilters.private ||
    propertyFilters.shared ||
    propertyFilters.hotel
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

function syncMinPrice() {
  if (draftFilters.value.minPrice > draftFilters.value.maxPrice) {
    draftFilters.value.maxPrice = draftFilters.value.minPrice;
  }
}

function syncMaxPrice() {
  if (draftFilters.value.maxPrice < draftFilters.value.minPrice) {
    draftFilters.value.minPrice = draftFilters.value.maxPrice;
  }
}

const QUARTER_ORDER = ["q1", "q2", "q3"];
const QUARTER_CONFIG = {
  q1: { label: "Jan-Mar", requestValue: "Quarter 1", aliases: ["q1", "quarter1", "quarter 1", "jan-mar"] },
  q2: { label: "Apr-Jun", requestValue: "Quarter 2", aliases: ["q2", "quarter2", "quarter 2", "apr-jun"] },
  q3: { label: "Jul-Sep", requestValue: "Quarter 3", aliases: ["q3", "quarter3", "quarter 3", "jul-sep"] },
};
const QUARTER_ALIAS_MAP = new Map();
QUARTER_ORDER.forEach((key) => {
  const cfg = QUARTER_CONFIG[key];
  new Set([key, ...(cfg.aliases || [])]).forEach((alias) => {
    const normalized = alias.toString().toLowerCase().replace(/\s+/g, "");
    QUARTER_ALIAS_MAP.set(normalized, key);
  });
});
const normalizeQuarterAlias = (value) =>
  value ? value.toString().toLowerCase().replace(/\s+/g, "") : "";
const resolveQuarterKeys = (queryValue) => {
  const raw = queryValue ?? "";
  const normalized = normalizeQuarterAlias(raw);
  if (!raw || normalized === "all") return [...QUARTER_ORDER];
  const key = QUARTER_ALIAS_MAP.get(normalized);
  return key ? [key] : [...QUARTER_ORDER];
};

function buildRoomTypesParam(filters) {
  const selected = [];
  if (filters.entire) selected.push("entire");
  if (filters.shared) selected.push("shared");
  if (filters.private) selected.push("private");
  if (filters.hotel) selected.push("hotel");
  return selected.join(",");
}

function syncFromRouteQuery() {
  const rooms = String(route.query.rooms || route.query.room_types || "");
  if (rooms) {
    const set = new Set(
      rooms
        .split(",")
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean)
    );
    propertyFilters.entire = set.has("entire");
    propertyFilters.shared = set.has("shared");
    propertyFilters.private = set.has("private");
    propertyFilters.hotel = set.has("hotel");
  }

  const minRaw = route.query.pmin ?? route.query.min_price;
  const maxRaw = route.query.pmax ?? route.query.max_price;
  const min = Number(minRaw);
  const max = Number(maxRaw);

  if (Number.isFinite(min)) {
    draftFilters.value.minPrice = min;
    appliedFilters.value.minPrice = min;
  }
  if (Number.isFinite(max)) {
    draftFilters.value.maxPrice = max;
    appliedFilters.value.maxPrice = max;
  }
}

const axisLabelStyle = {
  color: "#1b2d4b",
  fontWeight: 700,
  fontSize: 11,
};

function occupancyPercent(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return null;
  const pct = (num / 365) * 100;
  return Math.min(Math.max(pct, 0), 100);
}

const temporalOption = computed(() => {
  const labels = points.value.map((p) => p.label);
  const values = points.value.map((p) => p.value);

  const yName =
    graphType.value === "price"
      ? "Average price per night (€)"
      : graphType.value === "reviews"
        ? "Reviews per month"
        : "Occupancy rate (%)";

  const fmtValue = (val) => {
    if (graphType.value === "price") return `€${val}`;
    if (graphType.value === "occupancy") return `${val}%`;
    return String(val);
  };

  const yAxis =
    graphType.value === "occupancy"
      ? {
          type: "value",
          min: 0,
          max: 100,
          interval: 20,
          name: yName,
          nameLocation: "middle",
          nameGap: 40,
          nameTextStyle: { ...axisLabelStyle },
          axisLabel: { ...axisLabelStyle },
          splitLine: { lineStyle: { color: "rgba(0, 0, 0, 0.08)" } },
        }
      : {
          type: "value",
          min: 0,
          name: yName,
          nameLocation: "middle",
          nameGap: 46,
          nameTextStyle: { ...axisLabelStyle },
          axisLabel: { ...axisLabelStyle },
          splitLine: { lineStyle: { color: "rgba(0, 0, 0, 0.08)" } },
        };

  return {
    grid: { left: 56, right: 16, top: 16, bottom: 32 },
    tooltip: {
      trigger: "axis",
      formatter: (params) => {
        const p = Array.isArray(params) ? params[0] : params;
        return `${p.axisValue}<br/>${fmtValue(p.value)}`;
      },
    },
    xAxis: {
      type: "category",
      data: labels,
      axisLabel: { ...axisLabelStyle },
      axisTick: { alignWithLabel: true },
    },
    yAxis,
    series: [
      {
        type: "line",
        data: values,
        smooth: true,
        symbol: "circle",
        symbolSize: 8,
        lineStyle: { color: "#5aa9b0", width: 3 },
        itemStyle: { color: "#2b6d73" },
      },
    ],
  };
});

function parsePrice(value) {
  const num = Number(String(value ?? "").replace(/[^\d.]/g, ""));
  return Number.isFinite(num) ? num : null;
}

function normalizeRoomType(value) {
  const v = String(value || "").toLowerCase();
  if (v.includes("entire")) return "entire";
  if (v.includes("private")) return "private";
  if (v.includes("shared")) return "shared";
  if (v.includes("hotel")) return "hotel";
  return "other";
}

function applyFiltersToRows(rows, filters) {
  const min = filters.minPrice;
  const max = filters.maxPrice;
  return (rows || []).filter((x) => {
    const typeKey = normalizeRoomType(x.room_type);
    if (!propertyFilters[typeKey]) return false;
    const price = parsePrice(x.price);
    if (!Number.isFinite(price)) return false;
    return price >= min && price <= max;
  });
}

async function load() {
  error.value = "";
  points.value = [];
  try {
    const mainParams = new URLSearchParams();
    mainParams.set("city", props.city);
    const mainData = await apiGet(`/listings?${mainParams.toString()}`);
    rawListings.value = mainData;

    const pricesAll = mainData
      .map((x) => parsePrice(x.price))
      .filter((n) => Number.isFinite(n) && n > 0);
    const minPrice = 0;
    const maxPrice = pricesAll.length ? Math.ceil(Math.max(...pricesAll)) : 1000;
    priceLimits.value = { min: minPrice, max: maxPrice };

    if (!route.query.pmin && !route.query.min_price) {
      draftFilters.value.minPrice = minPrice;
      appliedFilters.value.minPrice = minPrice;
    }
    if (!route.query.pmax && !route.query.max_price) {
      draftFilters.value.maxPrice = maxPrice;
      appliedFilters.value.maxPrice = maxPrice;
    }

    const quarters = resolveQuarterKeys();
    const tempData = [];
    const rooms = buildRoomTypesParam(propertyFilters);
    const { minPrice: min, maxPrice: max } = appliedFilters.value;

    for (const q of quarters) {
      const cfg = QUARTER_CONFIG[q] || {};
      const requestQuarter = q; // same param as compare view
      const qp = new URLSearchParams();
      qp.set("city", props.city);
      qp.set("quarter", requestQuarter);
      if (rooms) qp.set("rooms", rooms);
      if (min > priceLimits.value.min) qp.set("pmin", String(min));
      if (max < priceLimits.value.max) qp.set("pmax", String(max));
      const data = await apiGet(`/listings?${qp.toString()}`);
      const filtered = applyFiltersToRows(data, appliedFilters.value);

      let values = [];
      if (graphType.value === "price") {
        values = filtered
          .map((x) => parsePrice(x.price))
          .filter((n) => Number.isFinite(n) && n > 0);
      } else if (graphType.value === "reviews") {
        values = filtered
          .map((x) => Number(x.reviews_per_month))
          .filter((n) => Number.isFinite(n) && n >= 0);
      } else {
        values = filtered
          .map((x) => occupancyPercent(x.estimated_occupancy_l365d))
          .filter((n) => Number.isFinite(n) && n >= 0);
      }

      const avg = values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0;
      tempData.push({
        quarter: requestQuarter,
        label: cfg.label || requestQuarter.toUpperCase(),
        value: Number(avg.toFixed(1)),
      });
    }
    points.value = tempData;
  } catch (e) {
    error.value = String(e);
  }
}

function applyOptions() {
  appliedFilters.value.minPrice = draftFilters.value.minPrice;
  appliedFilters.value.maxPrice = draftFilters.value.maxPrice;

  const query = { ...route.query };
  const rooms = buildRoomTypesParam(propertyFilters);
  if (rooms) query.rooms = rooms;
  else delete query.rooms;

  const { minPrice, maxPrice } = appliedFilters.value;
  if (minPrice > priceLimits.value.min) {
    query.pmin = String(minPrice);
  } else {
    delete query.pmin;
  }
  if (maxPrice < priceLimits.value.max) {
    query.pmax = String(maxPrice);
  } else {
    delete query.pmax;
  }

  router.replace({ path: route.path, query });
  load();
}

function goBack() {
  router.push(`/city/${props.city}`);
}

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

  const title = `Temporal analysis - ${cityTitle.value}`;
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

onMounted(() => {
  syncFromRouteQuery();
  load();
});

watch(
  () => [route.query.rooms, route.query.room_types, route.query.pmin, route.query.pmax, route.query.min_price, route.query.max_price, route.query.quarter],
  () => {
    syncFromRouteQuery();
    load();
  }
);

watch(
  () => graphType.value,
  () => {
    load();
  }
);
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
  margin-bottom: 48px;
}

.chart-card {
  background: #f8fbfd;
  border-radius: 16px;
  padding: 14px;
  height: 100%;
  box-shadow: 0 12px 24px rgba(16, 40, 73, 0.12);
}

.chart {
  width: 100%;
  height: 100%;
  background: #f5f8fa;
  border-radius: 14px;
}

.options-card {
  background: #b7d6d8;
  border-radius: 18px;
  padding: 18px 16px;
  box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.04), 0 12px 24px rgba(16, 40, 73, 0.12);
  color: #1b2d4b;
}

.options-card h3 {
  text-align: left;
  margin: 0 0 10px;
  font-size: 22px;
  color: #18325a;
}

.opt-row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.opt-group {
  margin-bottom: 10px;
  font-weight: 800;
}

.opt-title {
  margin-bottom: 6px;
}

.opt-group label {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 4px 0;
  font-weight: 600;
}

.opt-group input{
  accent-color: #28848b;
}

.divider {
  height: 1px;
  background: rgba(27, 45, 75, 0.15);
  margin: 10px 0 12px;
}

.price-range {
  display: grid;
  gap: 10px;
}

.price-chip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  background: #eef3f5;
  border: 1px solid rgba(27, 45, 75, 0.12);
  padding: 10px 12px;
  border-radius: 12px;
  width: 100%;
  text-align: center;
}

.price-slider {
  position: relative;
  height: 30px;
}

.price-track {
  position: absolute;
  left: 0;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  height: 8px;
  border-radius: 12px;
  background: rgba(27, 45, 75, 0.22);
}

.price-fill {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  height: 8px;
  border-radius: 12px;
  background: #28848b;
}

.price-thumb {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 30px;
  background: none;
  pointer-events: none;
  -webkit-appearance: none;
  appearance: none;
}

.price-thumb::-webkit-slider-thumb {
  pointer-events: all;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #f8fbfd;
  border: 2px solid #1b2d4b;
  -webkit-appearance: none;
  appearance: none;
  box-shadow: 0 4px 10px rgba(16, 40, 73, 0.18);
}

.price-thumb::-moz-range-thumb {
  pointer-events: all;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #f8fbfd;
  border: 2px solid #1b2d4b;
  transform: translate(-50%, -50%);
  box-shadow: 0 4px 10px rgba(16, 40, 73, 0.18);
}

.price-max {
  text-align: right;
  font-weight: 800;
}

.apply-btn {
  margin-top: 12px;
  width: 100%;
  padding: 14px 10px;
  border: none;
  border-radius: 14px;
  background: #28848b;
  color: #fff;
  font-weight: 800;
  cursor: pointer;
  opacity: 1;
  box-shadow: 0 12px 24px rgba(40, 132, 139, 0.22);
}

.apply-btn:disabled {
  cursor: not-allowed;
  opacity: 0.65;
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

.placeholder {
  text-align: center;
  padding: 30px 0;
  font-weight: 700;
  color: #1b2d4b;
}

.err {
  color: #b00020;
  margin-top: 10px;
}

.chip {
  display: inline-flex;
  padding: 8px 10px;
  background: #e1f0f2;
  border-radius: 12px;
  font-weight: 700;
  color: #1b2d4b;
}

.range-dual {
  position: relative;
  height: 26px;
  margin-top: 8px;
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
  left: 0px;
  right: 8px;
  top: 0;
  bottom: 0;
  width: calc(100% - 4px);
  background: transparent;
  pointer-events: none;
  -webkit-appearance: none;
}

.range-dual input[type="range"]::-webkit-slider-thumb {
  -webkit-appearance: none;
  pointer-events: auto;
  height: 20px;
  width: 20px;
  border-radius: 50%;
  background: #2c8a8d53;
  backdrop-filter: blur(3px);
  box-shadow: 0 6px 12px rgba(44, 138, 141, 0.35);
  border: none;
}

.range-dual input[type="range"]::-moz-range-thumb {
  pointer-events: auto;
  height: 16px;
  width: 16px;
  border-radius: 50%;
  background: #2c8a8d;
  box-shadow: 0 6px 12px rgba(44, 138, 141, 0.35);
  border: none;
}

.range-dual input[type="range"]::-moz-range-track {
  background: transparent;
  border: none;
}

@media (max-width: 1000px) {
  .content {
    grid-template-columns: 1fr;
  }
}
</style>
