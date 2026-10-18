<template>
  <div class="container py-5">
    <h1 class="text-greenroots mb-2">Our Impact</h1>
    <p class="lead mb-4">
      Every tree and every volunteer hour across Melbourne's west, updated as our records grow.
      Filter by suburb or year, and click a month to see which trees were planted.
    </p>

    <p v-if="loadError" class="alert alert-warning" role="alert">{{ loadError }}</p>

    <form class="row g-2 align-items-end mb-4" @submit.prevent aria-label="Filter impact data">
      <div class="col-sm-4 col-md-3">
        <label for="suburbFilter" class="form-label small fw-bold">Suburb</label>
        <select id="suburbFilter" v-model="suburb" class="form-select">
          <option value="">All suburbs</option>
          <option v-for="s in SUBURBS" :key="s" :value="s">{{ s }}</option>
        </select>
      </div>
      <div class="col-sm-4 col-md-3">
        <label for="yearFilter" class="form-label small fw-bold">Year</label>
        <select id="yearFilter" v-model="year" class="form-select">
          <option value="">All years</option>
          <option v-for="y in years" :key="y" :value="y">{{ y }}</option>
        </select>
      </div>
      <div class="col-sm-4 col-md-3">
        <button
          type="button"
          class="btn btn-outline-dark w-100"
          :disabled="!suburb && !year"
          @click="resetFilters"
        >
          Reset filters
        </button>
      </div>
    </form>

    <!-- Headline numbers -->
    <div class="row g-3 mb-4" aria-live="polite">
      <div v-for="tile in tiles" :key="tile.label" class="col-6 col-lg-3">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-body text-center">
            <p class="h2 text-greenroots mb-0">{{ tile.value }}</p>
            <p class="small text-muted mb-0">{{ tile.label }}</p>
          </div>
        </div>
      </div>
    </div>

    <div class="row g-4">
      <!-- Chart 1: trees planted per month (click a bar to drill down) -->
      <section class="col-12" aria-labelledby="monthlyTitle">
        <div class="card border-0 shadow-sm">
          <div class="card-body">
            <h2 id="monthlyTitle" class="h5">Trees planted per month</h2>
            <p class="small text-muted">Click a bar to list the trees planted that month.</p>
            <BarChart
              :labels="monthly.labels"
              :values="monthly.values"
              unit="trees"
              :summary="monthlySummary"
              @select="selectMonth"
            />
            <details class="mt-3">
              <summary>Show as table</summary>
              <table class="table table-sm mt-2">
                <caption class="visually-hidden">
                  Trees planted per month
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Month</th>
                    <th scope="col" class="text-end">Trees</th>
                    <th scope="col"><span class="visually-hidden">Details</span></th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(label, i) in monthly.labels" :key="label">
                    <td>{{ label }}</td>
                    <td class="text-end">{{ monthly.values[i] }}</td>
                    <td class="text-end">
                      <button
                        v-if="monthly.values[i]"
                        type="button"
                        class="btn btn-link btn-sm p-0"
                        @click="selectMonth(label)"
                      >
                        View trees
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </details>

            <!-- Drill-down panel -->
            <div v-if="selectedMonth" class="drilldown mt-3 p-3 rounded" aria-live="polite">
              <div class="d-flex justify-content-between align-items-center mb-2">
                <h3 class="h6 mb-0">
                  {{ monthTrees.length }} tree{{ monthTrees.length === 1 ? '' : 's' }} planted in
                  {{ selectedMonth }}
                </h3>
                <button
                  type="button"
                  class="btn-close"
                  aria-label="Close tree list"
                  @click="selectedMonth = ''"
                ></button>
              </div>
              <ul class="list-unstyled small mb-0">
                <li v-for="t in monthTrees" :key="t.id">
                  <strong>{{ t.commonName }}</strong> ({{ t.tag }}) at {{ t.site }} —
                  {{ t.health }}
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <!-- Chart 2: volunteer hours by site -->
      <section class="col-lg-7" aria-labelledby="hoursTitle">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-body">
            <h2 id="hoursTitle" class="h5">Volunteer hours by site</h2>
            <p class="small text-muted">Approved hours only.</p>
            <BarChart
              :labels="hoursBySite.labels"
              :values="hoursBySite.values"
              horizontal
              unit="hours"
              :summary="hoursSummary"
              :height="300"
            />
            <details class="mt-3">
              <summary>Show as table</summary>
              <table class="table table-sm mt-2">
                <caption class="visually-hidden">
                  Approved volunteer hours by site
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Site</th>
                    <th scope="col" class="text-end">Hours</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(label, i) in hoursBySite.labels" :key="label">
                    <td>{{ label }}</td>
                    <td class="text-end">{{ hoursBySite.values[i] }}</td>
                  </tr>
                </tbody>
              </table>
            </details>
          </div>
        </div>
      </section>

      <!-- Chart 3: tree health. Status colours are always paired with a text label -->
      <section class="col-lg-5" aria-labelledby="healthTitle">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-body">
            <h2 id="healthTitle" class="h5">Tree health</h2>
            <p class="small text-muted">Latest check for each tree.</p>
            <BarChart
              :labels="health.labels"
              :values="health.values"
              :colors="health.colors"
              unit="trees"
              :summary="healthSummary"
              :height="220"
            />
            <ul class="list-inline small mt-3 mb-0">
              <li v-for="(label, i) in health.labels" :key="label" class="list-inline-item me-3">
                <span
                  class="swatch"
                  :style="{ background: health.colors[i] }"
                  aria-hidden="true"
                ></span>
                {{ label }}: <strong>{{ health.values[i] }}</strong> ({{
                  percent(health.values[i], filteredTrees.length)
                }})
              </li>
            </ul>
          </div>
        </div>
      </section>

      <!-- Chart 4: live bookings read from Firestore (sessionCounts) through the getSessions
           Cloud Function, so it changes as soon as a volunteer books or cancels -->
      <section class="col-12" aria-labelledby="bookingsTitle">
        <div class="card border-0 shadow-sm">
          <div class="card-body">
            <div class="d-flex justify-content-between align-items-start gap-2">
              <div>
                <h2 id="bookingsTitle" class="h5">Live session bookings</h2>
                <p class="small text-muted mb-2">
                  Spots booked for upcoming volunteer sessions, read live from our Firestore
                  database. Click a bar for details.
                </p>
              </div>
              <button
                type="button"
                class="btn btn-sm btn-outline-dark"
                :disabled="bookingsLoading"
                @click="loadBookings"
              >
                {{ bookingsLoading ? 'Refreshing…' : 'Refresh' }}
              </button>
            </div>

            <p v-if="bookingsError" class="alert alert-warning small" role="alert">
              {{ bookingsError }}
            </p>
            <p v-else-if="!bookingsLoading && !bookings.labels.length" class="text-muted small">
              No upcoming sessions for the selected filters.
            </p>
            <BarChart
              v-else-if="bookings.labels.length"
              :labels="bookings.labels"
              :values="bookings.values"
              horizontal
              unit="spots booked"
              :summary="bookingsSummary"
              :height="Math.max(220, bookings.labels.length * 34)"
              @select="selectSession"
            />
            <p v-if="bookingsUpdated" class="small text-muted mt-2 mb-0">
              Updated {{ bookingsUpdated }}
            </p>

            <details v-if="bookings.labels.length" class="mt-3">
              <summary>Show as table</summary>
              <table class="table table-sm mt-2">
                <caption class="visually-hidden">
                  Spots booked per upcoming session
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Session</th>
                    <th scope="col" class="text-end">Booked</th>
                    <th scope="col" class="text-end">Capacity</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(s, i) in bookings.sessions" :key="s.id">
                    <td>{{ bookings.labels[i] }}</td>
                    <td class="text-end">{{ bookings.values[i] }}</td>
                    <td class="text-end">{{ s.capacity }}</td>
                  </tr>
                </tbody>
              </table>
            </details>

            <!-- Drill-down for the clicked session -->
            <div v-if="selectedSession" class="drilldown mt-3 p-3 rounded" aria-live="polite">
              <div class="d-flex justify-content-between align-items-center">
                <h3 class="h6 mb-1">{{ selectedSession.title }}</h3>
                <button
                  type="button"
                  class="btn-close"
                  aria-label="Close session details"
                  @click="selectedSession = null"
                ></button>
              </div>
              <p class="small mb-1">
                {{ selectedSession.date }}, {{ selectedSession.start }}–{{ selectedSession.end }} ·
                {{ selectedSession.site }}
              </p>
              <p class="small mb-2">
                <strong>{{ selectedSession.capacity - selectedSession.spotsLeft }}</strong> of
                {{ selectedSession.capacity }} spots booked · {{ selectedSession.spotsLeft }} left
              </p>
              <router-link to="/get-involved" class="small">Book a session</router-link>
            </div>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import BarChart from '../components/BarChart.vue'
