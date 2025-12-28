<template>
  <div class="page">
    <AppHeader />

    <main class="container">
      <h1>{{ cityTitle }}</h1>

      <div class="cards">
        <div class="card">
          <div class="label">Active listings</div>
          <div class="value">{{ stats.activeListings ?? "—" }}</div>
        </div>

        <div class="card">
          <div class="label">Average price (night)</div>
          <div class="value">{{ stats.avgPrice ? `€${stats.avgPrice}` : "—" }}</div>
        </div>

        <div class="card">
          <div class="label">Occupancy rate</div>
          <div class="value">—</div>
        </div>

        <div class="card">
          <div class="label">Anomalies</div>
          <div class="value">—</div>
        </div>
      </div>

      <div class="buttons">
        <button @click="$router.push(`/city/${city}/temporal`)">Temporal Analysis</button>
        <button @click="$router.push(`/city/${city}/statistics`)">Statistics</button>
        <button @click="$router.push(`/city/${city}/compare`)">Compare</button>
        <button @click="$router.push(`/city/${city}/anomalies`)">Anomalies</button>
      </div>

      <p v-if="loading">Loading…</p>
      <p v-if="error" class="err">{{ error }}</p>
    </main>
  </div>
</template>

<script>
import AppHeader from "../components/AppHeader.vue";
import { apiGet } from "../services/api";

export default {
  components: { AppHeader },
  props: { city: String },
  data() {
    return { loading: false, error: "", stats: {} };
  },
  computed: {
    cityTitle() {
      return this.city ? this.city[0].toUpperCase() + this.city.slice(1) : "City";
    },
  },
  mounted() {
    this.load();
  },
  watch: {
    city() {
      this.load();
    },
  },
  methods: {
    async load() {
      this.loading = true;
      this.error = "";
      this.stats = {};

      try {
        const data = await apiGet(`/${this.city}.listings?_limit=5000`);

        this.stats.activeListings = data.length;

        const prices = data
          .map((x) => String(x.price ?? "").replace(/[^\d.]/g, ""))
          .map((v) => Number(v))
          .filter((n) => Number.isFinite(n) && n > 0);

        if (prices.length) {
          const avg = prices.reduce((a, b) => a + b, 0) / prices.length;
          this.stats.avgPrice = avg.toFixed(0);
        }
      } catch (e) {
        this.error = String(e);
      } finally {
        this.loading = false;
      }
    },
  },
};
</script>

<style scoped>
.page{ min-height:100vh; background:#f6fbfb; }
.container{ max-width:1100px; margin:0 auto; padding:24px; }
.cards{ display:grid; grid-template-columns: repeat(4, 1fr); gap:14px; margin-top:14px; }
.card{ background:#bfe1de; border-radius:14px; padding:14px; }
.label{ font-size:13px; opacity:.75; }
.value{ font-size:26px; font-weight:800; margin-top:6px; }
.buttons{ display:flex; gap:10px; margin-top:18px; flex-wrap:wrap; }
button{ padding:10px 14px; border-radius:12px; border:0; background:#2f7f7a; color:white; cursor:pointer; }
.err{ color:#b00020; margin-top:10px; }
</style>
