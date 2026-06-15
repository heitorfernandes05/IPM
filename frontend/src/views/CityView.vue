<template>
  <div class="page">
    <AppHeader />

    <main class="container">
      <div class="title-row">
        <h1 class="city-title">{{ cityTitle }}</h1>
        <button class="compare-btn" @click="goCompare">Compare cities</button>
      </div>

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
            <button class="view-btn-alt" @click="goAnomalies">View</button>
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
          <div class="filter-row">
            <div class="filter-group compact">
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
            <div class="filter-group compact">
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
          </div>
          <div class="filter-group">
            <div class="filter-title">Type of Property</div>
            <div class="room-type-grid">
              <label><input type="checkbox" v-model="draftFilters.roomTypes.entire" /> Entire Home</label>
              <label><input type="checkbox" v-model="draftFilters.roomTypes.shared" /> Shared Room</label>
              <label><input type="checkbox" v-model="draftFilters.roomTypes.private" /> Private Room</label>
              <label><input type="checkbox" v-model="draftFilters.roomTypes.hotel" /> Hotel Room</label>
            </div>
          </div>
          <div class="filter-group">
            <div class="filter-title">Price Range</div>
            <div class="chip">{{ formattedPriceRange }}</div>
            <div class="range-dual">
              <div class="range-track" :style="priceTrackStyle"></div>
              <input
                type="range"
                :min="priceLimits.min"
                :max="priceLimits.max"
                v-model.number="draftFilters.minPrice"
                @input="syncMinPrice"
              />
              <input
                type="range"
                :min="priceLimits.min"
                :max="priceLimits.max"
                v-model.number="draftFilters.maxPrice"
                @input="syncMaxPrice"
              />
            </div>
          </div>

          <div class="filter-group neighbourhood-filter">
            <div class="filter-title-row">
              <div class="filter-title">Neighbourhoods</div>
              <button
                class="chip selectable toggle-chip"
                type="button"
                @click="neighbourhoodOpen = !neighbourhoodOpen"
              >
                {{ neighbourhoodOpen ? "Hide" : "Show" }}
              </button>
            </div>
            <div class="neighbourhood-box" :class="{ collapsed: !neighbourhoodOpen }">
              <div v-if="neighbourhoodOptions.length" class="neighbourhood-list">
                <label
                  v-for="opt in neighbourhoodOptions"
                  :key="opt.value"
                  class="neighbourhood-item"
                >
                  <input
                    type="checkbox"
                    :value="opt.value"
                    v-model="draftFilters.neighbourhoods"
                  />
                  {{ opt.label }}
                </label>
              </div>
              <div v-else class="neighbourhood-empty">No neighbourhood data</div>
            </div>
            <div class="filter-hint">Select one or more neighbourhoods, or leave empty for all.</div>
            <button
              v-if="draftFilters.neighbourhoods.length"
              class="chip selectable"
              type="button"
              @click="draftFilters.neighbourhoods = []"
            >
              Clear neighbourhoods
            </button>
          </div>
          <button class="apply-btn" :disabled="!hasPendingFilters" @click="applyFilters">
            Apply Filters
          </button>
        </aside>

        <div class="panels">
          <div class="panel stats-panel">
            <div class="panel-header">Statistics</div>
            <div class="stats-scroll">
              <div class="stat-card">
                <div class="stat-title">
                  <span>Room type</span>
                  <button class="view-btn panel-view" @click="exportPdf('room-type')">Export (PDF)</button>
                </div>
                <div class="room-grid">
                  <div class="room-bars">
                    <VChart
                      ref="roomChartRef"
                      class="chart room-chart"
                      :option="roomTypeOption"
                      autoresize
                    />
                  </div>
                  <div class="room-stats">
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
                <div class="stat-title">
                  <span>Activity</span>
                  <button class="view-btn panel-view" @click="exportPdf('activity')">Export (PDF)</button>
                </div>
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
                <div v-if="activity.occBins.length" class="histogram">
                  <VChart ref="occHistRef" class="chart" :option="occHistOption" autoresize />
                </div>
                <div v-else class="placeholder">No occupancy data</div>
              </div>
              <div class="stat-card license-card">
                <div class="stat-title">
                  <span>Licenses</span>
                  <button class="view-btn panel-view" @click="exportPdf('licenses')">Export (PDF)</button>
                </div>
                <div class="license-grid">
                  <div class="license-left">
                    <div class="license-chart">
                      <VChart ref="licenseChartRef" class="chart" :option="licenseOption" autoresize />
                    </div>
                    <div class="license-legend">
                      <div class="legend-item"><span class="legend-swatch licensed"></span>licensed</div>
                      <div class="legend-item"><span class="legend-swatch unlicensed"></span>unlicensed</div>
                      <div class="legend-item"><span class="legend-swatch exempt"></span>exempt</div>
                      <div class="legend-item"><span class="legend-swatch pending"></span>pending</div>
                    </div>
                  </div>
                  <div class="license-stats">
                    <div class="license-line">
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
                <div class="stat-title">
                  <span>Short-Term Rentals</span>
                  <button class="view-btn panel-view" @click="exportPdf('short-term')">Export (PDF)</button>
                </div>
                <div class="activity-grid">
                  <div class="activity-text">
                    By looking at the minimum nights setting for the listings, we can see if the market has
                    shifted to longer-term stays. Was it to avoid regulations, or in response to changes
                    in travel demands?
                  </div>
                  <div class="activity-metrics">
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
                  <VChart ref="minNightsChartRef" class="chart" :option="minNightsOption" autoresize />
                </div>
                <div v-else class="placeholder">No minimum nights data</div>
              </div>
              <div class="stat-card host-card">
                <div class="stat-title">
                  <span>Listing per Host</span>
                  <button class="view-btn panel-view" @click="exportPdf('listing-per-host')">Export (PDF)</button>
                </div>
                <div class="activity-grid">
                  <div class="activity-text">
                    Some Airbnb hosts have multiple listings. A host may list separate rooms in the same
                    apartment, or multiple apartments or homes available in their entirety.
                  </div>
                  <div class="activity-metrics">
                    <div class="metric-line">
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
                  <VChart ref="hostHistChartRef" class="chart" :option="hostHistOption" autoresize />
                </div>
                <div v-else class="placeholder">No host listings data</div>
              </div>
            </div>
          </div>

          <div class="panel temporal-panel">
            <div class="panel-header with-btn">
              <span>Temporal Analysis</span>
              <div>
                <button class="view-btn panel-view" @click="goTemporal">View</button>
                <button class="view-btn panel-view" @click="exportPdf('temporal')">Export (PDF)</button>
              </div>
            </div>
            <VChart
              v-if="temporalPoints.length"
              ref="temporalChartRef"
              class="chart temporal-chart"
              :option="temporalOption"
              autoresize
            />
            <div v-else class="placeholder">falta adicionar gráfico temporal</div>
          </div>

          <div class="panel top-hoods-panel">
            <div class="panel-header with-btn">
              <span>Top 5 neighbourhoods</span>
              <div>
                <button class="view-btn panel-view" @click="goTopNeighbourhoods">View</button>
                <button class="view-btn panel-view" @click="exportPdf('top-hoods')">Export (PDF)</button>
              </div>
            </div>
            <div v-if="topHoods.length" class="top-hoods">
              <VChart ref="topHoodsChartRef" class="chart" :option="topHoodsOption" autoresize />
            </div>
            <div v-else class="placeholder">falta adicionar gráfico</div>
          </div>

          <div class="panel map-panel">
            <div class="panel-header">
            Map 
            <button class="view-btn" @click="openMapModal">View Fullscreen</button>
            </div>
            <div class="map-shell" :class="{ 'is-modal-open': mapModalOpen }">
              <div ref="mapEl" class="map-container"></div>
              <div v-if="!mapPoints.length" class="map-overlay">No location data</div>
            </div>
          </div>
        </div>
      </section>

      <div v-if="mapModalOpen" class="map-modal" @click.self="closeMapModal">
        <div class="map-modal-card">
          <div class="map-modal-header">
            <div class="map-modal-title">Map</div>
            <button class="map-close" type="button" @click="closeMapModal">Close</button>
          </div>
          <div ref="modalMapEl" class="map-modal-body"></div>
        </div>
      </div>

      <p v-if="loading" class="info">Loading…</p>
      <p v-if="error" class="err">{{ error }}</p>
    </main>
  </div>