import { fetchSessions } from '../utils/booking'

const SUBURBS = ['Sunshine', 'Braybrook', 'St Albans', 'Deer Park']
// Status colours (good / fair / poor) — reserved for health
const HEALTH = [
  { label: 'Good', color: '#0ca30c' },
  { label: 'Fair', color: '#fab219' },
  { label: 'Poor', color: '#d03b3b' },
]

const trees = ref([])
const hours = ref([])
const loadError = ref('')
const suburb = ref('')
const year = ref('')
const selectedMonth = ref('')

onMounted(async () => {
  try {
    const [t, h] = await Promise.all([
      fetch('/data/trees.json').then((r) => r.json()),
      fetch('/data/volunteer-hours.json').then((r) => r.json()),
    ])
    trees.value = t
    hours.value = h
  } catch (error) {
    console.error(error)
    loadError.value = 'Could not load impact data. Please try again later.'
  }
})

// ---------- Live bookings from Firestore ----------
// Loaded separately, so the other charts still work if this request fails (e.g. offline)
const liveSessions = ref([])
const bookingsLoading = ref(false)
const bookingsError = ref('')
const bookingsUpdated = ref('')
const selectedSession = ref(null)

async function loadBookings() {
  bookingsLoading.value = true
  bookingsError.value = ''
  try {
    const data = await fetchSessions()
    // Only sessions that haven't started yet
    liveSessions.value = data.sessions.filter((s) => s.status !== 'past')
    bookingsUpdated.value = new Date().toLocaleTimeString('en-AU')
  } catch (error) {
    bookingsError.value = `Could not load live bookings: ${error.message}`
  } finally {
    bookingsLoading.value = false
  }
}
onMounted(loadBookings)

