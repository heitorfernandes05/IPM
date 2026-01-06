<template>
  <header class="topbar">
    <div class="brand" @click="$router.push('/')">InsideAirbnb</div>

    <nav class="nav">
      <RouterLink to="/">Home</RouterLink>
      <RouterLink to="/donate">Donate</RouterLink>
      <RouterLink to="/about">About us</RouterLink>
    </nav>
  </header>
</template>

<style scoped>
.topbar {
  margin: 14px auto 0;
  max-width: 1180px;
  background: linear-gradient(135deg, #2c8a8d, #287e82);
  color: #f4fbfc;
  border-radius: 22px;
  padding: 14px 28px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 18px 32px rgba(31, 120, 130, 0.35);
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
