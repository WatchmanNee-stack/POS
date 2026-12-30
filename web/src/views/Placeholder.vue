<script setup lang="ts">
import { useRoute } from 'vue-router'
const route = useRoute()
</script>

<template>
  <p class="card p-8 text-center text-muted">{{ route.meta.title }} has not been built yet.</p>
</template>
