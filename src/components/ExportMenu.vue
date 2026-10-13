<!--
  Export buttons for a table (BR E.4)
  Exports exactly what the user is looking at: the rows that pass the current
  search/filters, in the current sort order (all pages, not just the visible page).
-->
<template>
  <div class="export-menu" role="group" :aria-label="`Export ${title}`">
    <span class="small text-muted me-1 d-none d-md-inline">Export {{ rows.length }} rows:</span>
    <button
      v-for="format in formats"
      :key="format.id"
      type="button"
      class="btn btn-outline-success btn-sm"
      :disabled="busy || rows.length === 0"
      :aria-label="`Export ${rows.length} ${title} records as ${format.label}`"
      @click="runExport(format)"
    >
      <span aria-hidden="true">{{ format.icon }}</span> {{ format.label }}
    </button>
    <span class="visually-hidden" role="status" aria-live="polite">{{ statusMessage }}</span>
    <div v-if="errorMessage" class="text-danger small w-100" role="alert">{{ errorMessage }}</div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { exportCSV, exportPDF, exportExcel } from '../utils/exporters'

const props = defineProps({
  rows: { type: Array, required: true },
  columns: { type: Array, required: true },
  title: { type: String, required: true }, // e.g. "Tree Inventory"
  fileName: { type: String, required: true }, // e.g. "tree-inventory"
})

const formats = [
  {
    id: 'csv',
    label: 'CSV',
    icon: '📄',
    run: () => exportCSV(props.rows, props.columns, props.fileName),
  },
  {
    id: 'pdf',
    label: 'PDF',
    icon: '🧾',
    run: () => exportPDF(props.rows, props.columns, props.fileName, props.title),
  },
  {
    id: 'xlsx',
    label: 'Excel',
    icon: '📊',
    run: () => exportExcel(props.rows, props.columns, props.fileName),
  },
]

const busy = ref(false)
const statusMessage = ref('')
const errorMessage = ref('')

async function runExport(format) {
  busy.value = true
  errorMessage.value = ''
  statusMessage.value = `Preparing ${format.label} file...`
  try {
    await format.run()
    statusMessage.value = `${format.label} file downloaded.`
  } catch (error) {
    console.error(error)
    errorMessage.value = `Could not create the ${format.label} file. Please try again.`
    statusMessage.value = ''
  } finally {
    busy.value = false
  }
}
</script>

<style scoped>
.export-menu {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.35rem;
}
</style>
