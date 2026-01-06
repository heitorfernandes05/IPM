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
          <div class="metric-header">
            <div class="metric-label">Anomalies</div>
            <button class="view-btn" @click="goAnomalies">View</button>
          </div>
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
            <div class="filter-title">City</div>
            <div class="quarter-picker">
              <button class="chip wide selectable" @click="toggleCityOptions">
                {{ cityTitle }}
              </button>
              <div v-if="showCityOptions" class="quarter-menu">
                <button
                  v-for="opt in cityOptions"
                  :key="opt.value"
                  class="quarter-option"
                  @click="selectCity(opt.value)"
                >
                  {{ opt.label }}
                </button>
              </div>
            </div>
          </div>
          <div class="filter-group">
            <div class="filter-title">Analysis Time Window</div>
            <div class="quarter-picker">
              <button class="chip wide selectable" @click="toggleQuarterOptions">
                <template v-if="currentQuarter === 'all'">All year</template>
                <template v-else-if="currentQuarter">Quarter {{ currentQuarterLabel }}</template>
                <template v-else>All year</template>
              </button>
              <div v-if="showQuarterOptions" class="quarter-menu">
                <button
                  v-for="opt in quarterOptions"
                  :key="opt.value"
                  class="quarter-option"
                  @click="selectQuarter(opt.value)"
                >
                  {{ opt.label }}
                </button>
              </div>
            </div>
          </div>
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
          <button class="apply-btn" disabled>Apply Options</button>
        </aside>

        <div class="panels">
          <div class="panel stats-panel">
            <div class="panel-header">Statistics</div>
            <div class="stats-scroll">
              <div class="stat-card">
                <div class="stat-title">Room type</div>
                <div class="room-grid">
                  <div class="room-bars">
                    <div class="bar-item">
                      <span>Entire home/apt</span>
                      <div class="bar-track">
                        <div
                          class="bar-fill entire"
                          :style="{ width: roomTypePerc.entire + '%' }"
                          :title="`${roomTypeCounts.entire} entire homes/apartments`"
                        ></div>
                      </div>
                    </div>
                    <div class="bar-item">
                      <span>Private room</span>
                      <div class="bar-track">
                        <div
                          class="bar-fill private"
                          :style="{ width: roomTypePerc.private + '%' }"
                          :title="`${roomTypeCounts.private} private rooms`"
                        ></div>
                      </div>
                    </div>
                    <div class="bar-item">
                      <span>Shared room</span>
                      <div class="bar-track">
                        <div
                          class="bar-fill shared"
                          :style="{ width: roomTypePerc.shared + '%' }"
                          :title="`${roomTypeCounts.shared} shared rooms`"
                        ></div>
                      </div>
                    </div>
                    <div class="bar-item">
                      <span>Hotel room</span>
                      <div class="bar-track">
                        <div
                          class="bar-fill hotel"
                          :style="{ width: roomTypePerc.hotel + '%' }"
                          :title="`${roomTypeCounts.hotel} hotel rooms`"
                        ></div>
                      </div>
                    </div>
                    <div class="bar-legend">Listings</div>
                  </div>
                  <div class="room-stats">
                    <div class="room-highlight">
                      {{ roomTypePerc.entire.toFixed(1) }}%
                      <div class="room-sub">entire homes/apartments</div>
                    </div>
                    <div class="room-line">
                      {{ roomTypeCounts.entire }} ({{ roomTypePerc.entire.toFixed(1) }}%)
                      <span class="room-sub">entire homes/apartments</span>
                    </div>
                    <div class="room-line">
                      {{ roomTypeCounts.private }} ({{ roomTypePerc.private.toFixed(1) }}%)
                      <span class="room-sub">private rooms</span>
                    </div>
                    <div class="room-line">
                      {{ roomTypeCounts.shared }} ({{ roomTypePerc.shared.toFixed(1) }}%)
                      <span class="room-sub">shared rooms</span>
                    </div>
                    <div class="room-line">
                      {{ roomTypeCounts.hotel }} ({{ roomTypePerc.hotel.toFixed(1) }}%)
                      <span class="room-sub">hotel rooms</span>
                    </div>
                  </div>
                </div>
              </div>
              <div class="stat-card activity-card">
                <div class="stat-title">Activity</div>
                <div class="activity-grid">
                  <div class="activity-text">
                    The minimum stay, price and number of reviews have been used to estimate the number
                    of nights booked and the income for each listing, for 
                    <span class="highlight-period">{{ periodLabel }}</span>.
                  </div>
                  <div class="activity-metrics">
                    <div class="metric-line">{{ activity.avgNights ?? "—" }} <span>average nights booked</span></div>
                    <div class="metric-line">{{ activity.avgPrice ?? "—" }}€ <span>price/night</span></div>
                    <div class="metric-line">{{ activity.avgIncome ?? "—" }}€ <span>average income</span></div>
                  </div>
                </div>
                <div class="histogram">
                  <div class="hist-y">Listings</div>
                  <div class="hist-bars">
                    <div v-for="(bin, idx) in activity.occBins" :key="idx" class="hist-bar">
                      <div class="hist-fill" :style="{ height: bin.height + '%' }" :title="`${bin.count} listings`"></div>
                      <div class="hist-label">{{ bin.label }}</div>
                    </div>
                  </div>
                  <div class="hist-x">Occupancy rate ({{ periodLabel }})</div>
                </div>
              </div>
              <div class="stat-card license-card">
                <div class="stat-title">Licenses</div>
                <div class="license-grid">
                  <div class="license-left">
                    <div class="license-donut" :style="{ background: licenseGradient }">
                      <div class="license-hole">
                        <div class="license-total">{{ licenseStats.total || "—" }}</div>
                        <div class="license-sub">listings</div>
                      </div>
                    </div>
                    <div class="license-legend">
                      <div class="legend-item"><span class="legend-swatch licensed"></span>licensed</div>
                      <div class="legend-item"><span class="legend-swatch unlicensed"></span>unlicensed</div>
                      <div class="legend-item"><span class="legend-swatch exempt"></span>exempt</div>
                      <div class="legend-item"><span class="legend-swatch pending"></span>pending</div>
                    </div>
                  </div>
                  <div class="license-stats">
                    <div class="license-highlight">
                      {{ licensePerc.unlicensed.toFixed(1) }}%
                      <div class="license-sub">unlicensed</div>
                    </div>
                    <div class="license-line">
                      {{ licenseStats.licensed }} ({{ licensePerc.licensed.toFixed(1) }}%)
                      <span class="license-sub">licensed</span>
                    </div>
                    <div class="license-line">
                      {{ licenseStats.exempt }} ({{ licensePerc.exempt.toFixed(1) }}%)
                      <span class="license-sub">exempt</span>
                    </div>
                    <div class="license-line">
                      {{ licenseStats.pending }} ({{ licensePerc.pending.toFixed(1) }}%)
                      <span class="license-sub">pending</span>
                    </div>
                  </div>
                </div>
              </div>
              <div class="stat-card short-card">
                <div class="stat-title">Short-Term Rentals</div>
                <div class="activity-grid">
                  <div class="activity-text">
                    By looking at the minimum nights setting for the listings, we can see if the market has
                    shifted to longer-term stays. Was it to avoid regulations, or in response to changes
                    in travel demands?
                  </div>
                  <div class="activity-metrics">
                    <div class="metric-line highlight">
                      {{ shortTermPerc.short.toFixed(1) }}% <span>short-term rentals</span>
                    </div>
                    <div class="metric-line">
                      {{ shortTerm.shortCount }} ({{ shortTermPerc.short.toFixed(1) }}%)
                      <span>short-term rentals</span>
                    </div>
                    <div class="metric-line">
                      {{ shortTerm.longCount }} ({{ shortTermPerc.long.toFixed(1) }}%)
                      <span>longer-term rentals</span>
                    </div>
                  </div>
                </div>
                <div v-if="shortTerm.bins.length" class="histogram min-nights-hist">
                  <div class="hist-y">Listings</div>
                  <div class="hist-bars">
                    <div v-for="(bin, idx) in shortTerm.bins" :key="idx" class="hist-bar">
                      <div class="hist-fill" :style="{ height: bin.height + '%' }" :title="`${bin.count} listings`"></div>
                      <div class="hist-label">{{ bin.label }}</div>
                    </div>
                  </div>
                  <div class="hist-x">minimum nights</div>
                </div>
                <div v-else class="placeholder">No minimum nights data</div>
              </div>
              <div class="stat-card host-card">
                <div class="stat-title">Listing per Host</div>
                <div class="activity-grid">
                  <div class="activity-text">
                    Some Airbnb hosts have multiple listings. A host may list separate rooms in the same
                    apartment, or multiple apartments or homes available in their entirety.
                  </div>
                  <div class="activity-metrics">
                    <div class="metric-line highlight">
                      {{ hostPerc.multi.toFixed(1) }}% <span>multi-listings</span>
                    </div>
                    <div class="metric-line">
                      {{ hostStats.singleCount }} ({{ hostPerc.single.toFixed(1) }}%)
                      <span>single listings</span>
                    </div>
                    <div class="metric-line">
                      {{ hostStats.multiCount }} ({{ hostPerc.multi.toFixed(1) }}%)
                      <span>multi-listings</span>
                    </div>
                  </div>
                </div>
                <div v-if="hostStats.bins.length" class="histogram host-hist">
                  <div class="hist-y">Listings</div>
                  <div class="hist-bars">
                    <div v-for="(bin, idx) in hostStats.bins" :key="idx" class="hist-bar">
                      <div class="hist-fill" :style="{ height: bin.height + '%' }" :title="`${bin.count} listings`"></div>
                      <div class="hist-label">{{ bin.label }}</div>
                    </div>
                  </div>
                  <div class="hist-x">listings per host</div>
                </div>
                <div v-else class="placeholder">No host listings data</div>
              </div>
            </div>
          </div>

          <div class="panel">
            <div class="panel-header with-btn">
              <span>Temporal Analysis</span>
              <button class="view-btn panel-view" @click="goTemporal">View</button>
            </div>
            <div v-if="temporalPoints.length" class="temporal-chart">
              <div class="temp-left">
                <div class="temp-y-label">Occupancy rate (%)</div>
                <div class="temp-y-ticks">
                  <div v-for="tick in tempTicks" :key="tick" class="temp-y-tick">
                    {{ tick }}
                  </div>
                </div>
              </div>
              <div class="temp-plot">
                <svg viewBox="0 0 300 120" preserveAspectRatio="none" class="temp-svg">
                  <polyline
                    fill="none"
                    stroke="#5aa9b0"
                    stroke-width="4"
                    :points="polylinePoints"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                  <circle
                    v-for="(p, idx) in svgPoints"
                    :key="idx"
                    :cx="p.x"
                    :cy="p.y"
                    r="5"
                    fill="#2b6d73"
                    stroke="#2b6d73"
                  />
                </svg>
                <div class="temp-grid-lines">
                  <div class="temp-grid-line" v-for="tick in tempTicks" :key="tick"></div>
                </div>
                <div class="temp-base-line"></div>
                <div class="temp-labels">
                  <div v-for="p in temporalPoints" :key="p.quarter" class="temp-label">
                    {{ p.label }}
                  </div>
                </div>
              </div>
            </div>
            <div v-else class="placeholder">falta adicionar gráfico temporal</div>
          </div>

          <div class="panel">
            <div class="panel-header">Top 5 neighbourhoods</div>
            <div v-if="topHoods.length" class="top-hoods">
              <div class="simple-bars" :style="{ gridTemplateColumns: hoodGridColumns }">
                <div class="base-line"></div>
                  <div
                    v-for="hood in topHoods"
                  :key="hood.name"
                  class="simple-bar"
                  :title="`${hood.name}: €${hood.avg.toFixed(0)}`"
                >
                  <div
                    class="simple-bar-fill"
                    :style="{ height: Math.max((hood.avg / hoodMaxScaled) * 100, 6) + '%' }"
                  >
                    <span class="hood-value">€{{ hood.avg.toFixed(0) }}</span>
                  </div>
                </div>
              </div>
              <div class="hood-labels" :style="{ gridTemplateColumns: hoodGridColumns }">
                <div v-for="hood in topHoods" :key="hood.name" class="hood-label">
                  {{ hood.name }}
                </div>
              </div>
              <div class="hood-x">Top 5 neighbourhoods – Price per night (€)</div>
            </div>
            <div v-else class="placeholder">falta adicionar gráfico</div>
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
import { useRoute, useRouter } from "vue-router";
import { useCitiesStore } from "../store/store";

