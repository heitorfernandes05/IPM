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
            @focus="openSearchDropdown"
            @blur="closeSearchDropdown"
            @keydown.escape="showSearchDropdown = false"
          />
          <button class="icon-btn" aria-label="Search">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#1b2d4b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="11" cy="11" r="7" />
              <line x1="16.65" y1="16.65" x2="21" y2="21" />
            </svg>
          </button>
          <div v-if="showSearchDropdown" class="search-dropdown">
            <button
              v-for="city in searchOptions"
              :key="city.slug"
              class="search-option"
              @mousedown.prevent="selectSearchCity(city.slug)"
            >
              {{ city.name }}
            </button>
            <div v-if="!searchOptions.length" class="search-empty">
              No cities found.
            </div>
          </div>
        </div>
        <button class="pill filters">Filters</button>
      </div>

      <div class="section-label">Cities with the most listings</div>
      <div class="cards">
        <button
          v-for="city in featuredCities"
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

    <div v-if="showComparePicker" class="overlay" @click.self="closeComparePicker">
      <div class="compare-picker">
        <div class="compare-header">
          <div class="compare-title">Compare cities</div>
          <div class="compare-subtitle">
            {{ compareSelection.length }}/{{ compareLimit }} selected
          </div>
        </div>
        <div class="compare-list">
          <button
            v-for="city in compareCities"
            :key="city.slug"
            class="compare-option"
            :class="{ selected: compareSelectionSet.has(city.slug) }"
            :disabled="compareLimitReached && !compareSelectionSet.has(city.slug)"
            :aria-pressed="compareSelectionSet.has(city.slug)"
            @click="toggleCompareCity(city.slug)"
          >
            {{ city.name }}
          </button>
        </div>
        <div class="compare-actions">
          <button class="compare-action ghost" @click="closeComparePicker">
            Cancel
          </button>
          <button
            class="compare-action primary"
            :disabled="compareSelection.length < compareMinimum"
            @click="confirmCompare"
          >
            Compare
          </button>
        </div>
      </div>
    </div>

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
import { formatCityName } from "../utils/city";
import { useRouter } from "vue-router";

const router = useRouter();
const store = useCitiesStore();

const search = ref("");
const showSearchDropdown = ref(false);
const showQuarterPicker = ref(false);
const showComparePicker = ref(false);
const pickedCity = ref(null);
const compareSelection = ref([]);
const compareLimit = 5;
const compareMinimum = 2;
let searchBlurTimer = null;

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

const allCities = computed(() => {
  const list = store.cityStatsList.map((c) => {
    const slug = normalizeCity(c.city);
      const name = c.city ? formatCityName(c.city) : "Unknown";
    const country = c.country || "";
    return {
      ...c,
      slug,
      name,
      flag: flagMap[slug] || "🏳️",
      anomaly: !!c.has_anomaly || store.cityHasAnomaly(slug),
    };
  });
  return list.sort((a, b) => a.name.localeCompare(b.name));
});

const searchOptions = computed(() => {
  const q = search.value.trim().toLowerCase();
  return q
    ? allCities.value.filter((c) => c.name.toLowerCase().includes(q))
    : allCities.value;
});

const featuredCities = computed(() => {
  return [...allCities.value]
    .sort((a, b) => {
      const diff = (Number(b.listingCount) || 0) - (Number(a.listingCount) || 0);
      return diff !== 0 ? diff : a.name.localeCompare(b.name);
    })
    .slice(0, 9);
});

const compareCities = computed(() => allCities.value);
const compareSelectionSet = computed(() => new Set(compareSelection.value));
const compareLimitReached = computed(() => compareSelection.value.length >= compareLimit);

const go = (citySlug) => {
  const cityObj = allCities.value.find((c) => c.slug === citySlug);
  pickedCity.value = cityObj || { slug: citySlug };
  showQuarterPicker.value = true;
};

const openSearchDropdown = () => {
  if (searchBlurTimer) {
    clearTimeout(searchBlurTimer);
    searchBlurTimer = null;
  }
  showSearchDropdown.value = true;
};

const closeSearchDropdown = () => {
  if (searchBlurTimer) clearTimeout(searchBlurTimer);
  searchBlurTimer = setTimeout(() => {
    showSearchDropdown.value = false;
  }, 120);
};

const selectSearchCity = (slug) => {
  showSearchDropdown.value = false;
  search.value = "";
  go(slug);
};

const compare = () => {
  showComparePicker.value = true;
  showQuarterPicker.value = false;
  compareSelection.value = [];
};

const closeComparePicker = () => {
  showComparePicker.value = false;
  compareSelection.value = [];
};

const toggleCompareCity = (slug) => {
  if (!slug) return;
  if (compareSelectionSet.value.has(slug)) {
    compareSelection.value = compareSelection.value.filter((s) => s !== slug);
    return;
  }
  if (compareSelection.value.length >= compareLimit) return;
  compareSelection.value = [...compareSelection.value, slug];
};

