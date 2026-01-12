import { createRouter, createWebHistory } from "vue-router";

// Views principais
import HomeView from "../views/HomeView.vue";
import CityView from "../views/CityView.vue";

// Views da cidade (subpáginas)
import TemporalView from "../views/TemporalView.vue";
import StatisticsView from "../views/StatisticsView.vue";
import CompareView from "../views/CompareView.vue";
import CityAnomaliesView from "../views/CityAnomaliesView.vue";
import TopNeighbourhoodsView from "../views/TopNeighbourhoodsView.vue";

// Páginas gerais
import AboutView from "../views/AboutView.vue";
import DonateView from "../views/DonateView.vue";
import GlobalAnomaliesView from "../views/GlobalAnomaliesView.vue";

const routes = [
  // HOME
  { path: "/", name: "home", component: HomeView },

  // CITY OVERVIEW
  {
    path: "/city/:city",
    name: "city",
    component: CityView,
    props: true,
  },

  // CITY PAGES
  {
    path: "/city/:city/temporal",
    name: "temporal",
    component: TemporalView,
    props: true,
  },
  {
    path: "/city/:city/top-neighbourhoods",
    name: "top-neighbourhoods",
    component: TopNeighbourhoodsView,
    props: true,
  },
  {
    path: "/city/:city/statistics",
    name: "statistics",
    component: StatisticsView,
    props: true,
  },
  {
    path: "/city/:city/compare",
    name: "compare",
    component: CompareView,
    props: true,
  },
  {
    path: "/city/:city/anomalies",
    name: "city-anomalies",
    component: CityAnomaliesView,
    props: true,
  },

  // PÁGINAS GERAIS
  { path: "/about", name: "about", component: AboutView },
  { path: "/donate", name: "donate", component: DonateView },

  // ANOMALIAS GERAL (todas as cidades)
  { path: "/anomalies", name: "anomalies", component: GlobalAnomaliesView },

  // fallback (se escreverem um link errado)
  { path: "/:pathMatch(.*)*", redirect: "/" },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;
