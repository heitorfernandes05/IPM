<template>
  <header class="topbar">
    <div class="brand" @click="$router.push('/')">InsideAirbnb</div>

    <nav class="nav">
      <RouterLink to="/">Home</RouterLink>
      <RouterLink to="/donate">Donate</RouterLink>
      <RouterLink to="/about">About us</RouterLink>
      <RouterLink to="/anomalies">Anomalies</RouterLink>
    </nav>
  </header>
</template>

<style scoped>
.topbar{
  display:flex; justify-content:space-between; align-items:center;
  padding:16px 24px; background:#2f7f7a; color:#fff;
}
.brand{ font-weight:800; cursor:pointer; }
.nav a{ color:#fff; margin-left:16px; text-decoration:none; opacity:.9; }
.nav a.router-link-active{ opacity:1; text-decoration:underline; }
</style>
