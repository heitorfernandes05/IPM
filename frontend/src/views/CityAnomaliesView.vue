<template>
  <div style="padding:24px">
    <h1>Anomalies (City)</h1>
    <p>City: {{ city }}</p>
  </div>
</template>

<script setup>
defineProps({ city: String })
</script>
