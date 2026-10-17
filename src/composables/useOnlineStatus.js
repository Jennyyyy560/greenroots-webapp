import { ref } from 'vue'

// Shared online/offline state for the whole app (BR F.1 Offline support).
// Created once at module level, so every component reads the same value
// and the window listeners are only added one time.
const isOnline = ref(navigator.onLine)

window.addEventListener('online', () => (isOnline.value = true))
window.addEventListener('offline', () => (isOnline.value = false))

export function useOnlineStatus() {
  return { isOnline }
}
