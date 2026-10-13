import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import { useAuthStore } from './stores/auth'
import { useRatingsStore } from './stores/ratings'

import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap/dist/js/bootstrap.bundle.min.js'
import './assets/main.css'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)

// Load saved ratings from localStorage
const ratingsStore = useRatingsStore()
ratingsStore.initRatings()

// Wait for Firebase to restore the logged-in session before the router runs its guards
const authStore = useAuthStore()
authStore.init().then(() => {
  app.use(router)
  app.mount('#app')
})
