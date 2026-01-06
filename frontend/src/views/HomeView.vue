<template>
<div class="home">
  <AppHeader />

  <main class="content">
      <div class="title-block">
        <h1>
          Welcome to <span class="accent">Inside</span>Airbnb!
        </h1>
        <p>Choose a city</p>
      </div>

      <div class="search-row">
        <div class="search-box">
          <input
            v-model="search"
            type="text"
            placeholder="Search by city name"
            aria-label="Search by city name"
          />
          <button class="icon-btn" aria-label="Search">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#1b2d4b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="11" cy="11" r="7" />
              <line x1="16.65" y1="16.65" x2="21" y2="21" />
            </svg>
          </button>
        </div>
        <button class="pill filters">Filters</button>
      </div>

      <div class="cards">
        <button
          v-for="city in cities"
          :key="city.slug"
          class="city-card"
          @click="go(city.slug)"
        >
          <span class="flag" aria-hidden="true">{{ city.flag }}</span>
          <span class="city-name">{{ city.name }}</span>
          <img
            v-if="city.anomaly"
            class="mark"
            :src="markIcon"
            alt="Anomaly detected"
          />
        </button>
      </div>

      <div class="legend-row">
        <div class="legend">
          <img class="mark small" :src="markIcon" alt="Anomaly detected" />
          <span>Anomaly detected!</span>
        </div>
        <button class="pill compare" @click="compare">Compare cities</button>
      </div>
    </main>

    <img class="bg" src="../assets/background.svg" alt="" />

    <div v-if="showQuarterPicker" class="overlay" @click.self="showQuarterPicker = false">
      <div class="picker">
        <div class="picker-title">
          {{ pickedCity?.name || "Select quarter" }}
        </div>
        <button
          v-for="opt in quarterOptions"
          :key="opt.value"
          class="picker-option"
          @click="selectQuarter(opt.value)"
        >
          {{ opt.label }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import AppHeader from "../components/AppHeader.vue";
import markIcon from "../assets/mark.svg";
import { useCitiesStore } from "../store/store";
import { useRouter } from "vue-router";

const router = useRouter();
const store = useCitiesStore();

const search = ref("");
const showQuarterPicker = ref(false);
const pickedCity = ref(null);

const quarterOptions = [
  { label: "Quarter 1", value: "q1" },
  { label: "Quarter 2", value: "q2" },
  { label: "Quarter 3", value: "q3" },
  { label: "All year", value: "all" },
];

const normalizeCity = (name) =>
  name ? name.toLowerCase().replace(/\s+/g, "") : "";

const flagMap = {
  amsterdam: "🇳🇱",
  porto: "🇵🇹",
  lisbon: "🇵🇹",
  dublin: "🇮🇪",
  berlin: "🇩🇪",
  paris: "🇫🇷",
  naples: "🇮🇹",
  rome: "🇮🇹",
  milan: "🇮🇹",
  bristol: "🇬🇧",
  london: "🇬🇧",
  madrid: "🇪🇸",
  barcelona: "🇪🇸",
  tokyo: "🇯🇵",
  lyon: "🇫🇷",
  munich: "🇩🇪",
  rotterdam: "🇳🇱",
  riodejaneiro: "🇧🇷",
};

const cities = computed(() => {
  const q = search.value.trim().toLowerCase();
  return store.cityStatsList
    .map((c) => {
      const slug = normalizeCity(c.city);
      const name = c.city
        ? c.city.charAt(0).toUpperCase() + c.city.slice(1)
        : "Unknown";
      const country = c.country || "";
      return {
        ...c,
        slug,
        name,
        flag: flagMap[slug] || "🏳️",
        anomaly: !!c.has_anomaly || store.cityHasAnomaly(slug),
      };
    })
    .filter((c) => (q ? c.name.toLowerCase().includes(q) : true))
    .sort((a, b) => a.name.localeCompare(b.name));
});

const go = (citySlug) => {
  const cityObj = cities.value.find((c) => c.slug === citySlug);
  pickedCity.value = cityObj || { slug: citySlug };
  showQuarterPicker.value = true;
};

const compare = () => {
  router.push("/anomalies");
};

const selectQuarter = (q) => {
  if (!pickedCity.value) return;
  const query = q === "all" ? {} : { quarter: q };
  router.push({ path: `/city/${pickedCity.value.slug}`, query });
  showQuarterPicker.value = false;
};

onMounted(() => {
  store.loadCityStats().catch((e) => {
    console.error("Erro ao carregar city stats", e);
  });
});
</script>

<style scoped>
.home {
  position: relative;
  min-height: 100vh;
  overflow: hidden;
}

.content {
  max-width: 1100px;
  margin: 0 auto;
  padding: 28px 24px 64px;
  position: relative;
  z-index: 1;
}

.title-block {
  text-align: center;
  margin: 36px 0 18px;
  color: #12284c;
}

.title-block h1 {
  margin: 0;
  font-size: 42px;
  font-weight: 600;
  letter-spacing: 0.2px;
}

.title-block p {
  margin: 6px 0 0;
  font-size: 22px;
  font-weight: 600;
}

.accent {
  color: #d44a2c;
}

.search-row {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 12px;
  align-items: center;
  margin: 56px 0px 112px 0px;
}

.search-box {
  display: flex;
  align-items: center;
  background: #f7fbff;
  border: 2px solid #d8e6f5;
  border-radius: 16px;
  padding: 8px 10px 8px 14px;
  box-shadow: 0 12px 32px rgba(16, 40, 73, 0.12);
}

.search-box input {
  flex: 1;
  border: none;
  background: transparent;
  font-size: 16px;
  color: #13294a;
  outline: none;
}

.icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border: none;
  background: transparent;
  cursor: pointer;
}

