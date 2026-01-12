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
            <div class="filter-title">Type of Property</div>
            <label><input type="checkbox" v-model="propertyFilters.entire" /> Entire Home</label>
            <label><input type="checkbox" v-model="propertyFilters.shared" /> Shared Room</label>
            <label><input type="checkbox" v-model="propertyFilters.private" /> Private Room</label>
            <label><input type="checkbox" v-model="propertyFilters.hotel" /> Hotel Room</label>
          </div>
          <div class="filter-group">
            <div class="price-range">
              <div class="price-range-header">
                <div class="filter-title">Price Range</div>
                <div class="price-range-value">
                  {{ normalizedPriceRange.min }}€ - {{ normalizedPriceRange.max }}€ EUR
                </div>
              </div>
              <div class="price-slider">
                <div class="price-track"></div>
                <div class="price-fill" :style="priceFillStyle"></div>
                <input
                  v-model.number="priceRange.min"
                  class="price-thumb min"
                  type="range"
                  :min="priceMinLimit"
                  :max="priceMaxLimit"
                  :step="priceStep"
                  aria-label="Minimum price"
                  @input="handleMinInput"
                />
                <input
                  v-model.number="priceRange.max"
                  class="price-thumb max"
                  type="range"
                  :min="priceMinLimit"
                  :max="priceMaxLimit"
                  :step="priceStep"
                  aria-label="Maximum price"
                  @input="handleMaxInput"
                />
              </div>
            </div>
          </div>
          <button class="apply-btn" :disabled="!anyPropertySelected" @click="applyOptions">
            Apply Options
          </button>
        </aside>

        <div class="panels">
          <div class="panel stats-panel">
            <div class="panel-header">Statistics</div>
            <div class="stats-scroll">
              <div class="stat-card">
                <div class="stat-title">Room type</div>
                <div class="room-grid">
                  <div class="room-bars">
                    <VChart class="chart room-chart" :option="roomTypeOption" autoresize />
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
                <div v-if="activity.occBins.length" class="histogram">
                  <VChart class="chart" :option="occHistOption" autoresize />
                </div>
                <div v-else class="placeholder">No occupancy data</div>
              </div>
              <div class="stat-card license-card">
                <div class="stat-title">Licenses</div>
                <div class="license-grid">
                  <div class="license-left">
                    <div class="license-chart">
                      <VChart class="chart" :option="licenseOption" autoresize />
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
                  <VChart class="chart" :option="minNightsOption" autoresize />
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
                  <VChart class="chart" :option="hostHistOption" autoresize />
                </div>
                <div v-else class="placeholder">No host listings data</div>
              </div>
            </div>
          </div>

          <div class="panel temporal-panel">
            <div class="panel-header with-btn">
              <span>Temporal Analysis</span>
              <button class="view-btn panel-view" @click="goTemporal">View</button>
            </div>
            <VChart
              v-if="temporalPoints.length"
              class="chart temporal-chart"
              :option="temporalOption"
              autoresize
            />
            <div v-else class="placeholder">falta adicionar gráfico temporal</div>
          </div>

          <div class="panel top-hoods-panel">
            <div class="panel-header with-btn">
              <span>Top 5 neighbourhoods</span>
              <button class="view-btn panel-view" @click="goTopNeighbourhoods">View</button>
            </div>
            <div v-if="topHoods.length" class="top-hoods">
              <VChart class="chart" :option="topHoodsOption" autoresize />
            </div>
            <div v-else class="placeholder">falta adicionar gráfico</div>
          </div>

          <div class="panel map-panel">
            <div class="panel-header">Map</div>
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
import { onMounted, ref, watch, computed, nextTick, reactive } from "vue";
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
const baseListings = ref([]);
const quarterListings = ref({});

const propertyFilters = reactive({
  entire: true,
  private: true,
  shared: true,
  hotel: true,
});

// Applied filters (only applied when user clicks "Apply Options")
const appliedPropertyFilters = reactive({
  entire: true,
  private: true,
  shared: true,
  hotel: true,
});
const priceMinLimit = 0;
const priceMaxLimit = 1000;
const priceStep = 10;
const priceRange = reactive({
  min: priceMinLimit,
  max: priceMaxLimit,
});

