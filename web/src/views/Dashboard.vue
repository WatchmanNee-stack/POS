<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { auth } from '../lib/auth'

const now = ref(new Date())
const timer = setInterval(() => (now.value = new Date()), 15_000)
onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <section class="rounded-2xl bg-[#0b3a2f] p-6 text-white md:p-10">
    <p class="text-2xl font-bold md:text-3xl">Welcome, <span class="text-4xl md:text-6xl">{{ auth.user?.name }}</span></p>
    <p class="mt-4 flex flex-wrap items-baseline gap-3">
      <span class="text-2xl font-bold text-accent">{{ now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) }}</span>
      <span>{{ now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) }}</span>
    </p>
  </section>
  <p class="card mt-4 p-6 text-muted">Sales figures will appear here once the till and sales screens are built.</p>
</template>