</template>

<script setup>
import { onMounted, ref, watch, computed, nextTick } from "vue";
import { use } from "echarts/core";
import { BarChart, LineChart, PieChart } from "echarts/charts";
import { GridComponent, TooltipComponent, TitleComponent } from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";
import VChart from "vue-echarts";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";
import AppHeader from "../components/AppHeader.vue";
import { apiGet } from "../services/api";
import houseIcon from "../assets/house.svg";
import competitiveIcon from "../assets/competitive.svg";
import homeIcon from "../assets/home.svg";
import markIcon from "../assets/mark.svg";
import { useRoute, useRouter } from "vue-router";
import { useCitiesStore } from "../store/store";
import { formatCityName } from "../utils/city";

use([CanvasRenderer, BarChart, LineChart, PieChart, GridComponent, TooltipComponent, TitleComponent]);

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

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
const mapEl = ref(null);
const modalMapEl = ref(null);
const mapPoints = ref([]);
const mapInstance = ref(null);
const mapLayer = ref(null);
const modalMapInstance = ref(null);
const modalMapLayer = ref(null);
const mapModalOpen = ref(false);
const roomChartRef = ref(null);
const occHistRef = ref(null);
const licenseChartRef = ref(null);
const minNightsChartRef = ref(null);
const hostHistChartRef = ref(null);
const temporalChartRef = ref(null);
const topHoodsChartRef = ref(null);
const rawListings = ref([]);
const priceLimits = ref({ min: 0, max: 0 });
const neighbourhoodOpen = ref(false);
const draftFilters = ref({
  roomTypes: { entire: true, private: true, shared: true, hotel: true },
  minPrice: 0,
  maxPrice: 0,
  neighbourhoods: [],
});
const appliedFilters = ref({
  roomTypes: { entire: true, private: true, shared: true, hotel: true },
  minPrice: 0,
  maxPrice: 0,
  neighbourhoods: [],
});
const lastCity = ref("");

