<template>
  <div class="container py-5">
    <div class="row justify-content-center">
      <div class="col-lg-10">
        <div class="d-flex justify-content-between align-items-center mb-4">
          <h1 class="text-greenroots">Admin Dashboard</h1>
          <button @click="handleLogout" class="btn btn-outline-danger btn-sm">Logout</button>
        </div>

        <div class="card shadow-sm border-0 mb-4">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div style="font-size: 3rem; margin-right: 1rem">🌿</div>
              <div>
                <h5 class="mb-0">Welcome back, {{ authStore.user?.name }}!</h5>
                <p class="text-muted small mb-0">Program Coordinator</p>
              </div>
            </div>
          </div>
        </div>

        <div class="row">
          <div class="col-md-3 col-6 mb-3">
            <div class="card shadow-sm border-0 h-100">
              <div class="card-body text-center">
                <h3 class="text-greenroots">156</h3>
                <p class="text-muted small mb-0">Total Volunteers</p>
              </div>
            </div>
          </div>
          <div class="col-md-3 col-6 mb-3">
            <div class="card shadow-sm border-0 h-100">
              <div class="card-body text-center">
                <h3 class="text-greenroots">2,843</h3>
                <p class="text-muted small mb-0">Trees Planted</p>
              </div>
            </div>
          </div>
          <div class="col-md-3 col-6 mb-3">
            <div class="card shadow-sm border-0 h-100">
              <div class="card-body text-center">
                <h3 class="text-greenroots">12</h3>
                <p class="text-muted small mb-0">Active Sites</p>
              </div>
            </div>
          </div>
          <div class="col-md-3 col-6 mb-3">
            <div class="card shadow-sm border-0 h-100">
              <div class="card-body text-center">
                <h3 class="text-greenroots">4</h3>
                <p class="text-muted small mb-0">Staff Members</p>
              </div>
            </div>
          </div>
        </div>

        <div class="card shadow-sm border-0">
          <div class="card-header bg-greenroots text-white">
            <h6 class="mb-0">Management Tools</h6>
          </div>
          <div class="card-body">
            <div class="row">
              <div class="col-md-4 mb-2">
                <div class="border rounded p-3 text-center h-100 hover-card">
                  <div style="font-size: 2rem">📋</div>
                  <strong>Site Reports</strong>
                  <p class="text-muted small mb-0">View planting site data</p>
                </div>
              </div>
              <div class="col-md-4 mb-2">
                <div class="border rounded p-3 text-center h-100 hover-card">
                  <div style="font-size: 2rem">👥</div>
                  <strong>Volunteer Records</strong>
                  <p class="text-muted small mb-0">Manage volunteer hours</p>
                </div>
              </div>
              <div class="col-md-4 mb-2">
                <div class="border rounded p-3 text-center h-100 hover-card">
                  <div style="font-size: 2rem">📊</div>
                  <strong>Grant Reports</strong>
                  <p class="text-muted small mb-0">Export data for funding</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="text-center text-muted small mt-4">
          Role-based view: Admin Dashboard (BR C.2)
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useAuthStore } from '../stores/auth'
import { useRouter } from 'vue-router'

const authStore = useAuthStore()
const router = useRouter()

onMounted(() => {
  if (!authStore.isAuthenticated) {
    router.push('/account')
  } else if (authStore.user?.role !== 'admin') {
    router.push('/volunteer-dashboard')
  }
})

function handleLogout() {
  authStore.logout()
  router.push('/account')
}
</script>
