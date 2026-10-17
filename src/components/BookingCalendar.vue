<template>
  <div class="card shadow-sm border-0">
    <div class="card-header bg-greenroots text-white">
      <h2 class="h5 mb-0"><span aria-hidden="true">📅</span> Book a Volunteer Session</h2>
    </div>
    <div class="card-body">
      <p class="text-muted small">
        Pick a highlighted date to see its sessions. You can't book two sessions that overlap, and
        each session has a limited number of spots.
      </p>

      <p v-if="!isOnline" class="alert alert-warning small">
        You're offline. Booking and cancelling are paused until you reconnect.
      </p>
      <p v-else-if="loadError" class="alert alert-warning small" role="alert">{{ loadError }}</p>

      <!-- Signed-in users see their upcoming bookings first -->
      <div v-if="myBookings.length" class="my-bookings p-3 rounded mb-3">
        <h3 class="h6">Your upcoming sessions</h3>
        <ul class="list-unstyled small mb-0">
          <li v-for="s in myBookings" :key="s.id">
            <span aria-hidden="true">✅</span> {{ formatDate(s.date) }}, {{ s.start }}–{{ s.end }} ·
            {{ s.title }} at {{ s.site }}
          </li>
        </ul>
      </div>

      <div v-if="!loadError" class="row g-4">
        <!-- Month grid -->
        <div class="col-md-6">
          <div class="d-flex justify-content-between align-items-center mb-2">
            <button
              type="button"
              class="btn btn-sm btn-outline-dark"
              :disabled="!canGoBack"
              aria-label="Previous month"
              @click="changeMonth(-1)"
            >
              ‹
            </button>
            <h3 class="h6 mb-0" aria-live="polite">{{ monthTitle }}</h3>
            <button
              type="button"
              class="btn btn-sm btn-outline-dark"
              :disabled="!canGoForward"
              aria-label="Next month"
              @click="changeMonth(1)"
            >
              ›
            </button>
          </div>

          <table class="calendar w-100" :aria-label="`Session calendar, ${monthTitle}`">
            <thead>
              <tr>
                <th v-for="d in WEEKDAYS" :key="d.short" scope="col">
                  <abbr :title="d.long">{{ d.short }}</abbr>
                </th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(week, w) in weeks" :key="w">
                <td v-for="(day, i) in week" :key="i">
                  <template v-if="day">
                    <!-- Only days with sessions are buttons, so Tab skips empty days -->
                    <button
                      v-if="sessionsOn(day).length"
                      type="button"
                      class="day has-sessions"
                      :class="{
                        selected: day === selectedDate,
                        today: day === todayStr,
                        'all-past': sessionsOn(day).every((s) => s.status === 'past'),
                        mine: sessionsOn(day).some((s) => s.status === 'booked'),
                      }"
                      :aria-pressed="day === selectedDate"
                      :aria-label="dayLabel(day)"
                      @click="selectedDate = day"
                    >
                      {{ Number(day.slice(8)) }}
                      <span class="dot" aria-hidden="true"></span>
                    </button>
                    <span v-else class="day" :class="{ today: day === todayStr }">
                      {{ Number(day.slice(8)) }}
                    </span>
                  </template>
                </td>
              </tr>
            </tbody>
          </table>
          <p class="small text-muted mt-2 mb-0">
            <span class="legend-dot" aria-hidden="true"></span> Sessions available ·
            <span class="legend-mine" aria-hidden="true"></span> You're booked
          </p>
        </div>

        <!-- Sessions on the selected day -->
        <div class="col-md-6">
          <p v-if="loading" class="text-muted">Loading sessions…</p>
          <template v-else-if="selectedDate">
            <h3 class="h6">{{ formatDate(selectedDate, true) }}</h3>
            <ul class="list-unstyled mb-0">
              <li
                v-for="s in sessionsOn(selectedDate)"
                :key="s.id"
                class="session p-3 mb-2 rounded"
              >
                <div class="d-flex justify-content-between align-items-start gap-2">
                  <div>
                    <strong>{{ s.title }}</strong>
                    <div class="small text-muted">{{ s.start }}–{{ s.end }} · {{ s.site }}</div>
                    <div class="small">
                      {{ s.spotsLeft }} of {{ s.capacity }} spot{{ s.capacity === 1 ? '' : 's' }}
                      left
                    </div>
                  </div>
                  <span class="badge" :class="STATUS[s.status].badge">
                    {{ STATUS[s.status].label }}
                  </span>
                </div>

                <!-- Explain WHY a session can't be booked, not just disable the button -->
                <p v-if="s.status === 'clash'" class="small text-danger mb-2 mt-2">
                  Overlaps with {{ s.clashWith }}, which you've already booked.
                </p>

                <div class="mt-2">
                  <button
                    v-if="s.status === 'booked'"
                    type="button"
                    class="btn btn-sm btn-outline-danger"
                    :disabled="busyId === s.id || !isOnline"
                    @click="cancel(s)"
                  >
                    {{ busyId === s.id ? 'Cancelling…' : 'Cancel booking' }}
                  </button>
                  <button
                    v-else-if="s.status === 'open' && !authStore.isAuthenticated"
                    type="button"
                    class="btn btn-sm btn-greenroots"
                    @click="goToSignIn"
                  >
                    Sign in to book
                  </button>
                  <button
                    v-else-if="s.status === 'open'"
                    type="button"
                    class="btn btn-sm btn-greenroots"
                    :disabled="busyId === s.id || !isOnline"
                    @click="book(s)"
                  >
                    {{ busyId === s.id ? 'Booking…' : 'Book this session' }}
                  </button>
                </div>
              </li>
            </ul>
          </template>
          <p v-else class="text-muted">No upcoming sessions this month.</p>

          <div class="mt-2" aria-live="polite">
            <p v-if="message" class="alert alert-success small mb-0" role="status">{{ message }}</p>
            <p v-if="actionError" class="alert alert-danger small mb-0" role="alert">
              {{ actionError }}
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { fetchSessions, bookSession, cancelBooking } from '../utils/booking'
import { useOnlineStatus } from '../composables/useOnlineStatus'