const appliedPriceRange = reactive({
  min: priceMinLimit,
  max: priceMaxLimit,
});

const occupancyRate = (value) => {
  const v = Number(value);
  if (!Number.isFinite(v) || v < 0) return Number.NaN;
  return (v / 365) * 100;
};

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

const anyPropertySelected = computed(
  () =>
    propertyFilters.entire ||
    propertyFilters.private ||
    propertyFilters.shared ||
    propertyFilters.hotel
);

const appliedAnyPropertySelected = computed(
  () =>
    appliedPropertyFilters.entire ||
    appliedPropertyFilters.private ||
    appliedPropertyFilters.shared ||
    appliedPropertyFilters.hotel
);

const normalizedPriceRange = computed(() => {
  const minRaw = Number(priceRange.min);
  const maxRaw = Number(priceRange.max);
  const minValue = Number.isFinite(minRaw) ? minRaw : priceMinLimit;
  const maxValue = Number.isFinite(maxRaw) ? maxRaw : priceMaxLimit;
  const min = Math.max(priceMinLimit, Math.min(minValue, maxValue));
  const max = Math.min(priceMaxLimit, Math.max(minValue, maxValue));
  return { min, max };
});

const appliedNormalizedPriceRange = computed(() => {
  const minRaw = Number(appliedPriceRange.min);
  const maxRaw = Number(appliedPriceRange.max);
  const minValue = Number.isFinite(minRaw) ? minRaw : priceMinLimit;
  const maxValue = Number.isFinite(maxRaw) ? maxRaw : priceMaxLimit;
  const min = Math.max(priceMinLimit, Math.min(minValue, maxValue));
  const max = Math.min(priceMaxLimit, Math.max(minValue, maxValue));
  return { min, max };
});

const priceFilterActive = computed(() => {
  const { min, max } = normalizedPriceRange.value;
  return min > priceMinLimit || max < priceMaxLimit;
});

const appliedPriceFilterActive = computed(() => {
  const { min, max } = appliedNormalizedPriceRange.value;
  return min > priceMinLimit || max < priceMaxLimit;
});