const props = defineProps({ city: String });
const route = useRoute();
const router = useRouter();
const store = useCitiesStore();

const loading = ref(false);
const error = ref("");
const stats = ref({
  activeListings: null,
  avgPrice: null,
  occRate: null,
  anomalies: null,
  roomCounts: { entire: 0, private: 0, shared: 0, hotel: 0 },
});
const activity = ref({
  avgNights: null,
  avgPrice: null,
  avgIncome: null,
  occBins: [],
});
const licenseStats = ref({
  licensed: 0,
  unlicensed: 0,
  exempt: 0,
  pending: 0,
  total: 0,
});
const shortTerm = ref({
  shortCount: 0,
  longCount: 0,
  total: 0,
  bins: [],
});
const hostStats = ref({
  singleCount: 0,
  multiCount: 0,
  total: 0,
  bins: [],
});
const topHoods = ref([]);
const temporalPoints = ref([]);

const cityTitle = computed(() => {
  const slug = normalizeCity(props.city || "");
  if (slug) {
    const match = store.cityStatsList.find((c) => normalizeCity(c.city) === slug);
    if (match?.city) return capitalizeFirst(match.city);
  }
  return props.city ? capitalizeFirst(props.city) : "City";
});

const totalRooms = computed(() => {
  const rc = stats.value.roomCounts;
  return (rc.entire || 0) + (rc.private || 0) + (rc.shared || 0) + (rc.hotel || 0);
});