const WEEKDAYS = [
  { short: 'Mon', long: 'Monday' },
  { short: 'Tue', long: 'Tuesday' },
  { short: 'Wed', long: 'Wednesday' },
  { short: 'Thu', long: 'Thursday' },
  { short: 'Fri', long: 'Friday' },
  { short: 'Sat', long: 'Saturday' },
  { short: 'Sun', long: 'Sunday' },
]
// Every status is shown as text, never colour alone
const STATUS = {
  open: { label: 'Open', badge: 'bg-greenroots' },
  booked: { label: 'Booked', badge: 'bg-primary' },
  full: { label: 'Full', badge: 'bg-secondary' },
  clash: { label: 'Time clash', badge: 'bg-danger' },
  past: { label: 'Finished', badge: 'bg-light text-dark border' },
}

const authStore = useAuthStore()
const { isOnline } = useOnlineStatus()
const router = useRouter()

const sessions = ref([])
const loading = ref(true)
const loadError = ref('')
const message = ref('')
const actionError = ref('')
const busyId = ref('')
const selectedDate = ref('')
// Start on the current month until the sessions arrive
const viewYear = ref(new Date().getFullYear())
const viewMonth = ref(new Date().getMonth()) // 0 = January
const todayStr = ref('')

// date helpers (dates are "YYYY-MM-DD" strings to avoid time-zone bugs)
const pad = (n) => String(n).padStart(2, '0')
const toDateStr = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`

function formatDate(dateStr, withWeekday = false) {
  const [y, m, d] = dateStr.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('en-AU', {
    weekday: withWeekday ? 'long' : 'short',
    day: 'numeric',
    month: 'long',
  })
}

const monthTitle = computed(() =>
  new Date(viewYear.value, viewMonth.value, 1).toLocaleDateString('en-AU', {
    month: 'long',
    year: 'numeric',
  }),
)

// Builds the month as weeks of 7 cells (Monday first); null = padding cell
const weeks = computed(() => {
  const first = new Date(viewYear.value, viewMonth.value, 1)
  const daysInMonth = new Date(viewYear.value, viewMonth.value + 1, 0).getDate()
  const offset = (first.getDay() + 6) % 7 // shift so Monday = 0
  const cells = Array(offset).fill(null)
  for (let d = 1; d <= daysInMonth; d++) cells.push(toDateStr(viewYear.value, viewMonth.value, d))
  while (cells.length % 7) cells.push(null)
  const rows = []
  for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7))
  return rows
})

const sessionsOn = (dateStr) => sessions.value.filter((s) => s.date === dateStr)

function dayLabel(dateStr) {
  const list = sessionsOn(dateStr)
  const open = list.filter((s) => s.status === 'open').length
  const booked = list.some((s) => s.status === 'booked') ? ', you are booked' : ''
  return `${formatDate(dateStr, true)}: ${list.length} session${list.length === 1 ? '' : 's'}, ${open} open${booked}`
}

// Only allow moving between months that actually have sessions
const monthKey = (y, m) => y * 12 + m
const sessionMonths = computed(() =>
  sessions.value.map((s) => monthKey(Number(s.date.slice(0, 4)), Number(s.date.slice(5, 7)) - 1)),
)
const canGoBack = computed(
  () =>
    sessionMonths.value.length &&
    monthKey(viewYear.value, viewMonth.value) > Math.min(...sessionMonths.value),
)
const canGoForward = computed(
  () =>
    sessionMonths.value.length &&
    monthKey(viewYear.value, viewMonth.value) < Math.max(...sessionMonths.value),
)

function changeMonth(step) {
  const d = new Date(viewYear.value, viewMonth.value + step, 1)
  viewYear.value = d.getFullYear()
  viewMonth.value = d.getMonth()
  // Select the first upcoming session day in the new month, if any
  const prefix = `${viewYear.value}-${pad(viewMonth.value + 1)}`
  selectedDate.value =
    sessions.value.find((s) => s.date.startsWith(prefix) && s.status !== 'past')?.date || ''
}

const myBookings = computed(() =>
  sessions.value.filter((s) => s.status === 'booked').sort((a, b) => a.date.localeCompare(b.date)),
)

// loading and actions
async function load({ keepView = false } = {}) {
  loadError.value = ''
  try {
    const data = await fetchSessions()
    sessions.value = data.sessions
    todayStr.value = data.now.slice(0, 10) // Melbourne date from the server
    if (!keepView) {
      // Start on the month and day of the next bookable session
      const next = data.sessions.find((s) => s.status !== 'past') || data.sessions[0]
      const [y, m] = (next?.date || todayStr.value).split('-').map(Number)
      viewYear.value = y
      viewMonth.value = m - 1
      selectedDate.value = next?.date || ''
    }
  } catch (error) {
    loadError.value = `Could not load sessions: ${error.message}`
  } finally {
    loading.value = false
  }
}

async function runAction(session, action, successText) {
  busyId.value = session.id
  message.value = ''
  actionError.value = ''
  try {
    await action(session.id)
    message.value = successText
  } catch (error) {
    actionError.value = error.message
  } finally {
    busyId.value = ''
    // Refresh either way: spots and clashes may have changed (e.g. someone took the last spot)
    await load({ keepView: true })
  }
}

const book = (s) =>
  runAction(s, bookSession, `You're booked for ${s.title} on ${formatDate(s.date)} at ${s.start}.`)
