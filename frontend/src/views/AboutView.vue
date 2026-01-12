<template>
  <div class="page">
    <AppHeader />

    <main class="content">
      <section class="hero">
        <h1>About <span class="accent">Inside</span>Airbnb!</h1>
        <p class="lead">
          Inside Airbnb is a mission driven project that provides data and advocacy about Airbnb's
          impact on residential communities.<br />
          We work towards a vision where communities are empowered with data and information to
          understand, decide and control the role of renting residential homes to tourists.
        </p>
      </section>

      <section class="block">
        <h2>History</h2>
        <p>
          Inside Airbnb was founded in February 2015 by Murray Cox, an artist, activist and technologist
          who conceived the project, compiled and analyzed the data and built the site.<br />
          John Morris, designer and artist, designed and directed the user experience of the original release, and many since.
        </p>
      </section>

      <section class="block">
        <h2>Collaborators</h2>
        <p>
          Inside Airbnb relies on the kind contribution of a variety of collaborators and partners. Read more about collaborating
          or partnering with Inside Airbnb.
        </p>
      </section>

      <section class="note">
        For any questions about the site, the data, or for comments, please contact
        <a href="mailto:info@insideairbnb.com">info@insideairbnb.com</a>.
      </section>
    </main>

    <img class="bg" src="../assets/background.svg" alt="" />
  </div>
</template>

<script setup>
import AppHeader from "../components/AppHeader.vue";
</script>

<style scoped>
.page {
  width: 100%;
  min-height: 100vh;
  position: relative;
  background: #f7fbff;
  overflow: hidden;
}

.content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px;
  position: relative;
  z-index: 1;
}

.hero h1 {
  font-size: 32px;
  color: #1b2d4b;
  margin: 12px 0 10px;
}

.accent {
  color: #d44a2c;
}

.lead {
  color: #1b2d4b;
  font-size: 18px;
  line-height: 1.5;
  max-width: 820px;
}

.block h2 {
  margin: 20px 0 8px;
  color: #1b2d4b;
}

.block p {
  margin: 0;
  color: #1b2d4b;
  line-height: 1.5;
  max-width: 850px;
}

.note {
  margin-top: 28px;
  background: #73b9c5;
  color: #1b2d4b;
  padding: 16px 18px;
  border-radius: 18px;
  box-shadow: 0 14px 28px rgba(29, 89, 99, 0.18);
  max-width: 780px;
  font-weight: 700;
}

.note a {
  color: inherit;
  font-weight: 800;
  text-decoration: underline;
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
  .hero h1 {
    font-size: 28px;
  }
  .lead {
    font-size: 16px;
  }
  .bg {
    display: none;
  }
}
</style>