// Volunteer-hour records only store the site, so derive the suburb from the site name
const suburbOfSite = (site) => SUBURBS.find((s) => site.startsWith(s)) || ''

const years = computed(() => {
  const all = trees.value.map((t) => t.plantedDate.slice(0, 4))
  return [...new Set(all)].sort()
})

// Both datasets go through the same filters, so every chart stays in sync
const filteredTrees = computed(() =>
  trees.value.filter(
    (t) =>
      (!suburb.value || t.suburb === suburb.value) &&
      (!year.value || t.plantedDate.startsWith(year.value)),
  ),
)
const filteredHours = computed(() =>
  hours.value.filter(
    (h) =>
      h.status === 'Approved' &&
      (!suburb.value || suburbOfSite(h.site) === suburb.value) &&
      (!year.value || h.date.startsWith(year.value)),
  ),
)

// Close the drill-down when the filters change, since its list may no longer match
watch([suburb, year], () => {
  selectedMonth.value = ''
  selectedSession.value = null
})

function resetFilters() {
  suburb.value = ''
  year.value = ''
}

const monthLabel = (ym) =>
  new Date(`${ym}-01T00:00:00`).toLocaleDateString('en-AU', { month: 'short', year: 'numeric' })

// Every month in the range is included (even with 0 trees) so gaps in planting are visible
const monthly = computed(() => {
  const counts = {}
  filteredTrees.value.forEach((t) => {
    const ym = t.plantedDate.slice(0, 7)
    counts[ym] = (counts[ym] || 0) + 1
  })
  const keys = Object.keys(counts).sort()
  if (!keys.length) return { labels: [], values: [], keys: [] }

  const all = []
  let [y, m] = keys[0].split('-').map(Number)
  const last = keys[keys.length - 1]
  while (true) {
    const ym = `${y}-${String(m).padStart(2, '0')}`
    all.push(ym)
    if (ym === last) break
    m++
    if (m > 12) {
      m = 1
      y++
    }
  }
  return { keys: all, labels: all.map(monthLabel), values: all.map((k) => counts[k] || 0) }
})

