<template>
  <div class="page">
    <AppHeader />

    <main class="container">
      <h1>Choose a city</h1>
      <p class="sub">Explore listings, prices and occupancy.</p>

      <div class="grid">
        <button class="city" @click="go('amsterdam')">Amsterdam</button>
        <button class="city" @click="go('lisbon')">Lisbon</button>
        <button class="city" @click="go('dublin')">Dublin</button>
      </div>

      <div class="actions">
        <button class="secondary" @click="$router.push('/anomalies')">
          View anomalies
        </button>
      </div>
    </main>
  </div>
</template>

<script>
import AppHeader from "../components/AppHeader.vue";

export default {
  components: { AppHeader },
  methods: {
    go(city) {
      this.$router.push(`/city/${city}`);
    },
  },
};
</script>

<style scoped>
.page{ min-height:100vh; background:#f6fbfb; }
.container{ max-width:1100px; margin:0 auto; padding:24px; }
.sub{ opacity:.75; margin-top:6px; }
.grid{ display:grid; grid-template-columns: repeat(3, 1fr); gap:16px; margin-top:18px; }
.city{
  padding:22px; border-radius:14px; border:0; cursor:pointer;
  background:#bfe1de; font-size:18px; font-weight:700;
}
.actions{ margin-top:18px; }
.secondary{
  padding:12px 16px; border-radius:12px; border:0; cursor:pointer;
  background:#e5f3f2;
}
</style>
