import { createApp } from 'vue'
import '@fontsource-variable/figtree'
import './style.css'
import App from './App.vue'
import { router } from './router'
import { loadBranding } from './lib/branding'

loadBranding()
createApp(App).use(router).mount('#app')
