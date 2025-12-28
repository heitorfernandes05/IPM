<template>
  <div style="padding:24px">
    <h1>Temporal Analysis</h1>
    <p>City: {{ city }}</p>
  </div>
</template>

<script setup>
defineProps({ city: String })
</script>