const roomTypeCounts = computed(() => stats.value.roomCounts || {});

const roomTypePerc = computed(() => {
  const total = totalRooms.value || 1; // avoid division by zero
  const rc = stats.value.roomCounts;
  return {
    entire: ((rc.entire || 0) * 100) / total,
    private: ((rc.private || 0) * 100) / total,
    shared: ((rc.shared || 0) * 100) / total,
    hotel: ((rc.hotel || 0) * 100) / total,
  };
});

const licensePerc = computed(() => {
  const total = licenseStats.value.total || 0;
  if (!total) {
    return { licensed: 0, unlicensed: 0, exempt: 0, pending: 0 };
  }
  return {
    licensed: (licenseStats.value.licensed * 100) / total,
    unlicensed: (licenseStats.value.unlicensed * 100) / total,
    exempt: (licenseStats.value.exempt * 100) / total,
    pending: (licenseStats.value.pending * 100) / total,
  };
});

const licenseGradient = computed(() => {
  const total = licenseStats.value.total || 0;
  if (!total) return "#c7d4dc";
  const segments = [
    { color: "#2b6d73", count: licenseStats.value.licensed },
    { color: "#e65353", count: licenseStats.value.unlicensed },
    { color: "#f4c542", count: licenseStats.value.exempt },
    { color: "#5b7bb5", count: licenseStats.value.pending },
  ];
  let current = 0;
  const parts = segments.map((seg) => {
    const pct = (seg.count / total) * 100;
    const start = current;
    current += pct;
    return `${seg.color} ${start}% ${current}%`;
  });
  return `conic-gradient(${parts.join(", ")})`;
});