const priceFillStyle = computed(() => {
  const { min, max } = normalizedPriceRange.value;
  const range = priceMaxLimit - priceMinLimit || 1;
  const left = ((min - priceMinLimit) / range) * 100;
  const right = 100 - ((max - priceMinLimit) / range) * 100;
  return { left: `${left}%`, right: `${right}%` };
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
      itemStyle: { color: "#e65353" },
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
        barWidth: 14,
        showBackground: true,
        backgroundStyle: {
          color: "rgba(27, 45, 75, 0.12)",
          borderRadius: [6, 6, 6, 6],
        },
        itemStyle: { borderRadius: [6, 6, 6, 6] },
        label: {
          show: true,
          position: "right",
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

function capitalizeFirst(value) {
  if (!value) return "";
  const str = String(value);
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function roomTypeKey(value) {
  const v = String(value || "").toLowerCase();
  if (v.includes("entire")) return "entire";
  if (v.includes("private")) return "private";
  if (v.includes("shared")) return "shared";
  if (v.includes("hotel")) return "hotel";
  return "other";
}

function parsePrice(value) {
  if (typeof value === "number") return value;
  if (!value) return Number.NaN;
  const cleaned = String(value).replace(/[^0-9.,-]/g, "");
  if (!cleaned) return Number.NaN;
  const normalized = cleaned.replace(",", ".");
  const num = Number(normalized);
  return Number.isFinite(num) ? num : Number.NaN;
}

function matchesRoomType(row) {
  if (!appliedAnyPropertySelected.value) return false;
  const key = roomTypeKey(row.room_type);
  if (key === "other") return true;
  return !!appliedPropertyFilters[key];
}

function matchesPrice(row) {
  if (!appliedPriceFilterActive.value) return true;
  const price = parsePrice(row.price);
  if (!Number.isFinite(price)) return false;
  const { min, max } = appliedNormalizedPriceRange.value;
  return price >= min && price <= max;
}

function filterListings(rows) {
  return (rows || []).filter((row) => matchesRoomType(row) && matchesPrice(row));
}

function refreshTemporalAndTopHoods() {
  const filteredBase = filterListings(baseListings.value);

  const hoodMap = new Map();
  filteredBase.forEach((x) => {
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
  topHoods.value = Array.from(hoodMap.entries())
    .map(([name, v]) => ({ name, avg: v.count ? v.sum / v.count : 0 }))
    .filter((h) => h.avg > 0)
    .sort((a, b) => b.avg - a.avg)
    .slice(0, 5);

  const quarterData = quarterListings.value || {};
  if (!Object.keys(quarterData).length) {
    temporalPoints.value = [];
    return;
  }

  const labelMap = { q1: "Jan-Mar", q2: "Apr-Jun", q3: "Jul-Sep" };
  let series = ["q1", "q2", "q3"].map((q) => {
    const rows = filterListings(quarterData[q] || []);
    const occs = rows
      .map((x) => occupancyRate(x.estimated_occupancy_l365d))
      .filter((n) => Number.isFinite(n) && n >= 0);
    const avgQ = occs.length ? occs.reduce((a, b) => a + b, 0) / occs.length : 0;
    return { quarter: q, label: labelMap[q] || q.toUpperCase(), value: Number(avgQ.toFixed(1)) };
  });

  // If a specific quarter is selected in the UI, keep only that point.
  if (currentQuarter.value !== "all") {
    series = series.filter((p) => p.quarter === currentQuarter.value);
  }
  temporalPoints.value = series;
}

function buildRoomTypesParam(filters) {
  const selected = [];
  if (filters.entire) selected.push("entire");
  if (filters.shared) selected.push("shared");
  if (filters.private) selected.push("private");
  if (filters.hotel) selected.push("hotel");
  return selected.join(",");
}

function applyOptions() {
  appliedPropertyFilters.entire = !!propertyFilters.entire;
  appliedPropertyFilters.shared = !!propertyFilters.shared;
  appliedPropertyFilters.private = !!propertyFilters.private;
  appliedPropertyFilters.hotel = !!propertyFilters.hotel;

  const { min, max } = normalizedPriceRange.value;
  appliedPriceRange.min = min;
  appliedPriceRange.max = max;

  // Recompute the two panels that must respect filters.
  refreshTemporalAndTopHoods();
}

const clampPrice = (value) => Math.min(priceMaxLimit, Math.max(priceMinLimit, value));

const handleMinInput = () => {
  const minValue = clampPrice(Number(priceRange.min));
  if (!Number.isFinite(minValue)) {
    priceRange.min = priceMinLimit;
    return;
  }
  if (minValue > priceRange.max) {
    priceRange.max = minValue;
  }
  priceRange.min = minValue;
};

const handleMaxInput = () => {
  const maxValue = clampPrice(Number(priceRange.max));
  if (!Number.isFinite(maxValue)) {
    priceRange.max = priceMaxLimit;
    return;
  }
  if (maxValue < priceRange.min) {
    priceRange.min = maxValue;
  }
  priceRange.max = maxValue;
};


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
  const query = { ...route.query };
  const rooms = buildRoomTypesParam(appliedPropertyFilters);
  if (rooms) query.rooms = rooms;
  else delete query.rooms;

  const { min, max } = appliedNormalizedPriceRange.value;
  if (min > priceMinLimit) query.pmin = String(min);
  else delete query.pmin;
  if (max < priceMaxLimit) query.pmax = String(max);
  else delete query.pmax;

  router.push({ path: `/city/${props.city}/temporal`, query });
};

const goTopNeighbourhoods = () => {
  router.push(`/city/${props.city}/top-neighbourhoods`);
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
  baseListings.value = [];
  quarterListings.value = {};

  try {
    const params = new URLSearchParams();
    params.set("city", props.city);
    const quarter = route.query.quarter;
    if (quarter && quarter !== "all") {
      params.set("quarter", quarter); // send as-is
    }
    const data = await apiGet(`/listings?${params.toString()}`);
    baseListings.value = data;
    mapPoints.value = buildMapPoints(data);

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
    const occRates = data
      .map((x) => occupancyRate(x.estimated_occupancy_l365d))
      .filter((n) => Number.isFinite(n) && n >= 0);
    if (occRates.length) {
      const avgOcc = occRates.reduce((a, b) => a + b, 0) / occRates.length;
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
      { label: "0%", min: null, max: 0 },
      { label: "1-20%", min: 0.0001, max: 20 },
      { label: "21-40%", min: 20, max: 40 },
      { label: "41-60%", min: 40, max: 60 },
      { label: "61-80%", min: 60, max: 80 },
      { label: "81-100%", min: 80, max: 100 },
      { label: "100%+", min: 100, max: null },
    ].map((b) => ({ ...b, count: 0 }));

    occRates.forEach((val) => {
      if (!Number.isFinite(val) || val < 0) return;
      for (const bin of bins) {
        if (bin.min === null && bin.max === 0 && val === 0) {
          bin.count += 1;
          return;
        }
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

    // Preload all quarters for temporal computation (filters are applied client-side)
    const quarters = ["q1", "q2", "q3"];
    for (const q of quarters) {
      const qp = new URLSearchParams();
      qp.set("city", props.city);
      qp.set("quarter", q);
      quarterListings.value[q] = await apiGet(`/listings?${qp.toString()}`);
    }

    // Apply filters to Temporal Analysis + Top 5 neighbourhoods
    refreshTemporalAndTopHoods();
    updateMap();
    if (mapModalOpen.value) updateModalMap();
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
  cursor: pointer;
  opacity: 1;
}
.apply-btn:disabled {
  cursor: not-allowed;
  opacity: 0.65;
}

.panels {
  display: grid;
  grid-template-columns: minmax(280px, 1.15fr) minmax(240px, 1fr) minmax(240px, 1fr);
  grid-template-areas:
    "stats temporal top"
    "stats map map";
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
  grid-area: stats;
  max-height: 100%;
}

.temporal-panel {
  grid-area: temporal;
  display: flex;
  flex-direction: column;
  max-height: 400px;
}

.top-hoods-panel {
  grid-area: top;
  display: flex;
  flex-direction: column;
  max-height: 400px;
}

.map-panel {
  grid-area: map;
  height: 100%;
  min-height: 350px;
}

.stats-scroll {
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-height: 60vh;
  overflow-y: auto;
  padding: 8px;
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
  box-sizing: border-box;
  flex: 1;
}

.chart {
  width: 100%;
  height: 100%;
  max-height: 400px;
}

.temporal-chart {
  background: #f5f8fa;
  border-radius: 14px;
  padding: 10px;
  box-sizing: border-box;
  flex: 1;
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

.license-chart {
  width: 160px;
  height: 160px;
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
  display: flex;
  flex-direction: column;
}

.map-shell {
  position: relative;
  flex: 1;
  min-height: 300px;
  border-radius: 12px;
  overflow: hidden;
  background: #d7e6ec;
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
  width: min(1000px, 92vw);
  height: min(700px, 84vh);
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

.price-range {
  padding: 4px 0;
}
.price-range-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
}
.price-range-value {
  font-weight: 800;
  color: #1b2d4b;
  font-size: 14px;
}
.price-slider {
  position: relative;
  height: 24px;
  margin-top: 2px;
}
.price-track {
  position: absolute;
  left: 0;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  height: 8px;
  border-radius: 10px;
  background: #b6d3da;
}
.price-fill {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  height: 8px;
  border-radius: 10px;
  background: #1f8a93;
}
.price-thumb {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 24px;
  background: none;
  pointer-events: none;
  -webkit-appearance: none;
  appearance: none;
}
.price-thumb::-webkit-slider-thumb {
  pointer-events: all;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #1f8a93;
  border: 2px solid #f7fbff;
  box-shadow: 0 4px 10px rgba(16, 40, 73, 0.16);
  -webkit-appearance: none;
  appearance: none;
}
.price-thumb::-moz-range-thumb {
  pointer-events: all;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #1f8a93;
  border: 2px solid #f7fbff;
  box-shadow: 0 4px 10px rgba(16, 40, 73, 0.16);
  transform: translate(-50%, -50%);
}
</style>
