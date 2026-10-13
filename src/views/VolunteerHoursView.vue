<template>
  <div class="container py-5">
    <nav aria-label="breadcrumb">
      <ol class="breadcrumb small">
        <li class="breadcrumb-item">
          <router-link to="/admin-dashboard">Admin Dashboard</router-link>
        </li>
        <li class="breadcrumb-item active" aria-current="page">Volunteer Hours</li>
      </ol>
    </nav>

    <h1 class="text-greenroots mb-1">Volunteer Hours</h1>
    <p class="text-muted mb-4">Logged volunteer shifts across all planting sites.</p>

    <div v-if="loading" class="text-muted" role="status">Loading volunteer hours...</div>
    <div v-else-if="error" class="alert alert-danger" role="alert">
      Could not load volunteer hours. Please try again later.
    </div>

    <template v-else>
      <div class="row mb-3">
        <div class="col-sm-4 mb-2">
          <div class="card border-0 shadow-sm text-center">
            <div class="card-body py-3">
              <p class="h4 text-greenroots mb-0">{{ totalHours }}</p>
              <p class="small text-muted mb-0">Total hours logged</p>
            </div>
          </div>
        </div>
        <div class="col-sm-4 mb-2">
          <div class="card border-0 shadow-sm text-center">
            <div class="card-body py-3">
              <p class="h4 text-greenroots mb-0">{{ uniqueVolunteers }}</p>
              <p class="small text-muted mb-0">Volunteers</p>
            </div>
          </div>
        </div>
        <div class="col-sm-4 mb-2">
          <div class="card border-0 shadow-sm text-center">
            <div class="card-body py-3">
              <p class="h4 text-greenroots mb-0">{{ pendingCount }}</p>
              <p class="small text-muted mb-0">Shifts pending approval</p>
            </div>
          </div>
        </div>
      </div>

      <div class="card shadow-sm border-0">
        <div class="card-body">
          <DataTable
            :columns="columns"
            :rows="records"
            caption="Volunteer hours"
            :default-sort="{ key: 'date', direction: 'desc' }"
          >
            <template #cell-volunteer="{ value, row }">
              <strong>{{ value }}</strong>
              <div class="small text-muted">{{ row.email }}</div>
            </template>
            <template #cell-status="{ value }">
              <span
                class="badge"
                :class="value === 'Approved' ? 'text-bg-success' : 'text-bg-secondary'"
              >
                {{ value }}
              </span>
            </template>
          </DataTable>
        </div>
      </div>
    </template>

    <p class="text-center text-muted small mt-4">Interactive table #2 (BR D.3)</p>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import DataTable from '../components/DataTable.vue'
import { useFetchJson } from '../composables/useFetchJson'

const { data: records, loading, error } = useFetchJson('/data/volunteer-hours.json')

const columns = [
  { key: 'volunteer', label: 'Volunteer' },
  { key: 'activity', label: 'Activity' },
  { key: 'site', label: 'Site' },
  { key: 'date', label: 'Date', type: 'date' },
  { key: 'hours', label: 'Hours', type: 'number' },
  { key: 'status', label: 'Status' },
]

const totalHours = computed(() => records.value.reduce((sum, r) => sum + r.hours, 0))
const uniqueVolunteers = computed(() => new Set(records.value.map((r) => r.email)).size)
const pendingCount = computed(() => records.value.filter((r) => r.status === 'Pending').length)
</script>