const shortTermPerc = computed(() => {
  const total = shortTerm.value.total || 0;
  if (!total) return { short: 0, long: 0 };
  return {
    short: (shortTerm.value.shortCount * 100) / total,
    long: (shortTerm.value.longCount * 100) / total,
  };
});

const hostPerc = computed(() => {
  const total = hostStats.value.total || 0;
  if (!total) return { single: 0, multi: 0 };
  return {
    single: (hostStats.value.singleCount * 100) / total,
    multi: (hostStats.value.multiCount * 100) / total,
  };
});

const currentQuarter = computed(() => {
  const q = route.query.quarter;
  if (!q || q === "all") return "all";
  if (["q1", "q2", "q3"].includes(String(q).toLowerCase())) {
    return String(q).toLowerCase();
  }
  return "all";
});

const currentQuarterLabel = computed(() => {
  if (currentQuarter.value === "all") return "";
  return currentQuarter.value.replace("q", "");
});

const periodLabel = computed(() => {
  if (currentQuarter.value === "all") return "12 months";
  const q = currentQuarter.value.replace("q", "");
  return `Quarter ${q}`;
});

const topHoodMax = computed(() =>
  Math.max(...topHoods.value.map((h) => h.avg || 0), 1)
);
const hoodYAxis = computed(() => []);
const hoodMaxScaled = computed(() => Math.max(topHoodMax.value, 1));
const hoodGridColumns = computed(() =>
  topHoods.value.length ? `repeat(${topHoods.value.length}, minmax(60px, 1fr))` : "repeat(1, 1fr)"
);

const tempTicks = [0, 20, 40, 60, 80, 100];
const svgPoints = computed(() => {
  if (!temporalPoints.value.length) return [];
  const maxX = 300;
  const maxY = 120;
  const n = temporalPoints.value.length;
  return temporalPoints.value.map((p, idx) => {
    const x = (maxX / (n - 1 || 1)) * idx;
    const y = maxY - Math.min(Math.max(p.value, 0), 100) * (maxY / 100);
    return { x, y };
  });
});

const polylinePoints = computed(() => svgPoints.value.map((p) => `${p.x},${p.y}`).join(" "));

function normalizeCity(name) {
  return name ? name.toLowerCase().replace(/\s+/g, "") : "";
}

function capitalizeFirst(value) {
  if (!value) return "";
  const str = String(value);
  return str.charAt(0).toUpperCase() + str.slice(1);
}

const cityOptions = computed(() => {
  const map = new Map();
  store.cityStatsList.forEach((c) => {
    const slug = normalizeCity(c.city || "");
    if (!slug || map.has(slug)) return;
    const label = c.city ? c.city.charAt(0).toUpperCase() + c.city.slice(1) : "Unknown";
    map.set(slug, { label, value: slug });
  });
  return Array.from(map.values()).sort((a, b) => a.label.localeCompare(b.label));
});

const showCityOptions = ref(false);
const showQuarterOptions = ref(false);
const quarterOptions = [
  { label: "Quarter 1", value: "q1" },
  { label: "Quarter 2", value: "q2" },
  { label: "Quarter 3", value: "q3" },
  { label: "All year", value: "all" },
];

const toggleCityOptions = () => {
  showCityOptions.value = !showCityOptions.value;
  if (showCityOptions.value) showQuarterOptions.value = false;
};

const toggleQuarterOptions = () => {
  showQuarterOptions.value = !showQuarterOptions.value;
  if (showQuarterOptions.value) showCityOptions.value = false;
};

const goAnomalies = () => {
  router.push(`/city/${props.city}/anomalies`);
};

const goTemporal = () => {
  router.push(`/city/${props.city}/temporal`);
};

function selectCity(value) {
  if (!value) return;
  const query = { ...route.query };
  router.push({ path: `/city/${value}`, query });
  showCityOptions.value = false;
}

function selectQuarter(value) {
  const query = { ...route.query };
  if (value === "all") {
    delete query.quarter;
  } else {
    query.quarter = value;
  }
  router.push({ path: route.path, query });
  showQuarterOptions.value = false;
}

