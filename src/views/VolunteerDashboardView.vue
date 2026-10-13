<template>
  <div class="container py-5">
    <div class="row justify-content-center">
      <div class="col-lg-8">
        <div class="d-flex justify-content-between align-items-center mb-4">
          <h1 class="text-greenroots">Volunteer Dashboard</h1>
          <button @click="handleLogout" class="btn btn-outline-danger btn-sm">Logout</button>
        </div>

        <div class="card shadow-sm border-0 mb-4">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div style="font-size: 3rem; margin-right: 1rem">🌱</div>
              <div>
                <h2 class="h5 mb-0">Welcome, {{ authStore.user?.name }}!</h2>
                <p class="text-muted small mb-0">Volunteer since 2026</p>
              </div>
            </div>
          </div>
        </div>

        <div class="row">
          <div class="col-md-6 mb-3">
            <div class="card shadow-sm border-0 h-100">
              <div class="card-body text-center">
                <p class="h3 text-greenroots mb-1">12</p>
                <p class="text-muted mb-0">Events Attended</p>
              </div>
            </div>
          </div>
          <div class="col-md-6 mb-3">
            <div class="card shadow-sm border-0 h-100">
              <div class="card-body text-center">
                <p class="h3 text-greenroots mb-1">86</p>
                <p class="text-muted mb-0">Trees Planted</p>
              </div>
            </div>
          </div>
        </div>

        <div class="card shadow-sm border-0">
          <div class="card-header bg-greenroots text-white">
            <h2 class="h6 mb-0">Upcoming Events</h2>
          </div>
          <div class="card-body">
            <div class="d-flex justify-content-between align-items-center py-2 border-bottom">
              <div>
                <strong>Tree Planting Day</strong>
                <p class="text-muted small mb-0">Sunshine Park</p>
              </div>
              <span class="badge bg-greenroots-light">This Saturday</span>
            </div>
            <div class="d-flex justify-content-between align-items-center py-2 border-bottom">
              <div>
                <strong>Community Nursery Workshop</strong>
                <p class="text-muted small mb-0">Braybrook</p>
              </div>
              <span class="badge bg-greenroots-light">Next Week</span>
            </div>
            <div class="d-flex justify-content-between align-items-center py-2">
              <div>
                <strong>Biodiversity Survey</strong>
                <p class="text-muted small mb-0">St Albans</p>
              </div>
              <span class="badge bg-secondary">TBD</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  </div>
</template>

<script setup>
import { useAuthStore } from '../stores/auth'
import { useRouter } from 'vue-router'

const authStore = useAuthStore()
const router = useRouter()

async function handleLogout() {
  await authStore.logout()
  router.push('/account')
}
</script>
