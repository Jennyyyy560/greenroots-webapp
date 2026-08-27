<template>
  <div class="container py-5">
    <h1 class="text-center text-greenroots mb-4">Explore Our Green Spaces</h1>
    <p class="text-center text-muted mb-5">
      Discover planting sites and greening projects across Melbourne's western suburbs.
    </p>

    <div class="row">
      <div v-for="site in greenSpaces" :key="site.id" class="col-md-6 col-lg-4 mb-4">
        <div class="card hover-card h-100 shadow-sm border-0">
          <div class="card-body">
            <div class="d-flex justify-content-between align-items-start">
              <h5 class="card-title text-greenroots">{{ site.name }}</h5>
              <span class="badge bg-greenroots-light">{{ site.type }}</span>
            </div>
            <p class="card-text text-muted small">{{ site.suburb }}</p>
            <p class="card-text">{{ site.description }}</p>
            <div class="mt-2">
              <span class="badge bg-secondary me-1">🌳 {{ site.treesPlanted }}</span>
              <span class="badge bg-secondary">👥 {{ site.volunteers }}</span>
            </div>
            <div class="mt-3">
              <span
                v-for="(feature, index) in site.features"
                :key="index"
                class="badge bg-light text-dark me-1"
              >
                {{ feature }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="text-center text-muted small mt-4">
      Data dynamically fetched from internal data structure (BR B.2)
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const greenSpaces = ref([])
const loading = ref(true)
const error = ref(false)

onMounted(async () => {
  try {
    const response = await fetch('/data/greenspaces.json')
    if (!response.ok) throw new Error('Network response was not ok')
    greenSpaces.value = await response.json()
  } catch (err) {
    console.error('Failed to load green spaces:', err)
    error.value = true
  } finally {
    loading.value = false
  }
})
</script>
