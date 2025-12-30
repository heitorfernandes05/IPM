<template>
  <div class="page">
    <AppHeader />

    <main class="container">
      <h1 class="city-title">{{ cityTitle }}</h1>

      <div class="metrics">
        <div class="metric-card">
          <div class="metric-label">Active Listings</div>
          <div class="metric-body">
            <img class="metric-icon" :src="houseIcon" alt="" />
            <div class="metric-value">{{ stats.activeListings ?? "—" }}</div>
          </div>
        </div>
        <div class="metric-card">
          <div class="metric-label">Average price</div>
          <div class="metric-body">
            <img class="metric-icon" :src="competitiveIcon" alt="" />
            <div class="metric-value">
              {{ stats.avgPrice ? `${stats.avgPrice}€` : "—" }}
            </div>
          </div>
        </div>
        <div class="metric-card">
          <div class="metric-label">Occupancy rate</div>
          <div class="metric-body">
            <img class="metric-icon" :src="homeIcon" alt="" />
            <div class="metric-value">
              {{ stats.occRate ? `${stats.occRate}%` : "—" }}
            </div>
          </div>
        </div>
        <div class="metric-card">
          <div class="metric-label">Anomalies</div>
          <div class="metric-body">
            <img class="metric-icon" :src="markIcon" alt="Anomalies" />
            <div class="metric-value">{{ stats.anomalies ?? "—" }}</div>
          </div>
        </div>
      </div>

      <section class="layout">
        <aside class="filters">
          <h3>Filters</h3>
          <div class="filter-group">
            <div class="filter-title">Type of Graph</div>
            <label><input type="checkbox" checked /> Price/night</label>
            <label><input type="checkbox" /> Listings</label>
            <label><input type="checkbox" /> Occupancy</label>
          </div>
          <div class="filter-group">
            <div class="filter-title">Type of Property</div>
            <label><input type="checkbox" checked /> Entire Home</label>
            <label><input type="checkbox" /> Shared Room</label>
            <label><input type="checkbox" checked /> Private Room</label>
            <label><input type="checkbox" /> Hotel Room</label>
          </div>
          <div class="filter-group">
            <div class="filter-title">Price Range</div>
            <div class="chip">20€ - 200€</div>
            <div class="slider-placeholder"></div>
          </div>
          <div class="filter-group">
            <div class="filter-title">Analysis Time Window</div>
            <div class="chip wide">12 months</div>
          </div>
          <button class="apply-btn" disabled>Apply Options</button>
        </aside>

        <div class="panels">
          <div class="panel">
            <div class="panel-header">Statistics</div>
            <div class="placeholder">falta adicionar gráfico / tabela</div>
          </div>

          <div class="panel">
            <div class="panel-header">Temporal Analysis</div>
            <div class="placeholder">falta adicionar gráfico temporal</div>
          </div>

          <div class="panel">
            <div class="panel-header">Top 5 neighbourhoods</div>
            <div class="placeholder">falta adicionar gráfico</div>
          </div>

          <div class="panel">
            <div class="panel-header">Map</div>
            <div class="placeholder">falta adicionar mapa</div>
          </div>
        </div>
      </section>

      <p v-if="loading" class="info">Loading…</p>
      <p v-if="error" class="err">{{ error }}</p>
    </main>
  </div>
</template>

<script setup>
import { onMounted, ref, watch, computed } from "vue";
import AppHeader from "../components/AppHeader.vue";
import { apiGet } from "../services/api";
import houseIcon from "../assets/house.svg";
import competitiveIcon from "../assets/competitive.svg";
import homeIcon from "../assets/home.svg";
import markIcon from "../assets/mark.svg";
import { useRoute } from "vue-router";

const props = defineProps({ city: String });
const route = useRoute();

const loading = ref(false);
const error = ref("");
const stats = ref({
  activeListings: null,
  avgPrice: null,
  occRate: null,
  anomalies: null,
});

const cityTitle = computed(() =>
  props.city ? props.city.charAt(0).toUpperCase() + props.city.slice(1) : "City"
);

