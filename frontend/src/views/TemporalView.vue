<template>
  <div class="page">
    <AppHeader />

    <main class="container">
      <h1 class="title">Temporal Analysis - {{ cityTitle }}</h1>
      <p class="subtitle">
        Evolution of occupancy rate and average price per night in {{ cityTitle }}
      </p>

      <div class="content">
        <section class="chart-card">
          <div v-if="points.length" class="chart">
            <div class="y-axis">
              <div class="y-label">Occupancy rate (%)</div>
              <div class="y-ticks">
                <div v-for="tick in yTicks" :key="tick" class="y-tick">
                  <span>{{ tick }}</span>
                  <div class="tick-line"></div>
                </div>
              </div>
            </div>
            <div class="plot-area">
              <svg viewBox="0 0 400 200" preserveAspectRatio="none" class="line-svg">
                <polyline
                  fill="none"
                  stroke="#5aa9b0"
                  stroke-width="4"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  :points="polylinePoints"
                />
                <circle
                  v-for="(p, idx) in svgPoints"
                  :key="idx"
                  :cx="p.x"
                  :cy="p.y"
                  r="6"
                  fill="#2b6d73"
                  stroke="#2b6d73"
                />
              </svg>
              <div class="grid-lines">
                <div v-for="tick in yTicks" :key="tick" class="grid-line"></div>
              </div>
              <div class="base-line"></div>
              <div class="x-labels">
                <div v-for="p in points" :key="p.quarter" class="x-label">{{ p.label }}</div>
              </div>
            </div>
          </div>
          <div v-else class="placeholder">Loading temporal data…</div>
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
            <label><input type="checkbox" checked /> Price/night</label>
            <label><input type="checkbox" /> Reviews per month</label>
            <label><input type="checkbox" /> Occupancy</label>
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
          <span class="arrow">←</span>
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
import AppHeader from "../components/AppHeader.vue";
import { apiGet } from "../services/api";
import { useRoute, useRouter } from "vue-router";

const props = defineProps({ city: String });
const router = useRouter();
const route = useRoute();

const points = ref([]);
const error = ref("");

const cityTitle = computed(() =>
  props.city ? props.city.charAt(0).toUpperCase() + props.city.slice(1) : "City"
);

const yTicks = [0, 20, 40, 60, 80, 100];
const maxY = computed(() => Math.max(100, ...points.value.map((p) => p.value)));

const svgPoints = computed(() => {
  if (!points.value.length) return [];
  const w = 400;
  const h = 200;
  const n = points.value.length;
  const maxVal = maxY.value || 1;
  return points.value.map((p, idx) => {
    const x = (w / (n - 1 || 1)) * idx;
    const clamped = Math.max(0, Math.min(p.value, maxVal));
    const y = h - (clamped / maxVal) * h;
    return { x, y };
  });
});

const polylinePoints = computed(() => svgPoints.value.map((p) => `${p.x},${p.y}`).join(" "));

async function load() {
  error.value = "";
  points.value = [];
  try {
    const quarters = ["q1", "q2", "q3"];
    const labelMap = { q1: "Jan-Mar", q2: "Apr-Jun", q3: "Jul-Sep" };
    const tempData = [];
    for (const q of quarters) {
      const qp = new URLSearchParams();
      qp.set("city", props.city);
      qp.set("quarter", q);
      const data = await apiGet(`/listings?${qp.toString()}`);
      const occs = data
        .map((x) => Number(x.estimated_occupancy_l365d))
        .filter((n) => Number.isFinite(n) && n >= 0);
      const avg = occs.length ? occs.reduce((a, b) => a + b, 0) / occs.length : 0;
      tempData.push({ quarter: q, label: labelMap[q] || q.toUpperCase(), value: Number(avg.toFixed(1)) });
    }
    points.value = tempData;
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
}

.chart-card {
  background: #f8fbfd;
  border-radius: 16px;
  padding: 14px;
  box-shadow: 0 12px 24px rgba(16, 40, 73, 0.12);
}

.chart {
  display: grid;
  grid-template-columns: 50px 1fr;
  gap: 10px;
  align-items: stretch;
}

.y-axis {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.y-label {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%) rotate(-90deg);
  font-weight: 800;
  color: #1b2d4b;
  white-space: nowrap;
}

.y-ticks {
  margin-top: 8px;
  display: flex;
  flex-direction: column-reverse;
  justify-content: space-between;
  height: 200px;
}

.y-tick {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #1b2d4b;
  font-weight: 700;
}

.tick-line {
  flex: 1;
  height: 2px;
  background: rgba(0, 0, 0, 0.15);
}

.plot-area {
  position: relative;
  height: 260px;
  background: #f5f8fa;
  border-radius: 14px;
  overflow: hidden;
}

.line-svg {
  position: absolute;
  inset: 18px 10px 46px 6px;
  width: calc(100% - 16px);
  height: calc(100% - 64px);
}

.grid-lines {
  position: absolute;
  top: 18px;
  bottom: 46px;
  left: 6px;
  right: 10px;
  display: flex;
  flex-direction: column-reverse;
  justify-content: space-between;
}

.grid-line {
  height: 2px;
  background: rgba(0, 0, 0, 0.12);
}

.base-line {
  position: absolute;
  left: 6px;
  right: 10px;
  bottom: 44px;
  height: 2px;
  background: rgba(0, 0, 0, 0.25);
}

.x-labels {
  position: absolute;
  left: 6px;
  right: 10px;
  bottom: 14px;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  text-align: center;
  font-weight: 800;
  color: #1b2d4b;
}

.x-label {
  font-size: 13px;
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
