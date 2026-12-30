<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import Sidebar from './Sidebar.vue'
import AppHeader from './AppHeader.vue'
import { auth } from '../lib/auth'
import { branding } from '../lib/branding'
import { useMediaQuery } from '../lib/media'

// Wide: full sidebar. Medium: icons only. Narrow: hidden behind a menu button.
const wide = useMediaQuery('(min-width: 1280px)')
const narrow = useMediaQuery('(max-width: 767px)')

const collapsed = ref(false)
const drawerOpen = ref(false)
const rail = computed(() => !wide.value || collapsed.value)

const route = useRoute()
watch([() => route.path, wide, narrow], () => (drawerOpen.value = false))

const year = new Date().getFullYear()

function toggle() {
  if (wide.value) collapsed.value = !collapsed.value
  else drawerOpen.value = true
}
</script>

<template>
  <div class="flex h-dvh" @keydown.esc="drawerOpen = false">
    <Sidebar v-if="!narrow" :rail="rail" :drawer="false" class="shrink-0" @toggle="toggle" />

    <div v-if="drawerOpen" class="fixed inset-0 z-40 flex" role="dialog" aria-modal="true" aria-label="Menu">
      <Sidebar :rail="false" drawer class="shrink-0" @close="drawerOpen = false" />
      <div class="flex-1 bg-black/50" @click="drawerOpen = false" />
    </div>

    <div class="flex min-w-0 flex-1 flex-col" :inert="drawerOpen">
      <AppHeader :show-menu-button="narrow" @menu="drawerOpen = true" />
      <main class="flex-1 overflow-y-auto p-4 md:p-8"><RouterView /></main>
      <footer class="flex flex-wrap justify-between gap-2 border-t border-line bg-surface px-4 py-2 text-xs text-muted md:px-8">
        <span>© {{ year }} {{ branding.name }}</span>
        <span v-if="auth.user">{{ auth.user.branch }} branch</span>
      </footer>
    </div>
  </div>
</template>
