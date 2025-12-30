<template>
  <div class="page">
    <AppHeader />
    <main class="content">
      <section class="hero">
        <h1>Support <span class="accent">Inside</span>Airbnb!</h1>
        <p class="lead">
          Support is essential to help Inside Airbnb add data to the debate. Donations fund the collection and hosting of data, and development of analytic and activist tools.
          <strong>Support Inside Airbnb today!</strong>
        </p>

        <h2>Donate Here:</h2>
        <button class="donate-btn">Donate</button>
        <div class="payments">
          <img src="../assets/pagamentos.svg" alt="Payments" />
          <img src="../assets/mbway.svg" alt="MB Way" />
        </div>
      </section>

      <section class="note">
        <p>* Unfortunately at this time your donation is not tax deductible</p>
        <p>** We are working on providing transparency for the project detailing how the project is funded and how funds are spent. Stay tuned!</p>
        <p>*** The project does not accept any money from hotel owners or operators except when they are paying for data for their own independent research</p>
      </section>
    </main>
    <div class="bg-shape"></div>
  </div>
</template>

<script setup>
import AppHeader from "../components/AppHeader.vue";
</script>

<style scoped>
.page {
  min-height: 100vh;
  position: relative;
  background: #f7fbff;
}

.content {
  max-width: 1100px;
  margin: 0 auto;
  padding: 24px;
  position: relative;
  z-index: 1;
}

.hero h1 {
  font-size: 32px;
  color: #1c2f4c;
  margin-bottom: 10px;
}

.accent {
  color: #d44a2c;
}

.lead {
  max-width: 800px;
  color: #1c2f4c;
  font-size: 18px;
  line-height: 1.5;
}

.hero h2 {
  margin-top: 22px;
  margin-bottom: 12px;
  color: #1c2f4c;
}

.donate-btn {
  background: #2c8a8d;
  color: #fff;
  border: none;
  border-radius: 16px;
  padding: 14px 28px;
  font-weight: 800;
  font-size: 16px;
  cursor: pointer;
  box-shadow: 0 12px 24px rgba(31, 120, 130, 0.28);
}

.payments {
  margin-top: 14px;
  display: flex;
  align-items: center;
  gap: 12px;
}

.payments img {
  height: 30px;
  object-fit: contain;
}

.note {
  margin-top: 30px;
  background: #73b9c5;
  color: #1c2f4c;
  border-radius: 18px;
  padding: 16px 18px;
  box-shadow: 0 14px 28px rgba(29, 89, 99, 0.18);
  max-width: 900px;
}

.note p {
  margin: 6px 0;
  font-weight: 700;
}

.bg-shape {
  position: absolute;
  right: 8%;
  bottom: 6%;
  width: 420px;
  height: 420px;
  background: linear-gradient(135deg, rgba(211, 90, 70, 0.28), rgba(211, 90, 70, 0.16));
  filter: blur(18px);
  opacity: 0.6;
  transform: rotate(3deg);
  border-radius: 32px;
  z-index: 0;
}

@media (max-width: 900px) {
  .hero h1 {
    font-size: 28px;
  }
  .lead {
    font-size: 16px;
  }
  .bg-shape {
    display: none;
  }
}
</style>
