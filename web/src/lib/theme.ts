import { ref, watchEffect } from 'vue'

function saved() {
  try {
    return localStorage.getItem('theme')
  } catch {
    return null
  }
}

export const dark = ref(saved() === 'dark')

watchEffect(() => {
  document.documentElement.classList.toggle('dark', dark.value)
  try {
    localStorage.setItem('theme', dark.value ? 'dark' : 'light')
  } catch {
    // The choice just will not be remembered.
  }
})
