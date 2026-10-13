<template>
  <div class="container py-5">
    <nav aria-label="breadcrumb">
      <ol class="breadcrumb small">
        <li class="breadcrumb-item">
          <router-link to="/admin-dashboard">Admin Dashboard</router-link>
        </li>
        <li class="breadcrumb-item active" aria-current="page">Tree Inventory</li>
      </ol>
    </nav>

    <h1 class="text-greenroots mb-1">Tree Inventory</h1>
    <p class="text-muted mb-4">
      Every tree planted by GreenRoots volunteers. Click a heading to sort, or filter any column.
    </p>

    <div v-if="loading" class="text-muted" role="status">Loading tree records...</div>
    <div v-else-if="error" class="alert alert-danger" role="alert">
      Could not load tree records. Please try again later.
    </div>

    <div v-else class="card shadow-sm border-0">
      <div class="card-body">
        <DataTable
          :columns="columns"
          :rows="trees"
          caption="Tree inventory"
          :default-sort="{ key: 'plantedDate', direction: 'desc' }"
        >
          <template #cell-commonName="{ value, row }">
            <strong>{{ value }}</strong>
            <div class="small text-muted fst-italic">{{ row.species }}</div>
          </template>
          <template #cell-heightM="{ value }">{{ value }} m</template>
          <template #cell-health="{ value }">
            <span class="badge" :class="healthClass(value)">{{ value }}</span>
          </template>
        </DataTable>
      </div>
    </div>

    <p class="text-center text-muted small mt-4">Interactive table #1 (BR D.3)</p>
  </div>
</template>

<script setup>
import DataTable from '../components/DataTable.vue'
import { useFetchJson } from '../composables/useFetchJson'

const { data: trees, loading, error } = useFetchJson('/data/trees.json')

const columns = [
  { key: 'tag', label: 'Tag' },
  { key: 'commonName', label: 'Tree' },
  { key: 'site', label: 'Site' },
  { key: 'suburb', label: 'Suburb' },
  { key: 'plantedDate', label: 'Planted', type: 'date' },
  { key: 'heightM', label: 'Height', type: 'number' },
  { key: 'health', label: 'Health' },
  { key: 'plantedBy', label: 'Planted by' },
]

function healthClass(health) {
  if (health === 'Good') return 'text-bg-success'
  if (health === 'Fair') return 'text-bg-warning'
  return 'text-bg-danger'
}
</script>