const hoursBySite = computed(() => {
  const totals = {}
  filteredHours.value.forEach((h) => (totals[h.site] = (totals[h.site] || 0) + h.hours))
  // Sorted largest first so the chart reads top-to-bottom
  const entries = Object.entries(totals).sort((a, b) => b[1] - a[1])
  return { labels: entries.map((e) => e[0]), values: entries.map((e) => e[1]) }
})

const health = computed(() => ({
  labels: HEALTH.map((h) => h.label),
  colors: HEALTH.map((h) => h.color),
  values: HEALTH.map((h) => filteredTrees.value.filter((t) => t.health === h.label).length),
}))

// Same suburb and year filters as the other charts
const bookings = computed(() => {
  const list = liveSessions.value.filter(
    (s) =>
      (!suburb.value || suburbOfSite(s.site) === suburb.value) &&
      (!year.value || s.date.startsWith(year.value)),
  )
  const short = (d) =>
    new Date(`${d}T00:00:00`).toLocaleDateString('en-AU', { day: 'numeric', month: 'short' })
  return {
    sessions: list,
    labels: list.map((s) => `${short(s.date)} · ${s.title}`),
    values: list.map((s) => s.capacity - s.spotsLeft),
  }
})

function selectSession(label) {
  const i = bookings.value.labels.indexOf(label)
  selectedSession.value = i === -1 ? null : bookings.value.sessions[i]
}

const bookingsSummary = computed(() => {
  const total = bookings.value.values.reduce((a, b) => a + b, 0)
  return `Bar chart of spots booked for ${bookings.value.labels.length} upcoming sessions, ${total} spots booked in total.`
})

const percent = (n, total) => (total ? `${Math.round((n / total) * 100)}%` : '0%')

const tiles = computed(() => [
  { label: 'Trees planted', value: filteredTrees.value.length },
  { label: 'Volunteer hours', value: filteredHours.value.reduce((sum, h) => sum + h.hours, 0) },
  {
    label: 'Trees in good health',
    value: percent(health.value.values[0], filteredTrees.value.length),
  },
  { label: 'Native species', value: new Set(filteredTrees.value.map((t) => t.species)).size },
])

function selectMonth(label) {
  selectedMonth.value = label
}

const monthTrees = computed(() => {
  const i = monthly.value.labels.indexOf(selectedMonth.value)
  if (i === -1) return []
  const key = monthly.value.keys[i]
  return filteredTrees.value.filter((t) => t.plantedDate.startsWith(key))
})

// Text summaries read out by screen readers in place of the canvas
const monthlySummary = computed(() => {
  const v = monthly.value.values
  if (!v.length) return 'No trees planted for the selected filters.'
  const max = Math.max(...v)
  const best = monthly.value.labels[v.indexOf(max)]
  return `Bar chart of trees planted per month from ${monthly.value.labels[0]} to ${monthly.value.labels[v.length - 1]}. Busiest month was ${best} with ${max} trees.`
})
const hoursSummary = computed(() =>
  hoursBySite.value.labels.length
    ? `Bar chart of approved volunteer hours by site. ${hoursBySite.value.labels[0]} has the most with ${hoursBySite.value.values[0]} hours.`
    : 'No volunteer hours for the selected filters.',
)
const healthSummary = computed(
  () =>
    `Bar chart of tree health: ${health.value.labels.map((l, i) => `${l} ${health.value.values[i]}`).join(', ')}.`,
)
</script>

<style scoped>
.drilldown {
  background: #e9f5ee;
  border-left: 4px solid #2d6a4f;
}
.swatch {
  display: inline-block;
  width: 0.75rem;
  height: 0.75rem;
  border-radius: 2px;
  margin-right: 0.25rem;
  vertical-align: middle;
}
details summary {
  cursor: pointer;
  color: #2d6a4f;
}
</style>