const cancel = (s) => runAction(s, cancelBooking, `Your booking for ${s.title} was cancelled.`)

function goToSignIn() {
  router.push({ name: 'Account', query: { redirect: '/get-involved' } })
}

onMounted(load)

// Refresh spots automatically when the connection comes back
watch(isOnline, (online) => {
  if (online) load({ keepView: true })
})
</script>

<style scoped>
.calendar {
  table-layout: fixed;
  text-align: center;
  border-collapse: separate;
  border-spacing: 2px;
}
.calendar th {
  font-size: 0.75rem;
  font-weight: 600;
  color: #5c636a;
  padding-bottom: 0.25rem;
}
.calendar abbr {
  text-decoration: none;
}
.day {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  aspect-ratio: 1;
  max-height: 2.75rem;
  border-radius: 6px;
  font-size: 0.9rem;
  color: #6c757d;
  border: 2px solid transparent;
  background: none;
}
.day.today {
  border-color: #adb5bd;
}
.day.has-sessions {
  color: #1b4332;
  font-weight: 600;
  background: #e9f5ee;
  cursor: pointer;
}
.day.has-sessions:hover {
  background: #d8f3dc;
}
.day.all-past {
  background: #f1f3f5;
  color: #5c636a;
  font-weight: 400;
}
.day.selected,
.day.selected:hover {
  background: #2d6a4f;
  color: #fff;
}
.day:focus-visible {
  outline: 3px solid #1b4332;
  outline-offset: 1px;
}
.dot {
  position: absolute;
  bottom: 3px;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #2d6a4f;
}
.day.selected .dot {
  background: #fff;
}
.day.mine .dot {
  background: #0d6efd;
  width: 7px;
  height: 7px;
}
.legend-dot,
.legend-mine {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #2d6a4f;
  vertical-align: middle;
}
.legend-mine {
  background: #0d6efd;
}
.session {
  border: 1px solid #dee2e6;
}
.my-bookings {
  background: #e7f1ff;
  border-left: 4px solid #0d6efd;
}
@media (prefers-reduced-motion: no-preference) {
  .day {
    transition: background-color 0.15s;
  }
}
</style>
