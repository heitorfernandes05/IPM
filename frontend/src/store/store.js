import { defineStore } from "pinia";
import { fetchCityStats, fetchListings } from "../services/api";

const normalizeCityName = (name) =>
  name ? name.toString().toLowerCase().replace(/\s+/g, "") : "";

export const useCitiesStore = defineStore("cities", {
  state: () => ({
    citiesMap: new Map(),
    listingsMap: new Map(),
    loading: false,
    error: null,
  }),
  actions: {
    async loadCityStats() {
      this.loading = true;
      this.error = null;
      try {
        const rows = await fetchCityStats();
        const map = new Map();
        for (const r of rows) {
          const key = `${(r.country || "").toLowerCase()}|${normalizeCityName(r.city)}`;
          map.set(key, {
            id: key,
            country: r.country,
            city: r.city,
            trend: r.trend || "same",
            has_anomaly: !!r.has_anomaly,
            avgOccupancy: r.avg_occupancy,
            listingCount: r.listingCount,
          });
        }
        this.citiesMap = map;
      } catch (e) {
        console.error("Erro ao carregar city stats", e);
        this.citiesMap = new Map();
        this.error = e;
      } finally {
        this.loading = false;
      }
    },

    async loadListings() {
      this.loading = true;
      this.error = null;
      try {
        const rows = await fetchListings();
        const map = new Map();
        for (const r of rows) {
          const key = r.id;
          map.set(key, {
            id: r.id,
            country: r.country,
            city: r.city,
            quarter: r.quarter,
            latitude: r.latitude ?? r.lagitude, // support possible typo in dataset
            longitude: r.longitude,
            neighbourhood_cleansed: r.neighbourhood_cleansed,
            neighbourhood: r.neighbourhood,
            property_type: r.property_type,
            room_type: r.room_type,
            price: r.price,
            minimum_nights: r.minimum_nights,
            availability_365: r.availability_365,
            estimated_occupancy_l365d: r.estimated_occupancy_l365d,
            license: r.license,
            calculated_host_listings_count: r.calculated_host_listings_count,
            reviews_per_month: r.reviews_per_month,
            host_id: r.host_id,
            is_anomaly: r.is_anomaly ?? false,
          });
        }
        this.listingsMap = map;
      } catch (e) {
        console.error("Erro ao carregar listings", e);
        this.listingsMap = new Map();
        this.error = e;
      } finally {
        this.loading = false;
      }
    },
  },
  getters: {
    getCity(state) {
      return (id) => state.citiesMap.get(id);
    },
    getListing(state) {
      return (id) => state.listingsMap.get(id);
    },
    anomalyCities(state) {
      const set = new Set();
      for (const row of state.listingsMap.values()) {
        const cityKey = normalizeCityName(row.city);
        const occ = Number(row.estimated_occupancy_l365d);
        const avail = Number(row.availability_365);
        const hasOccNumber = !Number.isNaN(occ);
        const occAnomaly = hasOccNumber && occ >= 300;
        const checkAvail = !hasOccNumber; // only when occupancy is null/absent
        const availAnomaly = checkAvail && !Number.isNaN(avail) && avail < 65;
        if (occAnomaly || availAnomaly) {
          set.add(cityKey);
        }
      }
      return set;
    },
    cityHasAnomaly() {
      return (cityName) => {
        if (!cityName) return false;
        const key = normalizeCityName(cityName);
        return this.anomalyCities.has(key);
      };
    },
    getTop10Cities(state) {
      return Array.from(state.citiesMap.values())
        .sort((a, b) => (b.avgOccupancy || 0) - (a.avgOccupancy || 0))
        .slice(0, 10)
        .map((c) => c.id);
    },
    cityStatsList(state) {
      return Array.from(state.citiesMap.values());
    },
    getCityStat(state) {
      return (country, city) => {
        const key = `${(country || "").toLowerCase()}|${normalizeCityName(city)}`;
        return state.citiesMap.get(key);
      };
    },
  },
});
