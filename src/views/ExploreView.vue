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
            <p class="text-muted small mb-2 mt-2">
              🌳 {{ site.treesPlanted }} trees planted &nbsp;·&nbsp; 👥
              {{ site.volunteers }} volunteers
            </p>

            <hr class="my-2" />

            <StarRating
              :site-id="site.id"
              :average="ratingsStore.getAverageRating(site.id)"
              :count="ratingsStore.getRatingCount(site.id)"
              :user-rating="currentUserRating(site.id)"
              :clickable="authStore.isAuthenticated"
              @rate="handleRate"
            />
            <div v-if="!authStore.isAuthenticated" class="text-center small text-muted mt-1">
              Login to rate this green space
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="text-center text-muted small mt-4">Aggregated rating feature (BR C.3)</div>
  </div>
</template>

<script setup>
import { useFetchJson } from '../composables/useFetchJson'
import { useRatingsStore } from '../stores/ratings'
import { useAuthStore } from '../stores/auth'
import StarRating from '../components/StarRating.vue'

const { data: greenSpaces, loading, error } = useFetchJson('/data/greenspaces.json')
const ratingsStore = useRatingsStore()
const authStore = useAuthStore()

function currentUserRating(siteId) {
  if (!authStore.isAuthenticated) return null
  return ratingsStore.getUserRating(siteId, authStore.user.id)
}

function handleRate({ siteId, score }) {
  if (!authStore.isAuthenticated) return
  ratingsStore.submitRating(siteId, score, authStore.user.id)
}
</script>