async function load() {
  loading.value = true;
  error.value = "";
  stats.value = {
    activeListings: null,
    avgPrice: null,
    occRate: null,
    anomalies: null,
    roomCounts: { entire: 0, private: 0, shared: 0, hotel: 0 },
  };
  activity.value = {
    avgNights: null,
    avgPrice: null,
    avgIncome: null,
    occBins: [],
  };
  licenseStats.value = {
    licensed: 0,
    unlicensed: 0,
    exempt: 0,
    pending: 0,
    total: 0,
  };
  shortTerm.value = {
    shortCount: 0,
    longCount: 0,
    total: 0,
    bins: [],
  };
  hostStats.value = {
    singleCount: 0,
    multiCount: 0,
    total: 0,
    bins: [],
  };
  topHoods.value = [];
  temporalPoints.value = [];

  try {
    const params = new URLSearchParams();
    params.set("city", props.city);
    const quarter = route.query.quarter;
    if (quarter && quarter !== "all") {
      params.set("quarter", quarter);
    }
    const data = await apiGet(`/listings?${params.toString()}`);

    stats.value.activeListings = data.length;
    const roomCounts = { entire: 0, private: 0, shared: 0, hotel: 0 };
    data.forEach((x) => {
      const type = String(x.room_type || "").toLowerCase();
      if (type.includes("entire")) roomCounts.entire += 1;
      else if (type.includes("private")) roomCounts.private += 1;
      else if (type.includes("shared")) roomCounts.shared += 1;
      else if (type.includes("hotel")) roomCounts.hotel += 1;
    });
    stats.value.roomCounts = roomCounts;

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

    stats.value.anomalies = data.filter((x) => {
      const occ = Number(x.estimated_occupancy_l365d);
      const avail = Number(x.availability_365);
      const hasOccNumber = !Number.isNaN(occ);
      const occAnomaly = hasOccNumber && occ >= 300;
      const checkAvail = !hasOccNumber; // only when occupancy is null/absent
      const availAnomaly = checkAvail && !Number.isNaN(avail) && avail < 65;
      return occAnomaly || availAnomaly;
    }).length;

    // Activity stats: use minimum_nights, price, reviews_per_month to estimate nights & income (placeholder averages)
    const nights = data
      .map((x) => Number(x.minimum_nights))
      .filter((n) => Number.isFinite(n) && n > 0);
    if (nights.length) {
      const avgNights = nights.reduce((a, b) => a + b, 0) / nights.length;
      activity.value.avgNights = avgNights.toFixed(0);
    }
    if (prices.length) {
      const avg = prices.reduce((a, b) => a + b, 0) / prices.length;
      activity.value.avgPrice = avg.toFixed(0);
    }
    const income = prices.map((p, idx) => {
      const rev = Number(data[idx]?.reviews_per_month);
      if (!Number.isFinite(p) || !Number.isFinite(rev)) return null;
      return p * (rev || 0);
    }).filter((n) => Number.isFinite(n));
    if (income.length) {
      const avgIncome = income.reduce((a, b) => a + b, 0) / income.length;
      activity.value.avgIncome = avgIncome.toFixed(0);
    }

    // Occupancy histogram bins
    const bins = [
      { label: "0", min: null, max: 0 },
      { label: "1-30", min: 1, max: 30 },
      { label: "31-60", min: 31, max: 60 },
      { label: "61-90", min: 61, max: 90 },
      { label: "91-120", min: 91, max: 120 },
      { label: "121-150", min: 121, max: 150 },
      { label: "151-180", min: 151, max: 180 },
      { label: "181-210", min: 181, max: 210 },
      { label: "211-255+", min: 211, max: null },
    ].map((b) => ({ ...b, count: 0 }));

    occs.forEach((val) => {
      if (!Number.isFinite(val) || val < 0) return;
      for (const bin of bins) {
        if (bin.min === null && bin.max === 0 && val === 0) {
          bin.count += 1;
          return;
        }
        if (bin.min !== null && bin.max !== null && val >= bin.min && val <= bin.max) {
          bin.count += 1;
          return;
        }
        if (bin.max === null && val >= bin.min) {
          bin.count += 1;
          return;
        }
      }
    });

    const maxCount = Math.max(...bins.map((b) => b.count), 1);
    activity.value.occBins = bins.map((b) => ({
      ...b,
      height: Math.max((b.count / maxCount) * 100, 2),
    }));

    // License status breakdown
    const licenseCounts = { licensed: 0, unlicensed: 0, exempt: 0, pending: 0 };
    const minNightValues = [];
    const hostCounts = [];
    data.forEach((x) => {
      const rawLicense = String(x.license ?? "").trim();
      if (!rawLicense) {
        licenseCounts.unlicensed += 1;
      } else if (/exempt/i.test(rawLicense)) {
        licenseCounts.exempt += 1;
      } else if (/pending|awaiting|application/i.test(rawLicense)) {
        licenseCounts.pending += 1;
      } else {
        licenseCounts.licensed += 1;
      }

      const minNights = Number(x.minimum_nights);
      if (Number.isFinite(minNights) && minNights > 0) minNightValues.push(minNights);

      const hostCount = Number(x.calculated_host_listings_count);
      if (Number.isFinite(hostCount) && hostCount > 0) hostCounts.push(hostCount);
    });

    licenseStats.value = {
      ...licenseCounts,
      total:
        licenseCounts.licensed +
        licenseCounts.unlicensed +
        licenseCounts.exempt +
        licenseCounts.pending,
    };

    const shortCount = minNightValues.filter((n) => n < 30).length;
    const longCount = minNightValues.filter((n) => n >= 30).length;
    const nightBins = [
      { label: "1", min: 1, max: 1 },
      { label: "2", min: 2, max: 2 },
      { label: "3", min: 3, max: 3 },
      { label: "4", min: 4, max: 4 },
      { label: "5", min: 5, max: 5 },
      { label: "6-7", min: 6, max: 7 },
      { label: "8-14", min: 8, max: 14 },
      { label: "15-30", min: 15, max: 30 },
      { label: "31-60", min: 31, max: 60 },
      { label: "61+", min: 61, max: null },
    ].map((b) => ({ ...b, count: 0 }));

    minNightValues.forEach((val) => {
      for (const bin of nightBins) {
        if (bin.max === null && val >= bin.min) {
          bin.count += 1;
          return;
        }
        if (val >= bin.min && val <= bin.max) {
          bin.count += 1;
          return;
        }
      }
    });

    const nightMax = Math.max(...nightBins.map((b) => b.count), 1);
    shortTerm.value = {
      shortCount,
      longCount,
      total: shortCount + longCount,
      bins: nightBins.map((b) => ({
        ...b,
        height: Math.max((b.count / nightMax) * 100, 2),
      })),
    };

    const singleCount = hostCounts.filter((n) => n === 1).length;
    const multiCount = hostCounts.filter((n) => n > 1).length;
    const hostBins = [
      { label: "1", min: 1, max: 1 },
      { label: "2", min: 2, max: 2 },
      { label: "3", min: 3, max: 3 },
      { label: "4", min: 4, max: 4 },
      { label: "5+", min: 5, max: null },
    ].map((b) => ({ ...b, count: 0 }));

    hostCounts.forEach((val) => {
      for (const bin of hostBins) {
        if (bin.max === null && val >= bin.min) {
          bin.count += 1;
          return;
        }
        if (val >= bin.min && val <= bin.max) {
          bin.count += 1;
          return;
        }
      }
    });

    const hostMax = Math.max(...hostBins.map((b) => b.count), 1);
    hostStats.value = {
      singleCount,
      multiCount,
      total: singleCount + multiCount,
      bins: hostBins.map((b) => ({
        ...b,
        height: Math.max((b.count / hostMax) * 100, 2),
      })),
    };

    // Top 5 neighbourhoods by avg price/night
    const hoodMap = new Map();
    data.forEach((x) => {
      const hood = x.neighbourhood_cleansed || x.neighbourhood;
      if (!hood) return;
      const price = Number(String(x.price ?? "").replace(/[^\d.]/g, ""));
      if (!Number.isFinite(price) || price <= 0) return;
      const key = hood.toString();
      if (!hoodMap.has(key)) hoodMap.set(key, { sum: 0, count: 0 });
      const h = hoodMap.get(key);
      h.sum += price;
      h.count += 1;
    });
    const hoodsArr = Array.from(hoodMap.entries())
      .map(([name, v]) => ({ name, avg: v.count ? v.sum / v.count : 0 }))
      .filter((h) => h.avg > 0)
      .sort((a, b) => b.avg - a.avg)
      .slice(0, 5);
    topHoods.value = hoodsArr;

    // Temporal occupancy per quarter
    const quarters = ["q1", "q2", "q3"];
    const tempData = [];
    for (const q of quarters) {
      const qp = new URLSearchParams();
      qp.set("city", props.city);
      qp.set("quarter", q);
      const qData = await apiGet(`/listings?${qp.toString()}`);
      const qOccs = qData
        .map((x) => Number(x.estimated_occupancy_l365d))
        .filter((n) => Number.isFinite(n) && n >= 0);
      const avgQ = qOccs.length
        ? qOccs.reduce((a, b) => a + b, 0) / qOccs.length
        : 0;
      const labelMap = { q1: "Jan-Mar", q2: "Apr-Jun", q3: "Jul-Sep" };
      tempData.push({ quarter: q, label: labelMap[q] || q.toUpperCase(), value: Number(avgQ.toFixed(1)) });
    }
    temporalPoints.value = tempData;
  } catch (e) {
    error.value = String(e);
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  load();
  store.loadCityStats().catch((e) => {
    console.error("Erro ao carregar city stats", e);
  });
});
watch(
  () => props.city,
  () => {
    showCityOptions.value = false;
    load();
  }
);