.pill {
  border: none;
  border-radius: 18px;
  background: #28848b;
  color: #fff;
  font-size: 16px;
  font-weight: 700;
  padding: 12px 22px;
  box-shadow: 0 14px 28px rgba(40, 132, 139, 0.35);
  cursor: pointer;
}

.filters {
  min-width: 104px;
}

.cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 16px 22px;
  margin-top: 10px;
}

.city-card {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 14px;
  padding: 16px 18px;
  border: none;
  border-radius: 18px;
  background: #73b9c5;
  color: #1c304b;
  font-weight: 800;
  font-size: 20px;
  cursor: pointer;
  box-shadow: 0 14px 28px rgba(29, 89, 99, 0.26);
  transition: transform 120ms ease, box-shadow 120ms ease;
}

.city-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 18px 32px rgba(29, 89, 99, 0.32);
}

.flag {
  font-size: 26px;
}

.city-name {
  text-align: left;
}

.mark {
  width: 30px;
  height: 30px;
  object-fit: contain;
}

.mark.small {
  width: 24px;
  height: 24px;
  margin-right: 8px;
}

.legend-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 20px;
  flex-wrap: wrap;
  gap: 12px;
}

.legend {
  display: flex;
  align-items: center;
  font-weight: 700;
  color: #102849;
}

.compare {
  min-width: 170px;
}

.bg {
  position: absolute;
  right: 0;
  bottom: 0;
  width: 700px;
  opacity: 0.9;
  z-index: 0;
  pointer-events: none;
}

@media (max-width: 900px) {
  .title-block h1 {
    font-size: 28px;
  }
  .title-block p {
    font-size: 19px;
  }
  .search-row {
    grid-template-columns: 1fr;
  }
  .filters {
    justify-self: flex-start;
  }
  .bg-shape {
    display: none;
  }
}

.overlay {
  position: fixed;
  inset: 0;
  background: rgba(16, 40, 73, 0.08);
  backdrop-filter: blur(2px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10;
}

.picker {
  background: rgba(195, 225, 233, 0.45);
  backdrop-filter: blur(20px);
  border-radius: 16px;
  padding: 12px;
  width: 260px;
  box-shadow: 0 18px 36px rgba(16, 40, 73, 0.25), inset 0 0 20px 10px rgba(255, 255, 255, 0.5);
  border: 1px solid rgba(255, 255, 255, 0.8);
}

.picker-title {
  font-weight: 800;
  color: #1b2d4b;
  padding: 8px 10px;
}

.picker-option {
  width: 100%;
  text-align: left;
  margin: 6px 0;
  padding: 10px 12px;
  border: none;
  border-radius: 12px;
  background: rgba(99, 164, 175, 0.6);
  box-shadow: inset 0 0 12px 4px rgba(255, 255, 255, 0.25), 0 0 4px rgba(16, 40, 73, 0.18);;
  backdrop-filter: blur(10px);
  color: #13294a;
  font-weight: 700;
  cursor: pointer;
  transition: transform 100ms ease, box-shadow 100ms ease;
}

.picker-option:hover {
  transform: translateY(-1px);
  box-shadow:  inset 0 0 12px 4px rgba(255, 255, 255, 0.25),0 0 18px 6px rgba(16, 40, 73, 0.18);
}
</style>
