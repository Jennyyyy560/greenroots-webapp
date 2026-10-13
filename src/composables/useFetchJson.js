import { ref } from 'vue'

// Reusable composable: fetch a JSON file and expose reactive data / loading / error states.
export function useFetchJson(url) {
  const data = ref([])
  const loading = ref(true)
  const error = ref(false)

  async function load() {
    loading.value = true
    error.value = false
    try {
      const response = await fetch(url)
      if (!response.ok) throw new Error('Network response was not ok')
      data.value = await response.json()
    } catch (err) {
      console.error(`Failed to load ${url}:`, err)
      error.value = true
    } finally {
      loading.value = false
    }
  }

  load()

  return { data, loading, error }
}
