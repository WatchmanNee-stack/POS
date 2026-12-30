<script setup lang="ts">
import { ref, type Component } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Bell, ChevronDown, LogOut, Menu, Moon, Sun } from '@lucide/vue'
import { auth, roleLabel, signOut } from '../lib/auth'
import { dark } from '../lib/theme'

defineProps<{ showMenuButton: boolean }>()
defineEmits<{ menu: [] }>()

const route = useRoute()
const router = useRouter()
const open = ref(false)
const failure = ref('')

async function leave() {
  try {
    await signOut()
    router.push('/sign-in')
  } catch (error) {
    failure.value = (error as Error).message
  }
}
</script>

<template>
  <header class="flex items-center gap-3 border-b border-line bg-surface px-4 py-3 md:px-8">
    <button v-if="showMenuButton" class="btn-outline size-11 px-0" aria-label="Open menu" @click="$emit('menu')"><Menu class="size-5" /></button>
    <span class="hidden size-11 shrink-0 place-items-center rounded-lg bg-tile text-primary-text sm:grid">
      <component :is="route.meta.icon as Component" class="size-5" />
    </span>
    <div class="min-w-0 flex-1">
      <h1 class="truncate text-xl font-bold md:text-2xl">{{ route.meta.title }}</h1>
      <p class="truncate text-sm text-muted">{{ route.meta.subtitle }}</p>
    </div>

    <RouterLink to="/notifications" class="btn-outline hidden size-11 px-0 sm:inline-flex" aria-label="Notifications"><Bell class="size-5" /></RouterLink>
    <button class="btn-outline size-11 px-0" :aria-label="dark ? 'Use light theme' : 'Use dark theme'" @click="dark = !dark">
      <Sun v-if="dark" class="size-5" />
      <Moon v-else class="size-5" />
    </button>

    <div v-if="auth.user" class="relative" @keydown.esc="open = false">
      <button class="flex min-h-11 items-center gap-2" aria-label="Account menu" :aria-expanded="open" @click="open = !open">
        <span class="grid size-10 place-items-center rounded-full bg-accent font-bold text-[#10231d]">{{ auth.user.name[0] }}</span>
        <span class="hidden font-semibold md:inline">{{ auth.user.name }}</span>
        <ChevronDown class="hidden size-4 md:block" />
      </button>
      <template v-if="open">
        <div class="fixed inset-0 z-20" @click="open = false" />
        <div class="card absolute right-0 z-30 mt-2 w-56 p-2 shadow-lg">
          <p class="px-3 py-2 text-sm text-muted">{{ auth.user.name }}, {{ roleLabel(auth.user.role) }}</p>
          <hr class="my-1 border-line" />
          <RouterLink to="/profile" class="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 hover:bg-page">
            <span class="size-4">👤</span> My Profile
          </RouterLink>
          <RouterLink to="/settings" class="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 hover:bg-page">
            <span class="size-4">⚙️</span> Settings
          </RouterLink>
          <button class="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-danger hover:bg-page font-bold" @click="leave">
            <LogOut class="size-4" /> Sign out
          </button>
          <p v-if="failure" role="alert" class="px-3 py-1 text-sm text-danger">{{ failure }}</p>
        </div>
      </template>
    </div>
  </header>
</template>