watch(
  () => route.query.quarter,
  () => load()
);

watch(
  () => route.query.quarter,
  () => {
    showQuarterOptions.value = false;
  }
);
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: #f6fbfb;
  overflow-x: hidden;
}

.container {
  max-width: 100%;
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

.metric-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.metric-label {
  font-size: 18px;
  font-weight: 800;
  opacity: 0.95;
}

.metric-body {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 8px;
  justify-content: center;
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

.view-btn {
  border: none;
  background: #2c8a8d;
  color: #fff;
  border-radius: 16px;
  padding: 6px 12px;
  font-weight: 800;
  cursor: pointer;
  box-shadow: 0 8px 18px rgba(31, 120, 130, 0.25);
  font-size: 12px;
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
  color: #1b2d4b;
}

.chip.wide {
  padding: 8px 14px;
}

.chip.selectable {
  cursor: pointer;
  border: 1px solid rgba(27, 45, 75, 0.2);
}

.slider-placeholder {
  height: 10px;
  background: linear-gradient(90deg, #3a758c 30%, #1b2d4b 30%);
  border-radius: 8px;
  margin-top: 8px;
}

.quarter-picker {
  position: relative;
  display: inline-block;
}

.quarter-menu {
  position: absolute;
  top: 44px;
  left: 0;
  background: rgba(195, 225, 233, 0.45);
  backdrop-filter: blur(20px);
  border-radius: 12px;
  box-shadow: 0 18px 36px rgba(16, 40, 73, 0.25), inset 0 0 20px 10px rgba(255, 255, 255, 0.31);
  width: auto;
  z-index: 5;
  padding: 6px;
  max-height: 240px;
  overflow-y: auto;
}

.quarter-option {
  display: block;
  width: 160px;
  text-align: left;
  background: rgba(99, 164, 175, 0.6);
  box-shadow: inset 0 0 12px 4px rgba(255, 255, 255, 0.25), 0 0 4px 1px rgba(16, 40, 73, 0.18);;
  backdrop-filter: blur(10px);
  border: none;
  border-radius: 10px;
  padding: 8px 10px;
  margin: 4px 0;
  color: #1b2d4b;
  font-weight: 700;
  cursor: pointer;
  transition: transform 100ms ease, box-shadow 100ms ease;
}

.quarter-option:hover {
  transform: translateY(-1px);
  box-shadow: 0 8px 16px rgba(16, 40, 73, 0.12);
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

.stats-panel {
  max-height: 100%;
}

.stats-scroll {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-height: 60vh;
  overflow-y: auto;
  padding-right: 8px;
  border-radius: 14px;
}

.stat-card {
  background: #d7e6ec;
  border-radius: 14px;
  padding: 14px;
  min-height: 300px;
  color: #1b2d4b;
  font-weight: 800;
  box-shadow: 0 8px 18px rgba(16, 40, 73, 0.12);
  overflow: hidden;
  flex-shrink: 0;
}

.activity-card {
  min-height: 380px;
}

.stat-title {
  font-size: 18px;
  margin-bottom: 8px;
}

.top-hoods {
  background: #f5f8fa;
  border-radius: 14px;
  padding: 12px;
}

.simple-bars {
  position: relative;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(60px, 1fr));
  align-items: end;
  gap: 8px;
  height: 200px;
  padding: 25px 0 0;
}

.base-line {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 3px;
  background: rgba(0, 0, 0, 0.15);
}

.simple-bar {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  height: 100%;
}

.simple-bar-fill {
  width: 100%;
  background: #73b9c5;
  border-radius: 10px 10px 4px 4px;
  position: relative;
  min-height: 24px;
}

.hood-value {
  position: absolute;
  top: -20px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 12px;
  color: #1b2d4b;
  font-weight: 800;
}

.hood-labels {
  display: grid;
  gap: 8px;
  margin-top: 6px;
}

.hood-label {
  font-size: 12px;
  text-align: center;
  color: #1b2d4b;
  font-weight: 700;
  line-height: 1.2;
}

.hood-x {
  margin-top: 8px;
  text-align: center;
  font-size: 12px;
  font-weight: 800;
  color: #1b2d4b;
}

.temporal-chart {
  position: relative;
  background: #f5f8fa;
  border-radius: 14px;
  padding: 10px;
  height: 200px;
  display: grid;
  grid-template-columns: 32px 1fr;
  column-gap: 8px;
}

.temp-left {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: center;
  position: relative;
}

.temp-plot {
  position: relative;
}

.temp-svg {
  position: absolute;
  inset: 12px 8px 36px 0;
  width: calc(100% - 8px);
  height: calc(100% - 48px);
}

.temp-base-line {
  position: absolute;
  left: 0;
  right: 8px;
  bottom: 34px;
  height: 2px;
  background: rgba(0, 0, 0, 0.12);
}

.temp-grid-lines {
  position: absolute;
  left: 0;
  right: 8px;
  bottom: 34px;
  top: 12px;
  display: flex;
  flex-direction: column-reverse;
  justify-content: space-between;
}

.temp-grid-line {
  height: 2px;
  background: rgba(0, 0, 0, 0.1);
}

.temp-labels {
  position: absolute;
  bottom: 6px;
  left: 0;
  right: 8px;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  text-align: center;
  font-weight: 800;
  color: #1b2d4b;
}

.temp-label {
  font-size: 12px;
}

.temp-y-label {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-60%, -90%) rotate(-90deg);
  font-size: 12px;
  font-weight: 800;
  color: #1b2d4b;
  white-space: nowrap;
}

.temp-y-ticks {
  position: absolute;
  top: 12px;
  bottom: 34px;
  left: 0;
  right: 0;
  display: flex;
  flex-direction: column-reverse;
  justify-content: space-between;
  align-items: flex-end;
}

.temp-y-tick {
  font-size: 11px;
  color: #1b2d4b;
  font-weight: 700;
}

.room-grid {
  display: grid;
  grid-template-columns: 1.2fr 1fr;
  gap: 12px;
  align-items: start;
}

.room-bars {
  background: #f5f8fa;
  border-radius: 12px;
  padding: 10px;
}

.bar-item {
  margin-bottom: 8px;
}

.bar-item span {
  display: block;
  font-size: 13px;
  margin-bottom: 4px;
  font-weight: 700;
}

.bar-track {
  height: 12px;
  background: #d0dbe3;
  border-radius: 10px;
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  border-radius: 10px;
}

.bar-legend {
  margin-top: 6px;
  text-align: center;
  font-size: 12px;
  font-weight: 700;
  color: #1b2d4b;
}

.bar-fill.entire { background: #e65353; }
.bar-fill.private { background: #7fb455; }
.bar-fill.shared { background: #f4c542; }
.bar-fill.hotel { background: #5b7bb5; }

.room-stats {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-weight: 700;
}

.room-highlight {
  font-size: 22px;
}

.room-sub {
  display: block;
  font-size: 12px;
  font-weight: 600;
}

.room-line {
  font-size: 14px;
  line-height: 1.2;
}

.activity-grid {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 10px;
  align-items: start;
}

.activity-text {
  font-size: 14px;
  font-weight: 700;
  color: #1b2d4b;
}

.activity-metrics {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-weight: 800;
  color: #1b2d4b;
}

.activity-metrics .metric-line span {
  display: block;
  font-weight: 600;
  font-size: 12px;
}

.activity-metrics .metric-line.highlight {
  font-size: 20px;
}

.license-grid {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 16px;
  align-items: start;
}

.license-left {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.license-donut {
  width: 150px;
  height: 150px;
  border-radius: 50%;
  background: #c7d4dc;
  display: flex;
  align-items: center;
  justify-content: center;
}

.license-hole {
  width: 92px;
  height: 92px;
  border-radius: 50%;
  background: #f5f8fa;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 4px;
}

.license-total {
  font-size: 22px;
  font-weight: 800;
  color: #1b2d4b;
}

.license-legend {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px 10px;
  font-size: 12px;
  font-weight: 700;
  color: #1b2d4b;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 6px;
}

.legend-swatch {
  width: 12px;
  height: 12px;
  min-width: 12px;
  min-height: 12px;
  border-radius: 50%;
  display: inline-block;
  flex-shrink: 0;
}

.legend-swatch.licensed { background: #2b6d73; }
.legend-swatch.unlicensed { background: #e65353; }
.legend-swatch.exempt { background: #f4c542; }
.legend-swatch.pending { background: #5b7bb5; }

.license-stats {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding-left: 6px;
}

.license-highlight {
  font-size: 16px;
  font-weight: 800;
  line-height: 1.2;
}

.license-line {
  font-size: 16px;
  font-weight: 800;
  line-height: 1.2;
}

.license-sub {
  display: block;
  font-size: 12px;
  font-weight: 600;
}

.min-nights-hist .hist-fill {
  background: #7fb455;
}

.min-nights-hist .hist-bars,
.host-hist .hist-bars {
  padding-bottom: 2px;
}

.host-hist .hist-fill {
  background: #c8924d;
}

.short-card .activity-metrics,
.host-card .activity-metrics {
  align-self: start;
  justify-self: start;
  margin-top: -6px;
}

.histogram {
  margin-top: 12px;
  background: #f5f8fa;
  border-radius: 14px;
  padding: 12px 8px 8px;
  display: grid;
  grid-template-columns: 44px 1fr;
  grid-template-rows: minmax(180px, 1fr) auto;
  gap: 4px;
  align-items: stretch;
  min-height: 240px;
  height: 240px;
}

.hist-bar {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  height: 100%;
  min-width: 18px;
}

.hist-bars {
  display: flex;
  gap: 8px;
  align-items: flex-end;
  height: 100%;
  overflow-x: auto;
  padding: 0 10px 12px;
  border-left: 2px solid rgba(27, 45, 75, 0.55);
  border-bottom: 2px solid rgba(27, 45, 75, 0.55);
}

.hist-fill {
  width: 70%;
  background: #5a93cc;
  border-radius: 6px 6px 2px 2px;
  transition: opacity 120ms ease;
}

.hist-fill:hover {
  opacity: 0.8;
}

.hist-label {
  margin-top: 4px;
  font-size: 10px;
  text-align: center;
  color: #1b2d4b;
}

.hist-y {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  height: 100%;
  font-size: 11px;
  color: #1b2d4b;
  font-weight: 700;
  writing-mode: vertical-rl;
  transform: rotate(180deg);
}

.hist-x {
  grid-column: 1 / -1;
  margin-top: 2px;
  text-align: center;
  font-size: 11px;
  color: #1b2d4b;
  font-weight: 700;
}

.panel-header {
  font-weight: 800;
  font-size: 18px;
  color: #1b2d4b;
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.panel-header.with-btn {
  gap: 8px;
}

.panel-view {
  font-size: 12px;
  padding: 6px 12px;
  border-radius: 12px;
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
  .license-grid {
    grid-template-columns: 1fr;
  }
  .stats-panel {
    max-height: none;
  }
  .stats-scroll {
    max-height: none;
    overflow-y: visible;
    padding-right: 0;
  }
}
</style>
