<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { ChevronDown, ChevronRight, PanelLeftClose, PanelLeftOpen, X } from '@lucide/vue'
import BrandMark from './BrandMark.vue'
import { auth, roleLabel } from '../lib/auth'
import { branding } from '../lib/branding'
import { canAccessNavItem, navGroups, type NavItem } from '../lib/nav'

const props = defineProps<{ rail: boolean; drawer: boolean }>()
defineEmits<{ toggle: []; close: [] }>()

const route = useRoute()
const closed = reactive(new Set<string>())
const submenuOpen = ref(false)

const groups = computed(() => {
  const role = auth.user?.role
  if (!role) return []
  return navGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => canAccessNavItem(role, item)),
    }))
    .filter((group) => group.items.length > 0)
})

const isActive = (item: NavItem) => (item.path === '/' ? route.path === '/' : route.path.startsWith(item.path))

watch(() => route.path, (path) => (submenuOpen.value = path.startsWith('/products')), { immediate: true })

const toggleGroup = (label: string) => (closed.has(label) ? closed.delete(label) : closed.add(label))
</script>

<template>
  <aside class="flex h-full flex-col bg-side text-white" :class="props.rail ? 'w-18' : 'w-64'">
    <div class="flex items-center gap-2 p-3" :class="rail && 'flex-col'">
      <BrandMark />
      <p v-if="!rail" class="min-w-0 flex-1 leading-tight font-bold break-words uppercase">{{ branding.name }}</p>
      <button
        class="grid size-9 shrink-0 place-items-center rounded-lg border border-white/20"
        :aria-label="drawer ? 'Close menu' : rail ? 'Expand menu' : 'Collapse menu'"
        @click="drawer ? $emit('close') : $emit('toggle')"
      >
        <X v-if="drawer" class="size-4" />
        <PanelLeftOpen v-else-if="rail" class="size-4" />
        <PanelLeftClose v-else class="size-4" />
      </button>
    </div>

    <div v-if="!rail && auth.user" class="mx-3 rounded-lg border border-white/20 px-3 py-1.5">
      <p class="text-[11px] tracking-wide text-white/60 uppercase">Current branch</p>
      <p class="font-semibold">{{ auth.user.branch }}</p>
    </div>

    <nav class="flex-1 overflow-y-auto px-3 py-2 [scrollbar-color:rgb(255_255_255/0.25)_transparent] [scrollbar-width:thin]" aria-label="Main">
      <div v-for="group in groups" :key="group.label">
        <button
          v-if="!rail"
          class="flex w-full items-center justify-between px-3 py-2 text-[11px] font-semibold tracking-wide text-white/60 uppercase"
          :aria-expanded="!closed.has(group.label)"
          @click="toggleGroup(group.label)"
        >
          {{ group.label }}
          <ChevronRight v-if="closed.has(group.label)" class="size-3.5" />
          <ChevronDown v-else class="size-3.5" />
        </button>

        <ul v-if="rail || !closed.has(group.label)">
          <li v-for="item in group.items" :key="item.path">
            <div class="flex items-center rounded-lg" :class="isActive(item) ? 'bg-accent font-semibold text-[#10231d]' : 'hover:bg-white/10'">
              <RouterLink :to="item.path" class="flex min-h-9 flex-1 items-center gap-3 px-3 text-sm" :class="rail && 'justify-center'" :title="rail ? item.label : undefined" :aria-label="item.label">
                <component :is="item.icon" class="size-4 shrink-0" />
                <span v-if="!rail">{{ item.label }}</span>
              </RouterLink>
              <button v-if="item.children && !rail" class="grid size-9 place-items-center" :aria-label="`Show ${item.label} pages`" :aria-expanded="submenuOpen" @click="submenuOpen = !submenuOpen">
                <ChevronDown v-if="submenuOpen" class="size-4" />
                <ChevronRight v-else class="size-4" />
              </button>
            </div>
            <ul v-if="item.children && submenuOpen && !rail" class="ml-5 border-l border-white/20 py-1">
              <li v-for="child in item.children" :key="child.path">
                <RouterLink :to="child.path" class="block px-4 py-1.5 text-sm" :class="route.path === child.path ? 'font-semibold text-accent' : 'text-white/80 hover:text-white'">
                  {{ child.label }}
                </RouterLink>
              </li>
            </ul>
          </li>
        </ul>
      </div>
    </nav>

    <div v-if="auth.user" class="m-3 flex items-center gap-3 border-t border-white/15 pt-3" :class="rail && 'justify-center'">
      <span class="grid size-9 shrink-0 place-items-center rounded-full bg-accent font-bold text-[#10231d]">{{ auth.user.name[0] }}</span>
      <div v-if="!rail" class="min-w-0 leading-tight">
        <p class="truncate text-sm font-semibold">{{ auth.user.name }}</p>
        <p class="text-xs text-white/60">{{ roleLabel(auth.user.role) }}</p>
      </div>
    </div>
  </aside>
</template>
