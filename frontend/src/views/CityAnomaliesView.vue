<template>
  <div class="page">
    <AppHeader />

    <main class="container">
      <h1 class="title">Detected anomalies - {{ cityTitle }}</h1>
      <p class="subtitle">Anomalies found in neighbourhoods of {{ cityTitle }} (last 12 months)</p>

      <div class="content">
        <section class="chart-card">
          <div class="anomaly-list">
            <div v-for="item in anomalies" :key="item.id" class="anomaly-item">
              <img class="icon" :src="markIcon" alt="Anomaly" />
              <div class="anomaly-text">
                <div class="name">{{ item.name }}</div>
                <div class="desc">{{ item.desc }}</div>
              </div>
            </div>
          </div>
        </section>

        <aside class="options-col">
          <div class="options-card">
            <h3>Caption</h3>
            <div class="legend-row">
              🔴 High occupancy (&gt;=300 days or availability &lt;65)
            </div>
            <div class="legend-row">
              🟠 Price spike anomaly
            </div>
            <div class="legend-row">
              🟡 Inactive Listing
            </div>
          </div>
          <div class="options-card">
            <h3>Filters</h3>
            <div class="opt-group">
              <div class="opt-title">Type of anomaly</div>
              <label><input type="checkbox" checked /> High occupancy</label>
              <label><input type="checkbox" /> Price spike</label>
              <label><input type="checkbox" /> Inactive Listing</label>
            </div>
            <div class="opt-group">
              <div class="opt-title">Neighbourhood</div>
              <select>
                <option>De Pijp - Rivierenbuurt</option>
                <option>Centrum</option>
                <option>West</option>
              </select>
            </div>
            <div class="opt-group">
              <div class="opt-title">Price Range</div>
              <div class="slider"></div>
              <div class="price-max">200€</div>
            </div>
            <div class="opt-group">
              <div class="opt-title">Analysis Time Window</div>
              <div class="chip">12 months</div>
            </div>
            <button class="apply-btn" disabled>Apply Options</button>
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
import { computed } from "vue";
import { useRouter } from "vue-router";
import { formatCityName } from "../utils/city";
import AppHeader from "../components/AppHeader.vue";
import markIcon from "../assets/mark.svg";

const props = defineProps({ city: String });
const router = useRouter();

const cityTitle = computed(() => formatCityName(props.city));

const anomalies = [
  {
    id: 1,
    name: "Apartment Sarphatipark Views",
    desc: "High occupancy (342 days last year)",
  },
  {
    id: 2,
    name: "Urban Studio Albert Cuyp",
    desc: "High occupancy (326 days last year)",
  },
  {
    id: 3,
    name: "Heineken Loft",
    desc: "High occupancy (355 days last year)",
  },
];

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
.options-card {
  background: #b7d6d8;
  border-radius: 18px;
  padding: 16px;
  box-shadow: 0 12px 24px rgba(16, 40, 73, 0.12);
  color: #1b2d4b;
}

.options-col {
  display: flex;
  flex-direction: column;
  gap: 16px;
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
.dot.red {
  background: #e82121;
}
.dot.orange {
  background: #f89c27;
}
.dot.yellow {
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
.slider {
  height: 8px;
  border-radius: 8px;
  background: linear-gradient(90deg, #3a758c 40%, #1b2d4b 40%);
  position: relative;
}
.slider::after {
  content: "";
  position: absolute;
  left: 40%;
  top: 50%;
  transform: translateY(-50%);
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #2c8a8d;
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.2);
}
.price-max {
  text-align: right;
  font-weight: 800;
}
.chip {
  display: inline-flex;
  padding: 8px 12px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.4);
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

@media (max-width: 900px) {
  .content {
    grid-template-columns: 1fr;
  }
}
</style>
