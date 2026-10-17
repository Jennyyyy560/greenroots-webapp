<template>
  <!-- role="status" makes screen readers announce the change without moving focus -->
  <div role="status" aria-live="polite">
    <div v-if="!isOnline" class="offline-banner offline">
      <span aria-hidden="true">📴</span>
      You're offline. Pages you've visited still work, but signing up, booking and logging in need a
      connection.
    </div>
    <div v-else-if="showBackOnline" class="offline-banner online">
      <span aria-hidden="true">✅</span> You're back online.
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useOnlineStatus } from '../composables/useOnlineStatus'

const { isOnline } = useOnlineStatus()
const showBackOnline = ref(false)
let timer = null

// Briefly confirm when the connection comes back, then hide the message
watch(isOnline, (online) => {
  clearTimeout(timer)
  showBackOnline.value = online
  if (online) timer = setTimeout(() => (showBackOnline.value = false), 4000)
})
</script>

<style scoped>
.offline-banner {
  padding: 0.6rem 1rem;
  text-align: center;
  font-weight: 500;
  font-size: 0.95rem;
}
.offline {
  background: #fff3cd;
  color: #664d03;
  border-bottom: 1px solid #ffe69c;
}
.online {
  background: #d1e7dd;
  color: #0a3622;
  border-bottom: 1px solid #a3cfbb;
}
</style>