async function load() {
  loading.value = true;
  error.value = "";
  stats.value = {
    activeListings: null,
    avgPrice: null,
    occRate: null,
    anomalies: null,
  };

  try {
    const params = new URLSearchParams();
    params.set("city", props.city);
    const quarter = route.query.quarter;
    if (quarter && quarter !== "all") {
      params.set("quarter", quarter);
    }
    const data = await apiGet(`/listings?${params.toString()}`);

    stats.value.activeListings = data.length;

    const prices = data
      .map((x) => String(x.price ?? "").replace(/[^\d.]/g, ""))
      .map((v) => Number(v))
      .filter((n) => Number.isFinite(n) && n > 0);
    if (prices.length) {
      const avg = prices.reduce((a, b) => a + b, 0) / prices.length;
      stats.value.avgPrice = avg.toFixed(0);
    }

    const occs = data
      .map((x) => Number(x.estimated_occupancy_l365d))
      .filter((n) => Number.isFinite(n) && n >= 0);
    if (occs.length) {
      const avgOcc = occs.reduce((a, b) => a + b, 0) / occs.length;
      stats.value.occRate = avgOcc.toFixed(0);
    }

    stats.value.anomalies = occs.filter((n) => n > 300).length;
  } catch (e) {
    error.value = String(e);
  } finally {
    loading.value = false;
  }
}

onMounted(load);
watch(
  () => props.city,
  () => load()
);

watch(
  () => route.query.quarter,
  () => load()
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
  padding: 28px 24px 48px;
}

.city-title {
  margin: 12px 0 18px;
  font-size: 30px;
  color: #c04c36;
  font-weight: 800;
}

.metrics {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 14px;
  margin-bottom: 18px;
}

.metric-card {
  background: #2c8a8d;
  color: #eef5f5;
  border-radius: 18px;
  padding: 12px 16px;
  box-shadow: 0 14px 28px rgba(31, 120, 130, 0.25);
}

.metric-label {
  font-size: 14px;
  font-weight: 700;
  opacity: 0.9;
}

.metric-body {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 8px;
}

.metric-icon {
  width: 34px;
  height: 34px;
  object-fit: contain;
}

.metric-value {
  font-size: 26px;
  font-weight: 800;
}

.layout {
  display: grid;
  grid-template-columns: 300px 1fr;
  gap: 18px;
  margin-top: 12px;
}

.filters {
  background: #b7d6d8;
  border-radius: 18px;
  padding: 18px 16px;
  box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.04), 0 12px 24px rgba(16, 40, 73, 0.12);
}

.filters h3 {
  margin: 0 0 10px;
  color: #18325a;
  font-size: 22px;
}

.filter-group {
  margin: 12px 0;
  color: #1b2d4b;
  font-weight: 700;
}

.filter-title {
  margin-bottom: 6px;
}

.filter-group label {
  display: block;
  font-weight: 600;
  margin: 4px 0;
}

.chip {
  display: inline-flex;
  padding: 8px 10px;
  background: #e1f0f2;
  border-radius: 12px;
  font-weight: 700;
}

.chip.wide {
  padding: 8px 14px;
}

.slider-placeholder {
  height: 10px;
  background: linear-gradient(90deg, #3a758c 30%, #1b2d4b 30%);
  border-radius: 8px;
  margin-top: 8px;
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

.panels {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 14px;
}

.panel {
  background: #eaf3f6;
  border-radius: 18px;
  padding: 12px;
  box-shadow: 0 10px 22px rgba(16, 40, 73, 0.12);
  min-height: 200px;
}

.panel-header {
  font-weight: 800;
  font-size: 18px;
  color: #1b2d4b;
  margin-bottom: 8px;
}

.placeholder {
  background: #d7e6ec;
  border-radius: 12px;
  padding: 16px;
  text-align: center;
  color: #38506b;
  font-weight: 700;
  min-height: 120px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.info {
  margin-top: 12px;
}

.err {
  color: #b00020;
  margin-top: 12px;
}

@media (max-width: 900px) {
  .layout {
    grid-template-columns: 1fr;
  }
  .filters {
    order: 2;
  }
}
</style>