const cityTitle = computed(() => {
  const slug = normalizeCity(props.city || "");
  if (slug) {
    const match = store.cityStatsList.find((c) => normalizeCity(c.city) === slug);
    if (match?.city) return formatCityName(match.city);
  }
  return formatCityName(props.city);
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

const hasPendingFilters = computed(() => {
  const d = draftFilters.value;
  const a = appliedFilters.value;
  const typesChanged =
    d.roomTypes.entire !== a.roomTypes.entire ||
    d.roomTypes.private !== a.roomTypes.private ||
    d.roomTypes.shared !== a.roomTypes.shared ||
    d.roomTypes.hotel !== a.roomTypes.hotel;

  const priceChanged = d.minPrice !== a.minPrice || d.maxPrice !== a.maxPrice;

  const hoodSetD = new Set((d.neighbourhoods || []).map(normalizeNeighbourhood));
  const hoodSetA = new Set((a.neighbourhoods || []).map(normalizeNeighbourhood));
  const hoodsChanged =
    hoodSetD.size !== hoodSetA.size ||
    Array.from(hoodSetD).some((h) => !hoodSetA.has(h));

  return typesChanged || priceChanged || hoodsChanged;
});

const formattedPriceRange = computed(() => {
  const min = Math.round(draftFilters.value.minPrice);
  const max = Math.round(draftFilters.value.maxPrice);
  return `${min}€ - ${max}€`;
});

const priceTrackStyle = computed(() => {
  const min = priceLimits.value.min;
  const max = priceLimits.value.max;
  const span = max - min || 1;
  const start = ((draftFilters.value.minPrice - min) / span) * 100;
  const end = ((draftFilters.value.maxPrice - min) / span) * 100;
  return {
    background: `linear-gradient(90deg, #d0dbe3 ${start}%, #2c8a8d ${start}%, #2c8a8d ${end}%, #d0dbe3 ${end}%)`,
  };
});

const axisLabelStyle = {
  color: "#1b2d4b",
  fontWeight: 700,
  fontSize: 11,
};

function buildHistOption(bins, color, xLabel) {
  const labels = (bins || []).map((b) => b.label);
  const values = (bins || []).map((b) => b.count || 0);
  return {
    grid: { left: 48, right: 16, top: 16, bottom: 36 },
    tooltip: {
      trigger: "axis",
      axisPointer: { type: "shadow" },
      formatter: (params) => {
        const p = Array.isArray(params) ? params[0] : params;
        return `${p.axisValue}: ${p.value} listings`;
      },
    },
    xAxis: {
      type: "category",
      data: labels,
      axisLabel: { ...axisLabelStyle },
      axisTick: { alignWithLabel: true },
      name: xLabel,
      nameLocation: "middle",
      nameGap: 28,
      nameTextStyle: { ...axisLabelStyle },
    },
    yAxis: {
      type: "value",
      name: "Listings",
      nameLocation: "middle",
      nameGap: 34,
      nameTextStyle: { ...axisLabelStyle },
      axisLabel: { ...axisLabelStyle },
      minInterval: 1,
      splitLine: { lineStyle: { color: "rgba(0, 0, 0, 0.08)" } },
    },
    series: [
      {
        type: "bar",
        data: values,
        barMaxWidth: 28,
        itemStyle: {
          color,
          borderRadius: [6, 6, 2, 2],
        },
      },
    ],
  };
}

const occHistOption = computed(() =>
  buildHistOption(
    activity.value.occBins,
    "#5a93cc",
    `Occupancy rate (${periodLabel.value})`
  )
);

const minNightsOption = computed(() =>
  buildHistOption(shortTerm.value.bins, "#7fb455", "Minimum nights")
);

const hostHistOption = computed(() =>
  buildHistOption(hostStats.value.bins, "#c8924d", "Listings per host")
);

const roomTypeOption = computed(() => {
  const data = [
    {
      name: "Entire home/apt",
      value: Number(roomTypePerc.value.entire || 0),
      count: roomTypeCounts.value.entire || 0,
      itemStyle: { color: "#e65353"},
    },
    {
      name: "Private room",
      value: Number(roomTypePerc.value.private || 0),
      count: roomTypeCounts.value.private || 0,
      itemStyle: { color: "#7fb455" },
    },
    {
      name: "Shared room",
      value: Number(roomTypePerc.value.shared || 0),
      count: roomTypeCounts.value.shared || 0,
      itemStyle: { color: "#f4c542" },
    },
    {
      name: "Hotel room",
      value: Number(roomTypePerc.value.hotel || 0),
      count: roomTypeCounts.value.hotel || 0,
      itemStyle: { color: "#5b7bb5" },
    },
  ];
  return {
    grid: { left: 80, right: 16, top: 8, bottom: 12 },
    tooltip: {
      trigger: "axis",
      axisPointer: { type: "shadow" },
      formatter: (params) => {
        const p = Array.isArray(params) ? params[0] : params;
        const count = p.data?.count ?? 0;
        return `${p.name}: ${Number(p.value).toFixed(1)}%<br/>${count} listings`;
      },
    },
    xAxis: {
      type: "value",
      min: 0,
      max: 100,
      axisLabel: { show: false },
      axisTick: { show: false },
      axisLine: { show: false },
      splitLine: { show: false },
    },
    yAxis: {
      type: "category",
      data: data.map((d) => d.name),
      axisLabel: {
        ...axisLabelStyle,
        margin: 5,
        align: "right",
        overflow: "truncate",
        width: 100,
      },
      axisTick: { show: false },
      axisLine: { show: false },
    },
    series: [
      {
        type: "bar",
        data,
        barWidth: 18,
        barHeight: 8,
        showBackground: true,
        backgroundStyle: {
          color: "rgba(27, 45, 75, 0.12)",
          borderRadius: [6, 6, 6, 6],
        },
        itemStyle: { borderRadius: [6, 6, 6, 6] },
        label: {
          show: true,
          position: "insideLeft",
          distance: 6,
          formatter: (p) => `${Number(p.value).toFixed(1)}%`,
          color: "#1b2d4b",
          fontWeight: 700,
          fontSize: 11,
        },
      },
    ],
  };
});

const licenseOption = computed(() => {
  const total = licenseStats.value.total || 0;
  const data = [
    { name: "licensed", value: licenseStats.value.licensed, itemStyle: { color: "#2b6d73" } },
    { name: "unlicensed", value: licenseStats.value.unlicensed, itemStyle: { color: "#e65353" } },
    { name: "exempt", value: licenseStats.value.exempt, itemStyle: { color: "#f4c542" } },
    { name: "pending", value: licenseStats.value.pending, itemStyle: { color: "#5b7bb5" } },
  ];
  return {
    tooltip: {
      trigger: "item",
      formatter: "{b}: {c} ({d}%)",
    },
    title: {
      text: `{total|${total ? String(total) : "—"}}\n{label|listings}`,
      left: "47%",
      top: "47%",
      textAlign: "center",
      textVerticalAlign: "middle",
      textStyle: {
        rich: {
          total: { color: "#1b2d4b", fontWeight: 800, fontSize: 22, lineHeight: 26 },
          label: { color: "#1b2d4b", fontWeight: 700, fontSize: 12, lineHeight: 16 },
        },
      },
    },
    series: [
      {
        type: "pie",
        radius: ["60%", "82%"],
        center: ["50%", "50%"],
        avoidLabelOverlap: true,
        label: { show: false },
        labelLine: { show: false },
        data,
      },
    ],
  };
});

const temporalOption = computed(() => {
  const labels = temporalPoints.value.map((p) => p.label);
  const values = temporalPoints.value.map((p) => p.value);
  return {
    grid: { left: 52, right: 16, top: 16, bottom: 32 },
    tooltip: {
      trigger: "axis",
      formatter: (params) => {
        const p = Array.isArray(params) ? params[0] : params;
        return `${p.axisValue}<br/>${p.value}%`;
      },
    },
    xAxis: {
      type: "category",
      data: labels,
      axisLabel: { ...axisLabelStyle },
      axisTick: { alignWithLabel: true },
    },
    yAxis: {
      type: "value",
      min: 0,
      max: 100,
      interval: 20,
      name: "Occupancy rate (%)",
      nameLocation: "middle",
      nameGap: 40,
      nameTextStyle: { ...axisLabelStyle },
      axisLabel: { ...axisLabelStyle },
      splitLine: { lineStyle: { color: "rgba(0, 0, 0, 0.08)" } },
    },
    series: [
      {
        type: "line",
        data: values,
        smooth: true,
        symbol: "circle",
        symbolSize: 8,
        lineStyle: { color: "#5aa9b0", width: 3 },
        itemStyle: { color: "#2b6d73" },
      },
    ],
  };
});

const topHoodsOption = computed(() => {
  const labels = topHoods.value.map((h) => h.name);
  const values = topHoods.value.map((h) => Number((h.avg || 0).toFixed(0)));
  return {
    grid: { left: 50, right: 16, top: 12, bottom: 48 },
    tooltip: {
      trigger: "axis",
      axisPointer: { type: "shadow" },
      formatter: (params) => {
        const p = Array.isArray(params) ? params[0] : params;
        return `${p.axisValue}: €${p.value}`;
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
    },
    yAxis: {
      type: "value",
      name: "Price per night (€)",
      nameLocation: "middle",
      nameGap: 40,
      nameTextStyle: { ...axisLabelStyle },
      axisLabel: { ...axisLabelStyle },
      splitLine: { lineStyle: { color: "rgba(0, 0, 0, 0.08)" } },
    },
    series: [
      {
        type: "bar",
        data: values,
        barMaxWidth: 36,
        itemStyle: {
          color: "#73b9c5",
          borderRadius: [8, 8, 2, 2],
        },
      },
    ],
  };
});

function normalizeCity(name) {
  return name ? name.toLowerCase().replace(/\s+/g, "") : "";
}

function parsePrice(value) {
  const cleaned = String(value ?? "").replace(/[^\d.]/g, "");
  if (!cleaned.trim()) return null;
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : null;
}

function parseNumber(value) {
  if (value === null || value === undefined || value === "") return null;
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
}

function occupancyPercent(value) {
  const num = parseNumber(value);
  if (num === null) return null;
  const pct = (num / 365) * 100;
  return Math.min(Math.max(pct, 0), 100);
}

function normalizeRoomType(value) {
  const v = String(value || "").toLowerCase();
  if (v.includes("entire")) return "entire";
  if (v.includes("private")) return "private";
  if (v.includes("shared")) return "shared";
  if (v.includes("hotel")) return "hotel";
  return "other";
}

function normalizeNeighbourhood(value) {
  return value ? value.toString().toLowerCase() : "";
}

function cloneFilters(source) {
  return {
    roomTypes: { ...source.roomTypes },
    minPrice: source.minPrice,
    maxPrice: source.maxPrice,
    neighbourhoods: [...(source.neighbourhoods || [])],
  };
}

function clampFilters(filters, limits) {
  const min = Number.isFinite(filters.minPrice) ? filters.minPrice : limits.min;
  const max = Number.isFinite(filters.maxPrice) ? filters.maxPrice : limits.max;
  const clampedMin = Math.min(Math.max(min, limits.min), limits.max);
  const clampedMax = Math.min(Math.max(max, limits.min), limits.max);
  const allowedHoods = new Set((neighbourhoodOptions.value || []).map((o) => normalizeNeighbourhood(o.value)));
  const safeHoods = (filters.neighbourhoods || []).map(normalizeNeighbourhood).filter((h) => allowedHoods.has(h));
  return {
    roomTypes: { ...filters.roomTypes },
    minPrice: Math.min(clampedMin, clampedMax),
    maxPrice: Math.max(clampedMin, clampedMax),
    neighbourhoods: safeHoods,
  };
}

function applyFiltersToRows(rows, filters) {
  const min = filters.minPrice;
  const max = filters.maxPrice;
  const hoodSet = new Set((filters.neighbourhoods || []).map(normalizeNeighbourhood));
  const hasHoodFilter = hoodSet.size > 0;
  const hasPriceWindow =
    Number.isFinite(min) &&
    Number.isFinite(max) &&
    (min > priceLimits.value.min || max < priceLimits.value.max);
  return (rows || []).filter((x) => {
    const typeKey = normalizeRoomType(x.room_type);
    if (!filters.roomTypes[typeKey]) return false;
    const price = parsePrice(x.price);
    if (Number.isFinite(price)) {
      if (price < min || price > max) return false;
    } else if (hasPriceWindow) {
      // If user narrowed the price window, drop listings without price.
      return false;
    }
    if (hasHoodFilter) {
      const hood = normalizeNeighbourhood(x.neighbourhood_cleansed || x.neighbourhood);
      if (!hood || !hoodSet.has(hood)) return false;
    }
    return true;
  });
}

function syncMinPrice() {
  if (draftFilters.value.minPrice > draftFilters.value.maxPrice) {
    draftFilters.value.maxPrice = draftFilters.value.minPrice;
  }
}

function syncMaxPrice() {
  if (draftFilters.value.maxPrice < draftFilters.value.minPrice) {
    draftFilters.value.minPrice = draftFilters.value.maxPrice;
  }
}

function applyFilters() {
  appliedFilters.value = cloneFilters(draftFilters.value);
  load();
}

function recomputeFromListings() {
  const filtered = applyFiltersToRows(rawListings.value, appliedFilters.value);
  mapPoints.value = buildMapPoints(filtered);

  stats.value.activeListings = filtered.length;
  const roomCounts = { entire: 0, private: 0, shared: 0, hotel: 0 };
  filtered.forEach((x) => {
    const type = String(x.room_type || "").toLowerCase();
    if (type.includes("entire")) roomCounts.entire += 1;
    else if (type.includes("private")) roomCounts.private += 1;
    else if (type.includes("shared")) roomCounts.shared += 1;
    else if (type.includes("hotel")) roomCounts.hotel += 1;
  });
  stats.value.roomCounts = roomCounts;

  const prices = filtered
    .map((x) => parsePrice(x.price))
    .filter((n) => Number.isFinite(n) && n > 0);
  if (prices.length) {
    const avg = prices.reduce((a, b) => a + b, 0) / prices.length;
    stats.value.avgPrice = avg.toFixed(0);
  } else {
    stats.value.avgPrice = null;
  }

  const occs = filtered
    .map((x) => occupancyPercent(x.estimated_occupancy_l365d))
    .filter((n) => Number.isFinite(n) && n >= 0);
  if (occs.length) {
    const avgOcc = occs.reduce((a, b) => a + b, 0) / occs.length;
    stats.value.occRate = avgOcc.toFixed(0);
  } else {
    stats.value.occRate = null;
  }

  const priceMean = prices.length ? prices.reduce((a, b) => a + b, 0) / prices.length : 0;
  const priceVariance = prices.length
    ? prices.reduce((sum, v) => sum + Math.pow(v - priceMean, 2), 0) / prices.length
    : 0;
  const priceStd = Math.sqrt(priceVariance);
  const priceThreshold = Math.max(priceMean * 3, priceMean + priceStd * 2);

  let anomalyCount = 0;
  filtered.forEach((x) => {
    const occ = parseNumber(x.estimated_occupancy_l365d);
    const avail = parseNumber(x.availability_365);
    const price = parsePrice(x.price);
    const hasOccNumber = Number.isFinite(occ);
    const hasAvail = Number.isFinite(avail);

    const occAnomaly = hasOccNumber && occ >= 300;
    if (occAnomaly) {
      anomalyCount += 1;
    } else if (Number.isFinite(price) && priceThreshold > 0 && price >= priceThreshold) {
      anomalyCount += 1;
    }

  });
  stats.value.anomalies = anomalyCount;

  const nights = filtered
    .map((x) => Number(x.minimum_nights))
    .filter((n) => Number.isFinite(n) && n > 0);
  activity.value.avgNights = nights.length
    ? (nights.reduce((a, b) => a + b, 0) / nights.length).toFixed(0)
    : null;
  activity.value.avgPrice = prices.length
    ? (prices.reduce((a, b) => a + b, 0) / prices.length).toFixed(0)
    : null;
  const income = prices
    .map((p, idx) => {
      const rev = Number(filtered[idx]?.reviews_per_month);
      if (!Number.isFinite(p) || !Number.isFinite(rev)) return null;
      return p * (rev || 0);
    })
    .filter((n) => Number.isFinite(n));
  activity.value.avgIncome = income.length
    ? (income.reduce((a, b) => a + b, 0) / income.length).toFixed(0)
    : null;

  const bins = [
    { label: "0", min: null, max: 0 },
    { label: "1-10", min: 1, max: 10 },
    { label: "11-20", min: 11, max: 20 },
    { label: "21-30", min: 21, max: 30 },
    { label: "31-40", min: 31, max: 40 },
    { label: "41-50", min: 41, max: 50 },
    { label: "51-60", min: 51, max: 60 },
    { label: "61-70", min: 61, max: 70 },
    { label: "71-80", min: 71, max: 80 },
    { label: "81-90", min: 81, max: 90 },
    { label: "91-100", min: 91, max: 100 },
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
      }
    });

  const maxCount = Math.max(...bins.map((b) => b.count), 1);
  activity.value.occBins = bins.map((b) => ({
    ...b,
    height: Math.max((b.count / maxCount) * 100, 2),
  }));

  const licenseCounts = { licensed: 0, unlicensed: 0, exempt: 0, pending: 0 };
  const minNightValues = [];
  const hostCounts = [];
  filtered.forEach((x) => {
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

  const hoodMap = new Map();
  filtered.forEach((x) => {
    const hood = x.neighbourhood_cleansed || x.neighbourhood;
    if (!hood) return;
    const price = parsePrice(x.price);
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
  updateMap();
  if (mapModalOpen.value) updateModalMap();
}


const cityOptions = computed(() => {
  const map = new Map();
  store.cityStatsList.forEach((c) => {
    const slug = normalizeCity(c.city || "");
    if (!slug || map.has(slug)) return;
    const label = c.city ? formatCityName(c.city) : "Unknown";
    map.set(slug, { label, value: slug });
  });
  return Array.from(map.values()).sort((a, b) => a.label.localeCompare(b.label));
});

const neighbourhoodOptions = computed(() => {
  const map = new Map();
  (rawListings.value || []).forEach((x) => {
    const raw = x.neighbourhood_cleansed || x.neighbourhood;
    if (!raw) return;
    const val = String(raw).toLowerCase();
    if (!map.has(val)) {
      map.set(val, { value: val, label: String(raw) });
    }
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

function buildRoomTypesParam(filters) {
  const selected = [];
  if (filters.entire) selected.push("entire");
  if (filters.shared) selected.push("shared");
  if (filters.private) selected.push("private");
  if (filters.hotel) selected.push("hotel");
  return selected.join(",");
}

const goTemporal = () => {
  router.push(`/city/${props.city}/temporal`);
};

const goTopNeighbourhoods = () => {
  router.push(`/city/${props.city}/top-neighbourhoods`);
};

const getChartInstance = (chartRef) => {
  const comp = chartRef?.value;
  return (
    comp?.getInstance?.() ||
    comp?.getEchartsInstance?.() ||
    comp?.chart ||
    null
  );
};

const chartRefsMap = {
  "room-type": { ref: roomChartRef, title: "Room type distribution" },
  activity: { ref: occHistRef, title: "Occupancy histogram" },
  licenses: { ref: licenseChartRef, title: "Licenses" },
  "short-term": { ref: minNightsChartRef, title: "Minimum nights" },
  "listing-per-host": { ref: hostHistChartRef, title: "Listings per host" },
  temporal: { ref: temporalChartRef, title: "Temporal analysis" },
  "top-hoods": { ref: topHoodsChartRef, title: "Top neighbourhoods" },
};

async function exportPdf(section) {
  const entry = chartRefsMap[section];
  const chartRef = entry?.ref;

  await nextTick();
  const inst = getChartInstance(chartRef);
  if (!inst) {
    alert("Chart is not available to export right now. Try again after it finishes loading.");
    return;
  }

  const dataUrl = inst.getDataURL({ pixelRatio: 3, backgroundColor: "#ffffff" });
  if (!dataUrl) {
    alert("Could not render chart for export.");
    return;
  }

  const title = entry.title || "Chart";
  const popup = window.open("", "_blank", "width=1000,height=800");
  if (!popup) {
    alert("Please allow pop-ups to export the PDF.");
    return;
  }

  popup.document.write(`
    <html>
      <head><title>${title}</title></head>
      <body style="margin:0;padding:16px;display:flex;flex-direction:column;align-items:center;gap:12px;background:#f3f6fa;font-family:Arial,sans-serif;color:#1b2d4b;">
        <h2 style="margin:0 0 8px;">${title}</h2>
        <img src="${dataUrl}" style="max-width:100%;height:auto;border:1px solid #d0d7de;border-radius:10px;box-shadow:0 10px 28px rgba(16,40,73,0.18);" />
        <script>
          window.onload = function() {
            setTimeout(function() { window.print(); }, 250);
          };
        <\/script>
      </body>
    </html>
  `);
  popup.document.close();
}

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

function goCompare() {
  const slug = normalizeCity(props.city || "");
  if (!slug) return;
  router.push({ name: "compare", params: { city: slug }, query: { cities: slug } });
}

function buildMapPoints(rows) {
  return (rows || [])
    .map((x) => ({
      id: x.id,
      lat: Number(x.latitude ?? x.lagitude),
      lng: Number(x.longitude),
      roomType: x.room_type,
      neighbourhood: x.neighbourhood_cleansed || x.neighbourhood,
      price: Number(String(x.price ?? "").replace(/[^\d.]/g, "")),
      minimumNights: Number(x.minimum_nights),
    }))
    .filter((p) => Number.isFinite(p.lat) && Number.isFinite(p.lng));
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatListingTooltip(point) {
  const title = point.neighbourhood ? escapeHtml(point.neighbourhood) : "Listing";
  const room = point.roomType ? escapeHtml(point.roomType) : "—";
  const price = Number.isFinite(point.price) ? `€${point.price.toFixed(0)}` : "—";
  const minNights = Number.isFinite(point.minimumNights) ? point.minimumNights : "—";
  const idLine = point.id ? `<div class="map-tooltip-line">Listing: ${escapeHtml(point.id)}</div>` : "";
  return [
    `<div class="map-tooltip-title">${title}</div>`,
    idLine,
    `<div class="map-tooltip-line">Room: ${room}</div>`,
    `<div class="map-tooltip-line">Price: ${price}</div>`,
    `<div class="map-tooltip-line">Min nights: ${minNights}</div>`,
  ]
    .filter(Boolean)
    .join("");
}

function initMap() {
  if (!mapEl.value || mapInstance.value) return;
  mapInstance.value = L.map(mapEl.value, { zoomControl: true });
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap contributors",
    maxZoom: 18,
  }).addTo(mapInstance.value);
  mapLayer.value = L.layerGroup().addTo(mapInstance.value);
  mapInstance.value.setView([0, 0], 2);
  mapInstance.value.on("click", openMapModal);
  updateMap();
}

function initModalMap() {
  if (!modalMapEl.value || modalMapInstance.value) return;
  modalMapInstance.value = L.map(modalMapEl.value, { zoomControl: true });
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap contributors",
    maxZoom: 18,
  }).addTo(modalMapInstance.value);
  modalMapLayer.value = L.layerGroup().addTo(modalMapInstance.value);
  modalMapInstance.value.setView([0, 0], 2);
  updateModalMap();
}

function updateMap() {
  if (!mapInstance.value || !mapLayer.value) return;
  mapLayer.value.clearLayers();
  const points = mapPoints.value;
  if (!points.length) {
    mapInstance.value.setView([0, 0], 2);
    return;
  }
  const maxMarkers = 800;
  const step = Math.ceil(points.length / maxMarkers);
  const sample = step > 1 ? points.filter((_, idx) => idx % step === 0) : points;
  sample.forEach((p) => {
    const marker = L.circleMarker([p.lat, p.lng], {
      radius: 4,
      fillColor: "#2c8a8d",
      color: "#1b2d4b",
      weight: 1,
      opacity: 0.7,
      fillOpacity: 0.7,
    }).addTo(mapLayer.value);
    marker.bindTooltip(formatListingTooltip(p), {
      direction: "top",
      offset: [0, -4],
      opacity: 0.95,
      className: "map-tooltip",
      sticky: true,
    });
  });
  const bounds = L.latLngBounds(sample.map((p) => [p.lat, p.lng]));
  mapInstance.value.fitBounds(bounds, { padding: [20, 20], maxZoom: 13 });
  nextTick(() => mapInstance.value?.invalidateSize());
}

function updateModalMap() {
  if (!modalMapInstance.value || !modalMapLayer.value) return;
  modalMapLayer.value.clearLayers();
  const points = mapPoints.value;
  if (!points.length) {
    modalMapInstance.value.setView([0, 0], 2);
    return;
  }
  const maxMarkers = 2000;
  const step = Math.ceil(points.length / maxMarkers);
  const sample = step > 1 ? points.filter((_, idx) => idx % step === 0) : points;
  sample.forEach((p) => {
    const marker = L.circleMarker([p.lat, p.lng], {
      radius: 4,
      fillColor: "#2c8a8d",
      color: "#1b2d4b",
      weight: 1,
      opacity: 0.7,
      fillOpacity: 0.7,
    }).addTo(modalMapLayer.value);
    marker.bindTooltip(formatListingTooltip(p), {
      direction: "top",
      offset: [0, -4],
      opacity: 0.95,
      className: "map-tooltip",
      sticky: true,
    });
  });
  const bounds = L.latLngBounds(sample.map((p) => [p.lat, p.lng]));
  modalMapInstance.value.fitBounds(bounds, { padding: [30, 30], maxZoom: 13 });
  nextTick(() => modalMapInstance.value?.invalidateSize());
}

function openMapModal() {
  if (!mapPoints.value.length) return;
  mapModalOpen.value = true;
}

function closeMapModal() {
  mapModalOpen.value = false;
  if (modalMapInstance.value) {
    modalMapInstance.value.remove();
    modalMapInstance.value = null;
    modalMapLayer.value = null;
  }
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
  mapPoints.value = [];
  rawListings.value = [];

  try {
    const params = new URLSearchParams();
    params.set("city", props.city);
    const quarter = route.query.quarter;
    if (quarter && quarter !== "all") {
      params.set("quarter", quarter);
    }
    const data = await apiGet(`/listings?${params.toString()}`);
    rawListings.value = data;
    const pricesAll = data
      .map((x) => parsePrice(x.price))
      .filter((n) => Number.isFinite(n) && n > 0);
    const minPrice = pricesAll.length ? Math.floor(Math.min(...pricesAll)) : 0;
    const maxPrice = pricesAll.length ? Math.ceil(Math.max(...pricesAll)) : 1000;
    priceLimits.value = { min: minPrice, max: maxPrice };

    if (props.city && props.city !== lastCity.value) {
      const base = {
        roomTypes: { entire: true, private: true, shared: true, hotel: true },
        minPrice,
        maxPrice,
        neighbourhoods: [],
      };
      draftFilters.value = cloneFilters(base);
      appliedFilters.value = cloneFilters(base);
      lastCity.value = props.city;
    } else {
      draftFilters.value = clampFilters(draftFilters.value, priceLimits.value);
      appliedFilters.value = clampFilters(appliedFilters.value, priceLimits.value);
    }

    recomputeFromListings();

    // Temporal occupancy per quarter
    const quarters = ["q1", "q2", "q3"];
    const tempData = [];
    for (const q of quarters) {
      const qp = new URLSearchParams();
      qp.set("city", props.city);
      qp.set("quarter", q);
      const qData = await apiGet(`/listings?${qp.toString()}`);
      const filteredQ = applyFiltersToRows(qData, appliedFilters.value);
      const qOccs = filteredQ
        .map((x) => occupancyPercent(x.estimated_occupancy_l365d))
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

onMounted(async () => {
  await nextTick();
  initMap();
  load();
  store.loadCityStats().catch((e) => {
    console.error("Erro ao carregar city stats", e);
  });
});

watch(
  () => mapModalOpen.value,
  async (isOpen) => {
    if (!isOpen) return;
    await nextTick();
    initModalMap();
    updateModalMap();
    nextTick(() => modalMapInstance.value?.invalidateSize());
  }
);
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
  overflow-y: hidden;
}

.container {
  max-width: 100%;
  margin: 0 auto;
  height: auto;
  padding: 2px 24px 40px;
  overflow-y: hidden;
}

.city-title {
  margin: 12px 0 18px;
  font-size: 30px;
  color: #c04c36;
  font-weight: 800;
}

.title-row {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.compare-btn {
  border: none;
  border-radius: 16px;
  background: #28848b;
  color: #fff;
  font-weight: 800;
  padding: 10px 14px;
  font-size: 14px;
  cursor: pointer;
  box-shadow: 0 10px 20px rgba(16, 40, 73, 0.15);
  transition: transform 120ms ease, box-shadow 120ms ease;
}

.compare-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 12px 22px rgba(16, 40, 73, 0.18);
}

.metrics {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 28px;
  margin-bottom: 18px;
}

.metric-card {
  background: #2c8a8d;
  color: #eef5f5;
  border-radius: 18px;
  padding: 12px 16px;
  box-shadow: 0 0 28px 7px rgba(31, 120, 130, 0.25);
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

.view-btn-alt {
  border: none;
  background: #b7d6d8;
  color: #2c8a8d;
  border-radius: 12px;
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
  max-height: 100%;
}

.filter-row {
  display: flex;
  gap: 10px;
  align-items: flex-start;
  margin: 4px 0 6px;
  flex-wrap: wrap;
}

.filter-group.compact {
  margin: 6px 0;
  flex: 1 1 0;
  min-width: 160px;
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

.filter-group input{
  accent-color: #28848b;
}

.neighbourhood-filter {
  position: relative;
}

.filter-title {
  margin-bottom: 6px;
}

.filter-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.toggle-chip {
  font-size: 12px;
  padding: 6px 10px;
}

.filter-group label {
  display: block;
  font-weight: 600;
  margin: 4px 0;
}

.neighbourhood-box {
  position: absolute;
  left: 0;
  right: 0;
  top: 44px;
  background: rgba(255, 255, 255, 0.96);
  border-radius: 12px;
  padding: 6px 8px;
  max-height: 220px;
  overflow: hidden;
  transition: max-height 160ms ease;
  z-index: 10;
  box-shadow: 0 10px 20px rgba(16, 40, 73, 0.2);
}

.neighbourhood-box.collapsed {
  max-height: 0;
  padding-top: 0;
  padding-bottom: 0;
  box-shadow: none;
  pointer-events: none;
}

.neighbourhood-list {
  background: #dfe9ed;
  border-radius: 12px;
  padding: 8px 10px;
  max-height: 180px;
  overflow: auto;
  display: grid;
  gap: 6px;
  box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.04);
}

.neighbourhood-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
}

.neighbourhood-item input[type="checkbox"] {
  accent-color: #28848b;
}

.neighbourhood-empty {
  text-align: center;
  color: #38506b;
  font-weight: 600;
}

.filter-hint {
  margin-top: 6px;
  font-size: 12px;
  color: #38506b;
  font-weight: 600;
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

.range-dual {
  position: relative;
  height: 26px;
  margin-top: 8px;
}

.range-track {
  position: absolute;
  left: 4px;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  height: 10px;
  border-radius: 8px;
  background: #d0dbe3;
}

.range-dual input[type="range"] {
  position: absolute;
  left: 0px;
  right: 8px;
  top: 0;
  bottom: 0;
  width: calc(100% - 4px);
  background: transparent;
  pointer-events: none;
  -webkit-appearance: none;
}

.range-dual input[type="range"]::-webkit-slider-thumb {
  -webkit-appearance: none;
  pointer-events: auto;
  height: 20px;
  width: 20px;
  border-radius: 50%;
  background: #2c8a8d53;
  backdrop-filter: blur(3px);
  box-shadow: 0 6px 12px rgba(44, 138, 141, 0.35);
  border: none;
}

.range-dual input[type="range"]::-moz-range-thumb {
  pointer-events: auto;
  height: 16px;
  width: 16px;
  border-radius: 50%;
  background: #2c8a8d;
  box-shadow: 0 6px 12px rgba(44, 138, 141, 0.35);
  border: none;
}

.range-dual input[type="range"]::-moz-range-track {
  background: transparent;
  border: none;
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
  backdrop-filter: blur(50px);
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
  margin-top: auto;
  width: 100%;
  padding: 12px 10px;
  border: none;
  border-radius: 14px;
  background: #2c8a8d;
  color: #fff;
  font-weight: 800;
  cursor: pointer;
  opacity: 1;
  transition: opacity 120ms ease, transform 120ms ease;
}

.apply-btn:disabled {
  cursor: not-allowed;
  opacity: 0.6;
  transform: none;
}

.panels {
  display: grid;
  grid-template-columns: minmax(280px, 1.15fr) minmax(240px, 1fr) minmax(240px, 1fr);
  grid-template-rows: 1fr 1fr; 
  grid-template-areas:
    "stats temporal top"
    "stats map map";
  gap: 14px;
  height: calc(100vh - 320px); 
  min-height: 600px;
}

.panel {
  background: #eaf3f6;
  border-radius: 18px;
  padding: 12px;
  box-shadow: 0 10px 22px rgba(16, 40, 73, 0.12);
  min-height: 200px;
}

.stats-panel {
  grid-area: stats;
  height: 100%; 
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.temporal-panel {
  grid-area: temporal;
  display: flex;
  flex-direction: column;
  height: 100%;
}

.top-hoods-panel {
  grid-area: top;
  display: flex;
  flex-direction: column;
  height: 100%;
}

.map-panel {
  grid-area: map;
  height: 100%;
  min-height: 0; /* Importante para o Grid não estourar */
  display: flex;
  flex-direction: column;
}

.stats-scroll {
  display: flex;
  flex-direction: column;
  gap: 16px;
  flex: 1; 
  overflow-y: auto; 
  padding: 8px;
  padding-right: 12px; 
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
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.top-hoods {
  background: #f5f8fa;
  border-radius: 14px;
  padding: 12px;
  box-sizing: border-box;
  flex: 1;
}

.chart {
  width: 100%;
  height: 100%;
  max-height: 260px;
}

.temporal-chart {
  background: #f5f8fa;
  border-radius: 14px;
  padding: 10px;
  box-sizing: border-box;
  flex: 1;
  height: auto;
  max-height: 330px;
}

.room-grid {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 12px;
  align-items: start;
}

.room-bars {
  background: #f5f8fa;
  border-radius: 12px;
  padding: 10px;
  height: 220px;
  box-sizing: border-box;
}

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
  font-size: 20px;
  font-weight: 800;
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

.activity-metrics{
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

.license-chart {
  width: 160px;
  height: 160px;
}

.license-legend {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px 10px;
  font-size: 20px;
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

.license-line {
  font-size: 20px;
  font-weight: 800;
  line-height: 1.2;
}

.license-sub {
  display: block;
  font-size: 12px;
  font-weight: 600;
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
  padding: 12px;
  height: 240px;
  min-height: 240px;
  box-sizing: border-box;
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

.map-panel {
  grid-area: map;
  height: 100%;
  min-height: 0; /* Importante para o Grid não estourar */
  display: flex;
  flex-direction: column;
}

.map-shell {
  flex: 1; /* Faz o mapa crescer para preencher o painel */
  position: relative;
  border-radius: 12px;
  overflow: hidden;
  background: #d7e6ec;
  min-height: 250px; /* Altura mínima de segurança */
}

.map-shell.is-modal-open {
  opacity: 0;
  pointer-events: none;
}

.map-container {
  width: 100%;
  height: 100%;
}

.map-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #38506b;
  font-weight: 700;
  background: rgba(215, 230, 236, 0.75);
  z-index: 3;
}

.map-modal {
  position: fixed;
  inset: 0;
  background: rgba(15, 30, 45, 0.4);
  backdrop-filter: blur(6px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 50;
  padding: 24px;
}

.map-modal-card {
  width: min(1200px, 92vw);
  height: min(800px, 84vh);
  background: #f6fbfb;
  border-radius: 18px;
  box-shadow: 0 20px 50px rgba(16, 40, 73, 0.25);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.map-modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background: #d7e6ec;
  color: #1b2d4b;
}

.map-modal-title {
  font-weight: 800;
  font-size: 16px;
}

.map-close {
  border: none;
  background: #2c8a8d;
  color: #fff;
  border-radius: 12px;
  padding: 6px 12px;
  font-weight: 800;
  cursor: pointer;
}

.map-modal-body {
  flex: 1;
}

:deep(.leaflet-tooltip.map-tooltip) {
  background: #f6fbfb;
  color: #1b2d4b;
  border: 1px solid rgba(27, 45, 75, 0.2);
  border-radius: 10px;
  box-shadow: 0 12px 24px rgba(16, 40, 73, 0.18);
  padding: 6px 8px;
}

:deep(.leaflet-tooltip.map-tooltip .map-tooltip-title) {
  font-weight: 800;
  font-size: 12px;
  margin-bottom: 4px;
}

:deep(.leaflet-tooltip.map-tooltip .map-tooltip-line) {
  font-weight: 600;
  font-size: 11px;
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

@media (max-width: 1200px) {
  .panels {
    grid-template-columns: repeat(2, minmax(240px, 1fr));
    grid-template-areas:
      "stats stats"
      "temporal top"
      "map map";
  }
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
  .panels {
    grid-template-columns: 1fr;
    grid-template-areas:
      "stats"
      "temporal"
      "top"
      "map";
  }
}
.panel-header.with-btn > div {
  display: flex;
  gap: 8px;
}
</style>
