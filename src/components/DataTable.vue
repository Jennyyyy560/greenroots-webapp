<!--
  Reusable interactive table (BR D.3)
  - Click a column header to sort (asc -> desc -> asc)
  - Global search box searches every searchable column
  - Each column has its own search box (column-level filtering)
  - Pagination with a fixed page size (default 10 rows)
  All the work is done with computed properties, so the pipeline is:
    rows -> filteredRows (global + column search) -> sortedRows -> pagedRows
-->
<template>
  <div class="data-table">
    <!-- Toolbar: global search + result count -->
    <div class="d-flex flex-wrap gap-2 justify-content-between align-items-end mb-3">
      <div class="flex-grow-1" style="max-width: 360px">
        <label :for="`${tableId}-search`" class="form-label small fw-bold mb-1"
          >Search all columns</label
        >
        <input
          :id="`${tableId}-search`"
          v-model="globalSearch"
          type="search"
          class="form-control"
          placeholder="Type to search..."
        />
      </div>
      <div class="d-flex align-items-center gap-2">
        <slot name="toolbar" :filtered-rows="sortedRows" />
        <button
          v-if="hasActiveFilters"
          type="button"
          class="btn btn-outline-secondary btn-sm"
          @click="clearFilters"
        >
          Clear filters
        </button>
      </div>
    </div>

    <div class="table-responsive">
      <table class="table table-hover align-middle mb-0">
        <caption class="visually-hidden">
          {{
            caption
          }}
        </caption>
        <thead>
          <!-- Row 1: sortable column headers -->
          <tr>
            <th
              v-for="col in columns"
              :key="col.key"
              scope="col"
              :aria-sort="ariaSort(col.key)"
              class="text-nowrap"
            >
              <button
                v-if="col.sortable !== false"
                type="button"
                class="sort-btn"
                @click="toggleSort(col.key)"
              >
                {{ col.label }}
                <span class="sort-icon" aria-hidden="true">{{ sortIcon(col.key) }}</span>
              </button>
              <span v-else>{{ col.label }}</span>
            </th>
          </tr>
          <!-- Row 2: one search box per column -->
          <tr class="filter-row">
            <td v-for="col in columns" :key="`f-${col.key}`">
              <input
                v-if="col.searchable !== false"
                v-model="columnSearch[col.key]"
                type="search"
                class="form-control form-control-sm"
                :aria-label="`Filter by ${col.label}`"
                :placeholder="`Filter ${col.label.toLowerCase()}`"
              />
            </td>
          </tr>
        </thead>

        <tbody>
          <tr v-for="row in pagedRows" :key="row[rowKey]">
            <td v-for="col in columns" :key="col.key">
              <!-- Parent can customise a cell with <template #cell-health="{ value }"> -->
              <slot :name="`cell-${col.key}`" :value="row[col.key]" :row="row">
                {{ formatCell(row[col.key], col) }}
              </slot>
            </td>
          </tr>
          <tr v-if="pagedRows.length === 0">
            <td :colspan="columns.length" class="text-center text-muted py-4">
              No records match your search.
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Pagination -->
    <div class="d-flex flex-wrap justify-content-between align-items-center mt-3 gap-2">
      <p class="small text-muted mb-0" aria-live="polite">
        Showing {{ rangeStart }}–{{ rangeEnd }} of {{ sortedRows.length }} records
        <span v-if="sortedRows.length !== rows.length">(filtered from {{ rows.length }})</span>
      </p>

      <nav :aria-label="`${caption} pages`">
        <ul class="pagination pagination-sm mb-0">
          <li class="page-item" :class="{ disabled: currentPage === 1 }">
            <button
              class="page-link"
              :disabled="currentPage === 1"
              @click="goToPage(currentPage - 1)"
            >
              Previous
            </button>
          </li>
          <li
            v-for="page in totalPages"
            :key="page"
            class="page-item"
            :class="{ active: page === currentPage }"
          >
            <button
              class="page-link"
              :aria-current="page === currentPage ? 'page' : null"
              :aria-label="`Page ${page}`"
              @click="goToPage(page)"
            >
              {{ page }}
            </button>
          </li>
          <li class="page-item" :class="{ disabled: currentPage === totalPages }">
            <button
              class="page-link"
              :disabled="currentPage === totalPages"
              @click="goToPage(currentPage + 1)"
            >
              Next
            </button>
          </li>
        </ul>
      </nav>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue'

