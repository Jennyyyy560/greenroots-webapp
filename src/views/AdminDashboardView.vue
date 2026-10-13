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
              <div style="font-size: 3rem; margin-right: 1rem" aria-hidden="true">🌿</div>
              <div>
                <h2 class="h5 mb-0">Welcome back, {{ authStore.user?.name }}!</h2>
                <p class="text-muted small mb-0">Program Coordinator</p>
              </div>
            </div>
          </div>
        </div>

        <div class="d-flex justify-content-between align-items-center mb-2">
          <h2 class="h6 text-muted mb-0">Community overview</h2>
          <button
            class="btn btn-link btn-sm text-greenroots p-0"
            :disabled="statsLoading"
            @click="loadStats"
          >
            {{ statsLoading ? 'Refreshing...' : 'Refresh' }}
          </button>
        </div>
        <div v-if="statsError" class="alert alert-warning small" role="alert">{{ statsError }}</div>
        <div class="row" aria-live="polite">
          <div v-for="card in statCards" :key="card.label" class="col-md-3 col-6 mb-3">
            <div class="card shadow-sm border-0 h-100">
              <div class="card-body text-center">
                <p class="h3 text-greenroots mb-1">{{ statsLoading ? '…' : card.value }}</p>
                <p class="text-muted small mb-0">{{ card.label }}</p>
              </div>
            </div>
          </div>
        </div>
        <p v-if="stats?.generatedAt" class="text-muted small">
          Calculated on the server at {{ new Date(stats.generatedAt).toLocaleTimeString() }}
        </p>

        <div class="card shadow-sm border-0 mb-4">
          <div class="card-header bg-greenroots text-white">
            <h2 class="h6 mb-0">Management Tools</h2>
          </div>
          <div class="card-body">
            <div class="row">
              <div class="col-md-4 mb-2">
                <router-link
                  to="/admin/tree-inventory"
                  class="tool-link border rounded p-3 text-center h-100 hover-card d-block"
                >
                  <div style="font-size: 2rem" aria-hidden="true">🌳</div>
                  <strong>Tree Inventory</strong>
                  <p class="text-muted small mb-0">Search, sort and page every planted tree</p>
                </router-link>
              </div>
              <div class="col-md-4 mb-2">
                <router-link
                  to="/admin/volunteer-hours"
                  class="tool-link border rounded p-3 text-center h-100 hover-card d-block"
                >
                  <div style="font-size: 2rem" aria-hidden="true">👥</div>
                  <strong>Volunteer Hours</strong>
                  <p class="text-muted small mb-0">Review logged volunteer shifts</p>
                </router-link>
              </div>
              <div class="col-md-4 mb-2">
                <router-link
                  to="/admin/tree-inventory"
                  class="tool-link border rounded p-3 text-center h-100 hover-card d-block"
                >
                  <div style="font-size: 2rem" aria-hidden="true">📊</div>
                  <strong>Grant Reports</strong>
                  <p class="text-muted small mb-0">Export tables as CSV, PDF or Excel</p>
                </router-link>
              </div>
            </div>
          </div>
        </div>

        <div class="card shadow-sm border-0">
          <div class="card-header bg-greenroots text-white">
            <h2 class="h6 mb-0">Manage User Roles</h2>
          </div>
          <div class="card-body">
            <form class="row g-2 align-items-end" @submit.prevent="handleRoleChange" novalidate>
              <div class="col-md-6">
                <label for="roleEmail" class="form-label small fw-bold">User email</label>
                <input
                  id="roleEmail"
                  v-model="roleForm.email"
                  type="email"
                  class="form-control"
                  :class="{ 'is-invalid': roleFormError }"
                  placeholder="volunteer@example.com"
                />
              </div>
              <div class="col-md-3">
                <label for="roleSelect" class="form-label small fw-bold">New role</label>
                <select id="roleSelect" v-model="roleForm.role" class="form-select">
                  <option value="volunteer">Volunteer</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div class="col-md-3 d-grid">
                <button type="submit" class="btn btn-greenroots" :disabled="roleSaving">
                  {{ roleSaving ? 'Saving...' : 'Update role' }}
                </button>
              </div>
            </form>
            <div v-if="roleFormError" class="text-danger small mt-2" role="alert">
              {{ roleFormError }}
            </div>
            <div v-if="roleMessage" class="text-success small mt-2" role="status">
              {{ roleMessage }}
            </div>
          </div>
        </div>

      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { httpsCallable } from 'firebase/functions'
import { functions } from '../firebase/config'
import { useAuthStore } from '../stores/auth'
import { isValidEmail } from '../utils/validators'

const authStore = useAuthStore()
const router = useRouter()

const stats = ref(null)
const statsLoading = ref(false)
const statsError = ref('')

const statCards = computed(() => [
  { label: 'Registered Users', value: stats.value?.totalUsers ?? '—' },
  { label: 'Volunteers', value: stats.value?.volunteers ?? '—' },
  { label: 'New (last 30 days)', value: stats.value?.newLast30Days ?? '—' },
  { label: 'Google Sign-ins', value: stats.value?.googleSignIns ?? '—' },
])

// Calls the getImpactStats Cloud Function. Statistics are computed on the server,
// so the browser never downloads other users' personal data.
async function loadStats() {
  statsLoading.value = true
  statsError.value = ''
  try {
    const getImpactStats = httpsCallable(functions, 'getImpactStats')
    const result = await getImpactStats()
    stats.value = result.data
  } catch (error) {
    console.error(error)
    statsError.value = 'Could not load statistics from the server. Is the Cloud Function deployed?'
  } finally {
    statsLoading.value = false
  }
}

const roleForm = reactive({ email: '', role: 'admin' })
const roleSaving = ref(false)
const roleFormError = ref('')
const roleMessage = ref('')

// Calls the setUserRole Cloud Function. Roles can only change on the server because
// Firestore rules stop users from editing the 'role' field themselves.
async function handleRoleChange() {
  roleMessage.value = ''
  roleFormError.value = ''
  if (!isValidEmail(roleForm.email)) {
    roleFormError.value = 'Please enter a valid email address'
    return
  }

  roleSaving.value = true
  try {
    const setUserRole = httpsCallable(functions, 'setUserRole')
    const result = await setUserRole({ email: roleForm.email, role: roleForm.role })
    roleMessage.value = `${result.data.email} is now ${result.data.role === 'admin' ? 'an admin' : 'a volunteer'}.`
    roleForm.email = ''
    loadStats()
  } catch (error) {
    roleFormError.value = error.message || 'Could not update role'
  } finally {
    roleSaving.value = false
  }
}

onMounted(loadStats)

async function handleLogout() {
  await authStore.logout()
  router.push('/account')
}
</script>

<style scoped>
.tool-link {
  color: inherit;
  text-decoration: none;
}
.tool-link:focus-visible {
  outline: 3px solid #2d6a4f;
  outline-offset: 2px;
}
</style>
