<script setup lang="ts">
import { computed } from 'vue'
import { roleLabel, type User } from '../lib/auth'
import { canAccessPath, navGroups } from '../lib/nav'

interface DemoUser {
  name: string
  username: string
  role: User['role']
  branch: string
}

const demoUsers: DemoUser[] = [
  { name: 'Josh', username: 'josh', role: 'super_admin', branch: 'Accra Central' },
  { name: 'Branch Manager', username: 'branchmanager', role: 'branch_manager', branch: 'Accra Central' },
  { name: 'Supervisor', username: 'supervisor', role: 'supervisor', branch: 'Accra Central' },
  { name: 'Pharmacist', username: 'pharmacist', role: 'pharmacist', branch: 'Accra Central' },
  { name: 'Ama', username: 'ama', role: 'cashier', branch: 'Accra Central' },
]

const accessByUser = computed(() =>
  demoUsers.map((user) => ({
    ...user,
    groups: navGroups.map((group) => ({
      label: group.label,
      items: group.items.flatMap((item) => [
        { label: item.label, path: item.path, allowed: canAccessPath(user.role, item.path) },
        ...(item.children ?? []).filter((child) => child.path !== item.path).map((child) => ({
          label: child.label,
          path: child.path,
          allowed: canAccessPath(user.role, child.path),
        })),
      ]),
    })),
  })),
)
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-2xl font-bold">Users & Permissions</h1>
      <p class="mt-1 text-muted">See which demo users can open each frontend page.</p>
    </div>

    <div class="rounded-lg border border-line bg-surface px-4 py-3 text-sm text-muted">
      Demo-only view: these users come from the temporary mock server. A live backend user list and permission API have not been added yet.
    </div>

    <section v-for="user in accessByUser" :key="user.username" class="card overflow-hidden">
      <div class="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
        <div>
          <h2 class="font-semibold">{{ user.name }}</h2>
          <p class="text-sm text-muted">@{{ user.username }} · {{ user.branch }}</p>
        </div>
        <span class="rounded-full bg-accent/15 px-3 py-1 text-sm font-semibold text-primary-text">{{ roleLabel(user.role) }}</span>
      </div>

      <div class="grid gap-5 p-5 md:grid-cols-2 xl:grid-cols-3">
        <div v-for="group in user.groups" :key="group.label">
          <h3 class="mb-2 text-xs font-semibold tracking-wide text-muted uppercase">{{ group.label }}</h3>
          <ul class="space-y-1 text-sm">
            <li v-for="item in group.items" :key="item.path" class="flex items-center gap-2">
              <span
                class="grid size-4 place-items-center rounded-full text-xs"
                :class="item.allowed ? 'bg-accent/20 text-primary-text' : 'bg-line text-muted'"
              >
                {{ item.allowed ? '✓' : '×' }}
              </span>
              {{ item.label }}
              <span class="ml-auto text-xs font-semibold" :class="item.allowed ? 'text-primary-text' : 'text-muted'">
                {{ item.allowed ? 'Yes' : 'No' }}
              </span>
            </li>
          </ul>
        </div>
      </div>
    </section>
  </div>
</template>