const props = defineProps({
  columns: { type: Array, required: true },
  rows: { type: Array, required: true },
  rowKey: { type: String, default: 'id' },
  pageSize: { type: Number, default: 10 },
  caption: { type: String, default: 'Data table' },
  defaultSort: { type: Object, default: () => ({ key: null, direction: 'asc' }) },
})

// Unique-ish id so labels work when two tables are on the same page
const tableId = `dt-${Math.random().toString(36).slice(2, 8)}`

const globalSearch = ref('')
const columnSearch = reactive(Object.fromEntries(props.columns.map((c) => [c.key, ''])))
const sortKey = ref(props.defaultSort.key)
const sortDirection = ref(props.defaultSort.direction)
const currentPage = ref(1)

const searchableColumns = computed(() => props.columns.filter((c) => c.searchable !== false))

const normalise = (value) => String(value ?? '').toLowerCase()

const filteredRows = computed(() => {
  const global = normalise(globalSearch.value).trim()

  return props.rows.filter((row) => {
    const matchesGlobal =
      !global || searchableColumns.value.some((col) => normalise(row[col.key]).includes(global))

    const matchesColumns = searchableColumns.value.every((col) => {
      const term = normalise(columnSearch[col.key]).trim()
      return !term || normalise(row[col.key]).includes(term)
    })

    return matchesGlobal && matchesColumns
  })
})

const sortedRows = computed(() => {
  if (!sortKey.value) return filteredRows.value

  const col = props.columns.find((c) => c.key === sortKey.value)
  const dir = sortDirection.value === 'asc' ? 1 : -1

  return [...filteredRows.value].sort((a, b) => {
    const x = a[sortKey.value]
    const y = b[sortKey.value]
    if (col?.type === 'number') return (Number(x) - Number(y)) * dir
    if (col?.type === 'date') return (new Date(x) - new Date(y)) * dir
    return String(x).localeCompare(String(y), undefined, { sensitivity: 'base' }) * dir
  })
})

const totalPages = computed(() => Math.max(1, Math.ceil(sortedRows.value.length / props.pageSize)))

const pagedRows = computed(() => {
  const start = (currentPage.value - 1) * props.pageSize
  return sortedRows.value.slice(start, start + props.pageSize)
})

const rangeStart = computed(() =>
  sortedRows.value.length === 0 ? 0 : (currentPage.value - 1) * props.pageSize + 1,
)
const rangeEnd = computed(() =>
  Math.min(currentPage.value * props.pageSize, sortedRows.value.length),
)

watch([globalSearch, columnSearch], () => {
  currentPage.value = 1
})

const hasActiveFilters = computed(
  () => globalSearch.value !== '' || Object.values(columnSearch).some((v) => v !== ''),
)

function toggleSort(key) {
  if (sortKey.value === key) {
    sortDirection.value = sortDirection.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortKey.value = key
    sortDirection.value = 'asc'
  }
}

function goToPage(page) {
  currentPage.value = Math.min(Math.max(1, page), totalPages.value)
}

function clearFilters() {
  globalSearch.value = ''
  Object.keys(columnSearch).forEach((k) => (columnSearch[k] = ''))
}

function sortIcon(key) {
  if (sortKey.value !== key) return '↕'
  return sortDirection.value === 'asc' ? '▲' : '▼'
}

// Screen readers announce the sort state of the column
function ariaSort(key) {
  if (sortKey.value !== key) return 'none'
  return sortDirection.value === 'asc' ? 'ascending' : 'descending'
}

function formatCell(value, col) {
  if (col.type === 'date' && value) {
    return new Date(value).toLocaleDateString('en-AU', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  }
  return value
}

// Let parent components read the current result
defineExpose({ sortedRows })
</script>

<style scoped>
.sort-btn {
  background: none;
  border: none;
  padding: 0;
  font-weight: 600;
  color: inherit;
  cursor: pointer;
}
.sort-btn:hover {
  color: #2d6a4f;
}
.sort-btn:focus-visible {
  outline: 3px solid #2d6a4f;
  outline-offset: 2px;
  border-radius: 2px;
}
.sort-icon {
  font-size: 0.75em;
  margin-left: 0.25rem;
  color: #6c757d;
}
thead tr:first-child th {
  background-color: #e9f5ee;
  border-bottom: none;
}
.filter-row td {
  background-color: #e9f5ee;
  padding-top: 0;
  min-width: 120px;
}
.page-item.active .page-link {
  background-color: #2d6a4f;
  border-color: #2d6a4f;
}
.page-link {
  color: #2d6a4f;
}
</style>
