<template>
  <div class="page">
    <AppHeader />

    <main class="container">
      <h1 class="title">Top 5 neighbourhoods - {{ cityTitle }}</h1>
      <p class="subtitle">
        Neighbourhoods with the highest average {{ metricLabelLower }} in {{ cityTitle }}
      </p>

      <div class="content">
        <section class="chart-card">
          <VChart
            v-if="topHoods.length"
            ref="chartRef"
            class="chart"
            :option="topHoodsOption"
            autoresize
          />
          <div v-else class="placeholder">Loading neighbourhood data…</div>
        </section>

        <aside class="options-card">
          <h3>Options</h3>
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
              <label>
                <input type="checkbox" :checked="graphType === 'price'" @change="setGraphType('price')" />
                Price/night
              </label>
              <label>
                <input type="checkbox" :checked="graphType === 'reviews'" @change="setGraphType('reviews')" />
                Reviews per month
              </label>
              <label>
                <input type="checkbox" :checked="graphType === 'occupancy'" @change="setGraphType('occupancy')" />
                Occupancy
              </label>
            </div>
          </div>
          <div class="divider"></div>
          <div class="opt-group price-range">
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
          <button class="apply-btn" :disabled="!anyPropertySelected" @click="applyOptions">Apply Options</button>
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
import { onMounted, ref, computed, reactive, nextTick } from "vue";
import { use } from "echarts/core";
import { BarChart } from "echarts/charts";
import { GridComponent, TooltipComponent } from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";
import VChart from "vue-echarts";
import AppHeader from "../components/AppHeader.vue";
import { apiGet } from "../services/api";
import { useRoute, useRouter } from "vue-router";

use([CanvasRenderer, BarChart, GridComponent, TooltipComponent]);

const props = defineProps({ city: String });
const router = useRouter();
const route = useRoute();

const chartRef = ref(null);
const topHoods = ref([]);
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
const error = ref("");
const graphType = ref("price");

const cityTitle = computed(() =>
  props.city ? props.city.charAt(0).toUpperCase() + props.city.slice(1) : "City"
);

const metricLabel = computed(() => {
  if (graphType.value === "reviews") return "reviews per month";
  if (graphType.value === "occupancy") return "occupancy rate";
  return "price per night";
});

const metricLabelLower = computed(() => metricLabel.value);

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

const metricUnit = computed(() => {
  if (graphType.value === "price") return "€";
  if (graphType.value === "occupancy") return "%";
  return "";
});

const axisLabelStyle = {
  color: "#1b2d4b",
  fontWeight: 700,
  fontSize: 11,
};

const topHoodsOption = computed(() => {
  const labels = topHoods.value.map((h) => h.name);
  const values = topHoods.value.map((h) => Number((h.avg || 0).toFixed(0)));
  const yName =
    graphType.value === "price"
      ? "Price per night (€)"
      : graphType.value === "occupancy"
        ? "Occupancy rate (%)"
        : "Reviews per month";

  const fmtValue = (val) => {
    if (graphType.value === "price") return `€${val}`;
    if (graphType.value === "occupancy") return `${val}%`;
    return String(val);
  };

  return {
    grid: { left: 60, right: 16, top: 16, bottom: 64 },
    tooltip: {
      trigger: "axis",
      axisPointer: { type: "shadow" },
      formatter: (params) => {
        const p = Array.isArray(params) ? params[0] : params;
        return `${p.axisValue}: ${fmtValue(p.value)}`;
      },
    },
    xAxis: {
      type: "category",
      data: labels,
      axisLabel: {
        ...axisLabelStyle,
        interval: 0,
        formatter: (value) => String(value).split(" ").join("\n"),
      },
      axisTick: { alignWithLabel: true },
    },
    yAxis: {
      type: "value",
      name: yName,
      nameLocation: "middle",
      nameGap: 48,
      nameTextStyle: { ...axisLabelStyle },
      axisLabel: { ...axisLabelStyle },
      splitLine: { lineStyle: { color: "rgba(0, 0, 0, 0.08)" } },
    },
    series: [
      {
        type: "bar",
        data: values,
        barMaxWidth: 44,
        itemStyle: {
          color: "#73b9c5",
          borderRadius: [8, 8, 2, 2],
        },
      },
    ],
  };
});

