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
          <!-- BR E.4: export the current (filtered + sorted) rows -->
          <template #toolbar="{ filteredRows }">
            <ExportMenu
              :rows="filteredRows"
              :columns="exportColumns"
              title="Tree Inventory"
              file-name="greenroots-tree-inventory"
            />
          </template>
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

  </div>
</template>

<script setup>
import DataTable from '../components/DataTable.vue'
import ExportMenu from '../components/ExportMenu.vue'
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

// Export uses its own column list: species gets its own column and dates are readable
const formatDate = (value) => new Date(value).toLocaleDateString('en-AU')
const exportColumns = [
  { key: 'tag', label: 'Tag', width: 10 },
  { key: 'commonName', label: 'Common name', width: 22 },
  { key: 'species', label: 'Species', width: 26 },
  { key: 'site', label: 'Site', width: 28 },
  { key: 'suburb', label: 'Suburb', width: 14 },
  { key: 'plantedDate', label: 'Planted', format: formatDate, width: 12 },
  { key: 'heightM', label: 'Height (m)', excelValue: (v) => v, width: 11 },
  { key: 'health', label: 'Health', width: 10 },
  { key: 'plantedBy', label: 'Planted by', width: 18 },
]

function healthClass(health) {
  if (health === 'Good') return 'text-bg-success'
  if (health === 'Fair') return 'text-bg-warning'
  return 'text-bg-danger'
}
</script>
