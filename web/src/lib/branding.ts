import { reactive, watchEffect } from 'vue'
import { api } from './api'

export interface Branding {
  name: string
  logo_url: string | null
}

/** Shown until the server answers. The super admin changes these in System Settings. */
export const branding = reactive<Branding>({ name: 'DailyCare Supermarket', logo_url: null })

export function setBranding(next: Branding) {
  Object.assign(branding, next)
}

export async function loadBranding() {
  try {
    setBranding(await api<Branding>('/branding'))
  } catch {
    // Keep the defaults; the sign-in screen reports connection problems.
  }
}

watchEffect(() => {
  document.title = branding.name
})
