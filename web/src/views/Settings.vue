<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import BrandMark from '../components/BrandMark.vue'
import { api } from '../lib/api'
import { branding, setBranding, type Branding } from '../lib/branding'

const MAX_BYTES = 1024 * 1024

const name = ref(branding.name)
const file = ref<File | null>(null)
const preview = ref('')
const removeLogo = ref(false)
const failure = ref('')
const saved = ref(false)
const busy = ref(false)
const picker = ref<HTMLInputElement>()

// Branding can arrive after this screen opens.
watch(() => branding.name, (value) => (name.value = value))

const shownLogo = computed(() => preview.value || (removeLogo.value ? '' : branding.logo_url))
const changed = computed(() => name.value.trim() !== branding.name || file.value !== null || removeLogo.value)

function clearFile() {
  if (preview.value) URL.revokeObjectURL(preview.value)
  preview.value = ''
  file.value = null
  if (picker.value) picker.value.value = ''
}
onBeforeUnmount(clearFile)

function choose(event: Event) {
  const next = (event.target as HTMLInputElement).files?.[0]
  clearFile()
  saved.value = false
  failure.value = ''
  if (!next) return
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(next.type)) failure.value = 'Choose a PNG, JPG or WebP image.'
  else if (next.size > MAX_BYTES) failure.value = 'The logo must be 1 MB or smaller.'
  else {
    file.value = next
    preview.value = URL.createObjectURL(next)
    removeLogo.value = false
  }
}

function useDefaultLogo() {
  clearFile()
  removeLogo.value = true
  saved.value = false
}

async function save() {
  busy.value = true
  failure.value = ''
  saved.value = false
  const body = new FormData()
  body.append('name', name.value.trim())
  if (file.value) body.append('logo', file.value)
  if (removeLogo.value) body.append('remove_logo', '1')
  try {
    setBranding(await api<Branding>('/settings/branding', { method: 'POST', body }))
    name.value = branding.name
    clearFile()
    removeLogo.value = false
    saved.value = true
  } catch (error) {
    failure.value = (error as Error).message
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <form class="card max-w-2xl space-y-5 p-6" @submit.prevent="save">
    <h2 class="text-lg font-bold">Business name and logo</h2>
    <label class="block">
      <span class="mb-1 block text-sm font-semibold">Business name</span>
      <input v-model="name" class="field" maxlength="60" required @input="saved = false" />
    </label>

    <fieldset>
      <legend class="mb-2 text-sm font-semibold">Logo</legend>
      <div class="flex flex-wrap items-center gap-4">
        <img v-if="shownLogo" :src="shownLogo" alt="Logo preview" class="size-20 rounded-lg border border-line bg-white object-contain p-1" />
        <BrandMark v-else-if="!branding.logo_url" size="size-20" />
        <span v-else class="grid size-20 place-items-center rounded-lg border border-dashed border-line text-xs text-muted">Default</span>
        <div class="flex flex-wrap gap-2">
          <button type="button" class="btn-outline" @click="picker?.click()">Choose image</button>
          <button v-if="shownLogo" type="button" class="btn-outline" @click="useDefaultLogo">Use default logo</button>
        </div>
        <input ref="picker" type="file" class="sr-only" tabindex="-1" aria-label="Logo file" accept="image/png,image/jpeg,image/webp" @change="choose" />
      </div>
      <p class="mt-2 text-sm text-muted">PNG, JPG or WebP, up to 1 MB. A square image works best.</p>
    </fieldset>

    <p v-if="failure" role="alert" class="text-sm text-danger">{{ failure }}</p>
    <p v-if="saved" role="status" class="text-sm font-semibold text-primary-text">Saved.</p>
    <button class="btn-primary" :disabled="busy || !changed || !name.trim()">{{ busy ? 'Saving…' : 'Save changes' }}</button>
  </form>
</template>
