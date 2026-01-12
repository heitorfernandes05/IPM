<template>
  <div class="container-nav">
    <header class="topbar">
      <div class="brand" @click="$router.push('/')">InsideAirbnb</div>

      <nav class="nav">
        <RouterLink to="/" active-class="" exact-active-class="router-link-active">Home</RouterLink>
        <RouterLink
          :to="citiesPath"
          active-class=""
          exact-active-class=""
          :class="{ 'router-link-active': isCitiesActive }"
        >
          Cities
        </RouterLink>
        <RouterLink to="/donate">Donate</RouterLink>
        <RouterLink to="/about">About us</RouterLink>
      </nav>
    </header>
  </div>
</template>

<script setup>
import { computed, ref, watch } from "vue";
import { useRoute } from "vue-router";

const route = useRoute();
const lastCity = ref(
  typeof window !== "undefined" ? window.localStorage.getItem("lastCity") || "" : ""
);

const isCitiesActive = computed(() => route.path.startsWith("/city/"));
watch(
  () => route.params.city,
  (city) => {
    if (typeof city === "string" && city) {
      lastCity.value = city;
      if (typeof window !== "undefined") {
        window.localStorage.setItem("lastCity", city);
      }
    }
  },
  { immediate: true }
);
const citiesPath = computed(() => {
  if (typeof route.params?.city === "string" && route.params.city) {
    return `/city/${route.params.city}`;
  }
  if (lastCity.value) {
    return `/city/${lastCity.value}`;
  }
  return "/";
});
</script>

<style scoped>

.container-nav {
  width: 100%;
  display: flex;
  justify-content: center;
}

.topbar {
  margin: 14px 20px 0;
  width: 100%;
  max-width: 1200px;
  background: linear-gradient(135deg, #2c8a8d, #287e82);
  color: #f4fbfc;
  border-radius: 22px;
  padding: 14px 28px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 0 32px 8px rgba(31, 120, 130, 0.35);
}

.brand {
  font-weight: 800;
  letter-spacing: 0.4px;
  font-size: 20px;
  cursor: pointer;
}

.nav {
  display: flex;
  gap: 18px;
}

.nav a {
  color: inherit;
  font-weight: 700;
  opacity: 0.95;
  padding: 6px 10px;
  border-radius: 10px;
  transition: background 120ms ease, opacity 120ms ease;
}

.nav a.router-link-active {
  background: rgba(255, 255, 255, 0.14);
  opacity: 1;
  box-shadow: inset 0 0 5px 5px rgba(255, 255, 255, 0.13), 0 0 12px 4px rgba(68, 67, 67, 0.2);
}

.nav a:hover {
  opacity: 1;
}
</style>
