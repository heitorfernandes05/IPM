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
          <VChart v-if="topHoods.length" class="chart" :option="topHoodsOption" autoresize />
          <div v-else class="placeholder">Loading neighbourhood data…</div>
        </section>

        <aside class="options-card">
          <h3>Options</h3>
          <div class="opt-group">
            <div class="opt-title">Type of Property</div>
            <label><input type="checkbox" checked /> Entire Home</label>
            <label><input type="checkbox" /> Shared Room</label>
            <label><input type="checkbox" /> Private Room</label>
            <label><input type="checkbox" checked /> Hotel Room</label>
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
          <div class="opt-group">
            <div class="opt-title">Price Range</div>
            <div class="slider-track">
              <div class="slider-thumb"></div>
            </div>
            <div class="price-max">200€</div>
          </div>
          <button class="apply-btn" disabled>Apply Options</button>
        </aside>
      </div>

      <div class="actions">
        <button class="nav-btn" @click="goBack">
          <span class="arrow">⬅</span>
          Back to city overview
        </button>
        <button class="nav-btn secondary" @click="generateReport">
          Generate report (PDF)
        </button>
      </div>

      <p v-if="error" class="err">{{ error }}</p>
    </main>
  </div>
</template>

<script setup>
import { onMounted, ref, computed } from "vue";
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

const topHoods = ref([]);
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

function generateReport() {
  alert("Report generation not implemented yet.");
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
  min-height: 420px;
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
  background: #d7e6ec;
  border-radius: 18px;
  padding: 16px;
  box-shadow: 0 12px 24px rgba(16, 40, 73, 0.12);
  color: #1b2d4b;
}

.options-card h3 {
  text-align: center;
  margin: 0 0 12px;
  font-size: 22px;
}

.opt-group {
  margin-bottom: 12px;
  font-weight: 800;
}

.opt-title {
  margin-bottom: 6px;
}

.opt-group label {
  display: block;
  margin: 4px 0;
  font-weight: 700;
}

.slider-track {
  position: relative;
  height: 8px;
  background: linear-gradient(90deg, #1b2d4b 50%, #73b9c5 50%);
  border-radius: 10px;
  margin: 6px 0;
}

.slider-thumb {
  position: absolute;
  left: 60%;
  top: 50%;
  transform: translate(-50%, -50%);
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #2c8a8d;
  box-shadow: 0 6px 12px rgba(44, 138, 141, 0.35);
}

.price-max {
  text-align: right;
  font-weight: 800;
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
  cursor: not-allowed;
  opacity: 0.85;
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
