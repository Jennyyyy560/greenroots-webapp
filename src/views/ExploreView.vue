<template>
  <div class="container py-5">
    <h1 class="text-center text-greenroots mb-4">Explore Our Green Spaces</h1>
    <p class="text-center text-muted mb-5">
      Discover planting sites and greening projects across Melbourne's western suburbs.
    </p>

    <div v-if="loading" class="text-center text-muted">Loading green spaces...</div>
    <div v-else-if="error" class="text-center text-danger">
      Could not load green spaces. Please try again later.
    </div>

    <div v-else class="row">
      <div v-for="site in greenSpaces" :key="site.id" class="col-md-6 col-lg-4 mb-4">
        <div class="card hover-card h-100 shadow-sm border-0">
          <div class="card-body">
            <h5 class="card-title text-greenroots mb-0">{{ site.name }}</h5>
            <p class="text-muted small mb-2">
              <span class="badge bg-greenroots-light me-1">{{ site.type }}</span>
              📍 {{ site.suburb }}
            </p>
            <p class="card-text text-muted small">{{ site.description }}</p>
            <p class="text-muted small mb-0 mt-2">
              🌳 {{ site.treesPlanted }} trees planted &nbsp;·&nbsp; 👥
              {{ site.volunteers }} volunteers
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useFetchJson } from '../composables/useFetchJson'

const { data: greenSpaces, loading, error } = useFetchJson('/data/greenspaces.json')
</script>

<style scoped>
.bg-greenroots-light {
  background-color: #52b788;
  color: white;
}
</style>