const confirmCompare = () => {
  if (compareSelection.value.length < compareMinimum) return;
  const slugs = compareSelection.value;
  router.push({
    name: "compare",
    params: { city: slugs[0] },
    query: { cities: slugs.join(",") },
  });
  closeComparePicker();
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
  max-width: 1320px;
  margin: 0 auto;
  padding: 12px 16px 36px;
  position: relative;
  z-index: 1;
}

.title-block {
  text-align: center;
  margin: 84px 0 42px;
  color: #12284c;
}

.title-block h1 {
  margin: 0;
  font-size: 48px;
  font-weight: 600;
  letter-spacing: 0.2px;
}

.title-block p {
  margin: 6px 0 0;
  font-size: 24px;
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
  margin: 28px 0 84px;
}

.search-box {
  position: relative;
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

.search-dropdown {
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
  right: 0;
  background: #f7fbff;
  border: 2px solid #d8e6f5;
  border-radius: 14px;
  padding: 8px;
  max-height: 260px;
  overflow: auto;
  box-shadow: 0 18px 32px rgba(16, 40, 73, 0.12);
  z-index: 3;
}

.search-option {
  width: 100%;
  text-align: left;
  border: none;
  background: rgba(99, 164, 175, 0.6);
  border-radius: 12px;
  padding: 8px 12px;
  font-weight: 700;
  color: #13294a;
  cursor: pointer;
  box-shadow: inset 0 0 12px rgba(255, 255, 255, 0.35);
  transition: transform 100ms ease, box-shadow 100ms ease;
  margin-bottom: 6px;
}

.search-option:last-child {
  margin-bottom: 0;
}

.search-option:hover {
  transform: translateY(-1px);
  box-shadow: inset 0 0 12px rgba(255, 255, 255, 0.35), 0 6px 12px rgba(16, 40, 73, 0.12);
}

.search-empty {
  padding: 8px 10px;
  color: #1b2d4b;
  font-weight: 700;
  opacity: 0.7;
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

.section-label {
  margin: 8px 0 16px;
  font-weight: 800;
  color: #1b2d4b;
  letter-spacing: 0.2px;
}

.cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 16px 22px;
  margin-top: 4px;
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
  width: 80%;
  max-width: 900px;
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

.compare-picker {
  background: rgba(195, 225, 233, 0.45);
  backdrop-filter: blur(20px);
  border-radius: 18px;
  padding: 14px;
  width: min(320px, 86vw);
  box-shadow: 0 18px 36px rgba(16, 40, 73, 0.25), inset 0 0 20px 10px rgba(255, 255, 255, 0.5);
  border: 1px solid rgba(255, 255, 255, 0.8);
}

.compare-header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  padding: 6px 10px 10px;
}

.compare-title {
  font-weight: 800;
  color: #1b2d4b;
  font-size: 18px;
}

.compare-subtitle {
  font-size: 12px;
  font-weight: 700;
  color: #2a4a6b;
  opacity: 0.8;
}

.compare-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 300px;
  overflow: auto;
  padding: 0 6px 6px;
}

.compare-option {
  width: 100%;
  text-align: left;
  padding: 12px 14px;
  border: none;
  border-radius: 14px;
  background: rgba(99, 164, 175, 0.6);
  box-shadow: inset 0 0 12px 4px rgba(255, 255, 255, 0.25), 0 0 4px rgba(16, 40, 73, 0.18);
  backdrop-filter: blur(10px);
  color: #13294a;
  font-weight: 700;
  cursor: pointer;
  transition: transform 100ms ease, box-shadow 100ms ease, background 120ms ease;
}

.compare-option:hover {
  transform: translateY(-1px);
  box-shadow: inset 0 0 12px 4px rgba(255, 255, 255, 0.25), 0 0 18px 6px rgba(16, 40, 73, 0.18);
}

.compare-option.selected {
  background: rgba(65, 150, 166, 0.9);
  color: #0f223f;
  box-shadow: inset 0 0 12px 4px rgba(255, 255, 255, 0.35), 0 0 18px 6px rgba(16, 40, 73, 0.2);
}

.compare-option:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.compare-actions {
  display: flex;
  gap: 10px;
  padding: 10px 6px 4px;
}

.compare-action {
  flex: 1;
  border: none;
  border-radius: 12px;
  padding: 10px 12px;
  font-weight: 700;
  cursor: pointer;
}

.compare-action.primary {
  background: #28848b;
  color: #fff;
  box-shadow: 0 10px 20px rgba(40, 132, 139, 0.35);
}

.compare-action.ghost {
  background: rgba(255, 255, 255, 0.5);
  color: #1b2d4b;
  border: 1px solid rgba(40, 132, 139, 0.35);
}

.compare-action:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  box-shadow: none;
}
</style>
