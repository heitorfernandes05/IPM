<template>
  <div class="page">
    <AppHeader />

    <main class="content">
      <section class="titles">
        <h1 class="title">
          Detected anomalies in <span class="accent">{{ cityTitle }}</span> (last 12 months)
        </h1>
        <h2 class="subtitle">Anomalies found in Neighbourhood, City:</h2>
      </section>

      <div class="grid">
        <div class="left">
          <div class="list-card">
            <div v-for="item in anomalies" :key="item.id" class="anomaly-item">
              <img class="icon" :src="markIcon" alt="Anomaly" />
              <div class="anomaly-text">
                <div class="name">{{ item.name }}</div>
                <div class="desc">{{ item.desc }}</div>
              </div>
            </div>
          </div>

          <div class="actions">
            <button class="pill" @click="goBack">Back to city overview</button>
            <button class="pill ghost">Generate report (PDF)</button>
          </div>
        </div>

        <div class="right">
          <div class="card caption">
            <div class="card-title">Caption</div>
            <div class="legend-row">
              <span class="dot red"></span> High occupancy (&gt;=300 days or availability &lt;65)
            </div>
            <div class="legend-row">
              <span class="dot orange"></span> Price spike anomaly
            </div>
            <div class="legend-row">
              <span class="dot yellow"></span> Inactive Listing
            </div>
          </div>

          <div class="card filters">
            <div class="card-title">Filters</div>
            <div class="filter-block">
              <div class="filter-title">Type of anomaly</div>
              <label><input type="checkbox" checked /> High occupancy</label>
              <label><input type="checkbox" /> Price spike</label>
              <label><input type="checkbox" /> Inactive Listing</label>
            </div>
            <div class="filter-block">
              <div class="filter-title">Neighbourhood</div>
              <select>
                <option>De Pijp - Rivierenbuurt</option>
                <option>Centrum</option>
                <option>West</option>
              </select>
            </div>
            <div class="filter-block">
              <div class="filter-title">Price Range</div>
              <div class="slider"></div>
            </div>
            <div class="filter-block">
              <div class="filter-title">Analysis Time Window</div>
              <div class="chip">12 months</div>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { computed } from "vue";
import { useRouter } from "vue-router";
import AppHeader from "../components/AppHeader.vue";
import markIcon from "../assets/mark.svg";

const props = defineProps({ city: String });
const router = useRouter();

const cityTitle = computed(() =>
  props.city ? props.city.charAt(0).toUpperCase() + props.city.slice(1) : "City"
);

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
  background: #f7fbff;
}
.content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px;
}
.titles {
  margin: 12px 0 18px;
}
.title {
  font-size: 28px;
  margin: 0 0 6px;
  color: #b74934;
}
.accent {
  color: #b74934;
}
.subtitle {
  margin: 0;
  font-size: 20px;
  color: #1c2f4c;
}
.grid {
  display: grid;
  grid-template-columns: 1.1fr 0.9fr;
  gap: 18px;
}
.left {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.list-card {
  background: #8ab8bf;
  border-radius: 20px;
  padding: 12px;
  box-shadow: 0 14px 28px rgba(31, 120, 130, 0.2);
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.anomaly-item {
  background: #cde5eb;
  border-radius: 16px;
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
.actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}
.pill {
  border: none;
  background: #2c8a8d;
  color: #fff;
  border-radius: 16px;
  padding: 12px 18px;
  font-weight: 800;
  cursor: pointer;
  box-shadow: 0 12px 24px rgba(31, 120, 130, 0.25);
}
.pill.ghost {
  background: #48919b;
}
.right {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.card {
  background: #7daeb5;
  border-radius: 20px;
  padding: 14px;
  box-shadow: 0 14px 28px rgba(31, 120, 130, 0.2);
  color: #1b2d4b;
  font-weight: 800;
}
.card-title {
  font-size: 20px;
  margin-bottom: 8px;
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
.filters {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.filter-block {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-weight: 700;
}
.filter-title {
  font-size: 16px;
}
.filters label {
  display: flex;
  align-items: center;
  gap: 6px;
  font-weight: 700;
}
.filters input[type="checkbox"] {
  width: 16px;
  height: 16px;
}
.filters select {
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
.chip {
  display: inline-flex;
  padding: 8px 12px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.4);
}

@media (max-width: 900px) {
  .grid {
    grid-template-columns: 1fr;
  }
  .list-card,
  .card {
    width: 100%;
  }
}
</style>
