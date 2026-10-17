<template>
  <div id="app">
    <!-- BR E.3: first Tab stop lets keyboard users jump past the navigation (WCAG 2.4.1) -->
    <a href="#main-content" class="skip-link" @click.prevent="focusMain">Skip to main content</a>
    <NavBar />
    <OfflineBanner />
    <main id="main-content" ref="mainEl" tabindex="-1">
      <router-view />
    </main>
    <AppFooter />
    <!-- Screen readers hear the new page title after each route change (SPA navigation) -->
    <p class="visually-hidden" aria-live="polite">{{ routeAnnouncement }}</p>
  </div>
</template>

<script setup>
import { ref, nextTick } from 'vue'
import { useRouter, START_LOCATION } from 'vue-router'
import NavBar from './components/NavBar.vue'
import AppFooter from './components/AppFooter.vue'
import OfflineBanner from './components/OfflineBanner.vue'

const router = useRouter()
const mainEl = ref(null)
const routeAnnouncement = ref('')

function focusMain() {
  mainEl.value?.focus()
}

// In a single-page app the browser does not reset focus when the "page" changes,
// so after each in-app navigation we move focus to the main content and announce
// the new page title (WCAG 2.4.3 Focus Order / 4.1.3 Status Messages).
router.afterEach(async (to, from, failure) => {
  if (failure || from === START_LOCATION) return // skip the very first page load
  await nextTick()
  focusMain()
  routeAnnouncement.value = `${document.title} page loaded`
})
</script>

<style scoped>
.skip-link {
  position: absolute;
  left: 1rem;
  top: -100px;
  z-index: 2000;
  background: #1b4332;
  color: #fff;
  padding: 0.5rem 1rem;
  border-radius: 0 0 6px 6px;
  font-weight: 600;
}
.skip-link:focus {
  top: 0;
}
main:focus {
  outline: none;
}
</style>