function setGraphType(type) {
  graphType.value = type;
  load();
}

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

function applyOptions() {
  // Layout parity only; these filters are not yet wired into the data request.
  alert("Options applied (UI only). Filtering not yet wired to data.");
}

async function load() {
  error.value = "";
  topHoods.value = [];

  try {
    const params = new URLSearchParams();
    params.set("city", props.city);

    const quarter = route.query.quarter;
    if (quarter && quarter !== "all") {
      params.set("quarter", quarter);
    }

    const data = await apiGet(`/listings?${params.toString()}`);

    const hoodMap = new Map();
    (data || []).forEach((x) => {
      const hood = x.neighbourhood_cleansed || x.neighbourhood;
      if (!hood) return;

      let metric = null;
      if (graphType.value === "price") {
        metric = Number(String(x.price ?? "").replace(/[^\d.]/g, ""));
        if (!Number.isFinite(metric) || metric <= 0) return;
      } else if (graphType.value === "reviews") {
        metric = Number(x.reviews_per_month);
        if (!Number.isFinite(metric) || metric < 0) return;
      } else {
        metric = Number(x.estimated_occupancy_l365d);
        if (!Number.isFinite(metric) || metric < 0) return;
      }

      const key = hood.toString();
      if (!hoodMap.has(key)) hoodMap.set(key, { sum: 0, count: 0 });
      const h = hoodMap.get(key);
      h.sum += metric;
      h.count += 1;
    });

    topHoods.value = Array.from(hoodMap.entries())
      .map(([name, v]) => ({ name, avg: v.count ? v.sum / v.count : 0 }))
      .filter((h) => Number.isFinite(h.avg) && h.avg > 0)
      .sort((a, b) => b.avg - a.avg)
      .slice(0, 5);
  } catch (e) {
    error.value = String(e);
  }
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

  const title = `Top 5 neighbourhoods - ${cityTitle.value}`;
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

onMounted(load);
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
  min-height: 520px;
  box-shadow: 0 12px 24px rgba(16, 40, 73, 0.12);
}

.chart {
  width: 100%;
  height: 100%;
  min-height: 392px;
  background: #f5f8fa;
  border-radius: 14px;
}

.options-card {
  background: #c8d8e0;
  border-radius: 18px;
  padding: 18px 16px;
  box-shadow: 0 12px 24px rgba(16, 40, 73, 0.12);
  color: #1b2d4b;
}

.options-card h3 {
  text-align: center;
  margin: 0 0 14px;
  font-size: 22px;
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
  font-weight: 700;
  line-height: 1.4;
}

.opt-group input[type="checkbox"] {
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

.chip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  background: #eef3f5;
  border: 1px solid rgba(27, 45, 75, 0.12);
  padding: 10px 12px;
  border-radius: 12px;
  width: 100%;
}

.range-dual {
  position: relative;
  height: 48px;
}

.range-track {
  position: absolute;
  left: 0;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  height: 10px;
  border-radius: 12px;
  background: #d0dbe3;
  overflow: hidden;
}

.range-dual input[type="range"] {
  position: absolute;
  left: 0;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  margin: 0;
  width: 100%;
  pointer-events: none;
  background: none;
  -webkit-appearance: none;
}

.range-dual input[type="range"]::-webkit-slider-thumb {
  pointer-events: all;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #2c8a8d;
  border: 2px solid #f7fbff;
  box-shadow: 0 4px 10px rgba(16, 40, 73, 0.16);
  -webkit-appearance: none;
}

.range-dual input[type="range"]::-moz-range-thumb {
  pointer-events: all;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #2c8a8d;
  border: 2px solid #f7fbff;
  box-shadow: 0 4px 10px rgba(16, 40, 73, 0.16);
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
  opacity: 0.95;
}

.apply-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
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

@media (max-width: 1000px) {
  .content {
    grid-template-columns: 1fr;
  }
}
</style>
