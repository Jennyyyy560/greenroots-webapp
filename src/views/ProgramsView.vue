<template>
  <div class="container py-5">
    <h1 class="text-center text-greenroots mb-4">Our Programs</h1>
    <p class="text-center text-muted mb-5">
      Explore our urban greening and biodiversity initiatives across Melbourne's western suburbs.
    </p>

    <div v-if="loading" class="text-center text-muted">Loading programs...</div>
    <div v-else-if="error" class="text-center text-danger">
      Could not load programs. Please try again later.
    </div>

    <div v-else class="row">
      <div v-for="program in programs" :key="program.id" class="col-lg-4 col-md-6 mb-4">
        <div class="card hover-card h-100 shadow-sm border-0">
          <div class="card-body">
            <div class="text-center mb-3">
              <span style="font-size: 3rem">{{ program.icon }}</span>
            </div>
            <h2 class="h5 card-title text-greenroots text-center">
              {{ program.title }}
            </h2>
            <p class="card-text text-muted">{{ program.description }}</p>
            <div class="d-flex justify-content-between align-items-center mt-3">
              <span class="badge bg-greenroots">{{ program.status }}</span>
              <small class="text-muted">{{ program.locations }}</small>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useFetchJson } from '../composables/useFetchJson'

const { data: programs, loading, error } = useFetchJson('/data/programs.json')
</script>

<style scoped>
.badge {
  font-weight: 500;
}
</style>
