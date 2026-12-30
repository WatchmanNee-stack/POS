<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import BrandMark from '../components/BrandMark.vue'
import { signIn } from '../lib/auth'
import { branding } from '../lib/branding'

const router = useRouter()
const username = ref('')
const password = ref('')
const failure = ref('')
const busy = ref(false)

async function submit() {
  busy.value = true
  failure.value = ''
  try {
    await signIn(username.value.trim(), password.value)
    router.push('/')
  } catch (error) {
    failure.value = (error as Error).message
    password.value = ''
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <main class="grid min-h-dvh place-items-center bg-side p-4">
    <form class="card w-full max-w-sm space-y-4 p-6 md:p-8" @submit.prevent="submit">
      <div class="flex flex-col items-center gap-3 text-center">
        <BrandMark size="size-16" />
        <h1 class="text-2xl font-bold break-words">{{ branding.name }}</h1>
        <p class="text-muted">Sign in to continue</p>
      </div>
      <label class="block">
        <span class="mb-1 block text-sm font-semibold">Username</span>
        <input v-model="username" class="field" autocomplete="username" required autofocus />
      </label>
      <label class="block">
        <span class="mb-1 block text-sm font-semibold">Password</span>
        <input v-model="password" type="password" class="field" autocomplete="current-password" required />
      </label>
      <p v-if="failure" role="alert" class="text-sm text-danger">{{ failure }}</p>
      <button class="btn-primary w-full" :disabled="busy">{{ busy ? 'Signing in…' : 'Sign in' }}</button>
    </form>
  </main>
</template>
