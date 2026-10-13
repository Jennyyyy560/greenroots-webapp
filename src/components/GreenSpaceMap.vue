<template>
  <div v-if="!hasMapboxToken" class="alert alert-warning" role="alert">
    Map unavailable: add <code>VITE_MAPBOX_TOKEN</code> to <code>.env.local</code> and restart the
    dev server.
  </div>

  <div v-else class="row g-3">
    <div class="col-lg-4 order-2 order-lg-1">
      <div class="card shadow-sm border-0 mb-3">
        <div class="card-body">
          <h2 class="h6 fw-bold">1. Where are you starting from?</h2>
          <form class="d-flex gap-2" role="search" @submit.prevent="runSearch">
            <label for="placeSearch" class="visually-hidden">Search for a place or address</label>
            <input
              id="placeSearch"
              v-model="searchQuery"
              type="search"
              class="form-control form-control-sm"
              placeholder="e.g. Sunshine Station"
            />
            <button type="submit" class="btn btn-greenroots btn-sm" :disabled="searching">
              {{ searching ? '…' : 'Search' }}
            </button>
          </form>

          <ul v-if="searchResults.length" class="list-group list-group-flush mt-2 small">
            <li v-for="place in searchResults" :key="place.id" class="list-group-item px-0">
              <button type="button" class="btn btn-link p-0 text-start" @click="setStart(place)">
                <strong>{{ place.name }}</strong
                ><br />
                <span class="text-muted">{{ place.address }}</span>
              </button>
            </li>
          </ul>
          <p v-if="searchMessage" class="small text-muted mt-2 mb-0" role="status">
            {{ searchMessage }}
          </p>

          <button
            type="button"
            class="btn btn-outline-secondary btn-sm mt-2 w-100"
            :disabled="locating"
            @click="useMyLocation"
          >
            📍 {{ locating ? 'Finding you...' : 'Use my current location' }}
          </button>

          <p v-if="startPoint" class="small mt-2 mb-0">
            Starting from: <strong>{{ startPoint.name }}</strong>
          </p>
        </div>
      </div>

      <div class="card shadow-sm border-0 mb-3">
        <div class="card-body">
          <div class="d-flex justify-content-between align-items-center mb-2">
            <h2 class="h6 fw-bold mb-0">
              2. {{ startPoint ? 'Nearest sites' : 'Planting sites' }}
            </h2>
            <label for="travelMode" class="visually-hidden">Travel mode</label>
            <select id="travelMode" v-model="travelMode" class="form-select form-select-sm w-auto">
              <option value="driving">🚗 Drive</option>
              <option value="walking">🚶 Walk</option>
              <option value="cycling">🚲 Cycle</option>
            </select>
          </div>

          <ol class="list-unstyled mb-0 site-list">
            <li
              v-for="(site, index) in sitesByDistance"
              :key="site.id"
              class="py-2 border-bottom"
              :class="{ 'selected-site': site.id === selectedSite?.id }"
            >
              <div class="d-flex justify-content-between align-items-start gap-2">
                <button type="button" class="btn btn-link p-0 text-start" @click="focusSite(site)">
                  <strong>{{ site.name }}</strong>
                  <span v-if="startPoint && index === 0" class="badge bg-greenroots-light ms-1">
                    Nearest
                  </span>
                  <br />
                  <span class="small text-muted">
                    {{ site.suburb }}
                    <template v-if="site.distanceKm != null">
                      · {{ site.distanceKm.toFixed(1) }} km away
                    </template>
                  </span>
                </button>
                <button
                  type="button"
                  class="btn btn-greenroots btn-sm text-nowrap"
                  :disabled="!startPoint || routing"
                  :aria-label="`Get directions to ${site.name}`"
                  @click="showRoute(site)"
                >
                  Directions
                </button>
              </div>
            </li>
          </ol>
          <p v-if="!startPoint" class="small text-muted mt-2 mb-0">
            Choose a starting point to sort by distance and get directions.
          </p>
        </div>
      </div>

      <div v-if="routeInfo || routeError" class="card shadow-sm border-0" aria-live="polite">
        <div class="card-body">
          <div v-if="routeError" class="text-danger small" role="alert">{{ routeError }}</div>
          <template v-else>
            <h2 class="h6 fw-bold">3. Your trip to {{ selectedSite.name }}</h2>
            <div class="d-flex gap-3 mb-2">
              <div>
                <span class="h5 text-greenroots">{{ formatDistance(routeInfo.distance) }}</span>
                <div class="small text-muted">distance</div>
              </div>
              <div>
                <span class="h5 text-greenroots">{{ formatDuration(routeInfo.duration) }}</span>
                <div class="small text-muted">{{ travelModeLabel }}</div>
              </div>
            </div>
            <details>
              <summary class="small fw-bold">
                Turn-by-turn directions ({{ routeInfo.steps.length }} steps)
              </summary>
              <ol class="small ps-3 mt-2 mb-0 steps">
                <li v-for="(step, i) in routeInfo.steps" :key="i">
                  {{ step.instruction }}
                  <span v-if="step.distance" class="text-muted"
                    >({{ formatDistance(step.distance) }})</span
                  >
                </li>
              </ol>
            </details>
            <button type="button" class="btn btn-link btn-sm px-0" @click="clearRoute">
              Clear route
            </button>
          </template>
        </div>
      </div>
    </div>

    <div class="col-lg-8 order-1 order-lg-2">
      <div
        ref="mapContainer"
        class="map-container shadow-sm"
        role="region"
        aria-label="Map of GreenRoots planting sites. Use the panel to search and get directions."
      ></div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import mapboxgl from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
import {
  searchPlaces,
  getRoute,
  distanceKm,
  formatDistance,
  formatDuration,
  hasMapboxToken,
  MELBOURNE_WEST,
} from '../utils/geo'

const props = defineProps({
  sites: { type: Array, required: true },
})

const mapContainer = ref(null)

// The Mapbox map is stored in a plain variable, not ref(): Vue's reactive Proxy breaks Mapbox's internal classes
let map = null
let startMarker = null
const siteMarkers = new Map()

const searchQuery = ref('')
const searchResults = ref([])
const searchMessage = ref('')
const searching = ref(false)
const locating = ref(false)

const startPoint = ref(null)
const selectedSite = ref(null)
const travelMode = ref('driving')
const routeInfo = ref(null)
const routeError = ref('')
const routing = ref(false)

const travelModeLabel = computed(
  () => ({ driving: 'by car', walking: 'on foot', cycling: 'by bike' })[travelMode.value],
)

// Feature: nearest site. Re-sorts the site list by distance whenever the starting point changes.
const sitesByDistance = computed(() => {
  if (!startPoint.value) return props.sites.map((s) => ({ ...s, distanceKm: null }))
  return props.sites
    .map((s) => ({ ...s, distanceKm: distanceKm(startPoint.value, s) }))
    .sort((a, b) => a.distanceKm - b.distanceKm)
})

// Create the map after the component is in the DOM (the container div must exist first)
onMounted(() => {
  if (!hasMapboxToken) return
  mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN

  map = new mapboxgl.Map({
    container: mapContainer.value,
    style: 'mapbox://styles/mapbox/outdoors-v12',
    center: [MELBOURNE_WEST.lng, MELBOURNE_WEST.lat],
    zoom: 11.5,
  })
  map.addControl(new mapboxgl.NavigationControl(), 'top-right')
  map.addControl(new mapboxgl.FullscreenControl(), 'top-right')

  // Empty route layer created once; showRoute() only updates its data
  map.on('load', () => {
    map.addSource('route', { type: 'geojson', data: emptyLine() })
    map.addLayer({
      id: 'route-line',
      type: 'line',
      source: 'route',
      layout: { 'line-join': 'round', 'line-cap': 'round' },
      paint: { 'line-color': '#1b4332', 'line-width': 5, 'line-opacity': 0.85 },
    })
    addSiteMarkers()
  })
})

// Destroy the map when leaving the page to avoid memory leaks
onBeforeUnmount(() => {
  map?.remove()
  map = null
})

watch(
  () => props.sites,
  () => map?.loaded() && addSiteMarkers(),
)

function emptyLine() {
  return { type: 'Feature', geometry: { type: 'LineString', coordinates: [] } }
}

function addSiteMarkers() {
  siteMarkers.forEach((m) => m.remove())
  siteMarkers.clear()

  props.sites.forEach((site) => {
    const popup = new mapboxgl.Popup({ offset: 24 }).setHTML(
      `<strong>${escapeHtml(site.name)}</strong><br>${escapeHtml(site.type)} · ${escapeHtml(site.suburb)}<br>🌳 ${Number(site.treesPlanted)} trees`,
    )
    const marker = new mapboxgl.Marker({ color: '#2d6a4f' })
      .setLngLat([site.lng, site.lat])
      .setPopup(popup)
      .addTo(map)
    marker.getElement().setAttribute('aria-label', `${site.name}, ${site.suburb}`)
    siteMarkers.set(site.id, marker)
  })
}

// Popup HTML is built from data, so escape it to prevent XSS
function escapeHtml(text) {
  const div = document.createElement('div')
  div.textContent = String(text ?? '')
  return div.innerHTML
}

// Feature: search for any place/address with the Mapbox Geocoding API
async function runSearch() {
  const q = searchQuery.value.trim()
  searchResults.value = []
  searchMessage.value = ''
  if (q.length < 3) {
    searchMessage.value = 'Please type at least 3 characters.'
    return
  }
  searching.value = true
  try {
    searchResults.value = await searchPlaces(q)
    if (!searchResults.value.length) searchMessage.value = 'No places found. Try another search.'
  } catch (error) {
    console.error(error)
    searchMessage.value = 'Search is unavailable right now.'
  } finally {
    searching.value = false
  }
}

// Feature: use the browser's Geolocation API as the starting point
function useMyLocation() {
  if (!('geolocation' in navigator)) {
    searchMessage.value = 'Your browser does not support location.'
    return
  }
  locating.value = true
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      locating.value = false
      setStart({ name: 'Your location', lng: pos.coords.longitude, lat: pos.coords.latitude })
    },
    () => {
      locating.value = false
      searchMessage.value = 'Location permission denied. Search for a place instead.'
    },
    { enableHighAccuracy: true, timeout: 10000 },
  )
}

function setStart(place) {
  startPoint.value = { name: place.name, lng: place.lng, lat: place.lat }
  searchResults.value = []
  searchMessage.value = ''
  clearRoute()

  startMarker?.remove()
  startMarker = new mapboxgl.Marker({ color: '#0d6efd' })
    .setLngLat([place.lng, place.lat])
    .setPopup(new mapboxgl.Popup({ offset: 24 }).setText(place.name))
    .addTo(map)
  startMarker.getElement().setAttribute('aria-label', `Starting point: ${place.name}`)

  const nearest = sitesByDistance.value[0]
  fitTo([place, nearest])
}

function focusSite(site) {
  if (!map) return
  selectedSite.value = site
  mapContainer.value?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  map.flyTo({ center: [site.lng, site.lat], zoom: 14 })
  siteMarkers.get(site.id)?.togglePopup()
}

// Feature: route planning. Draws the route and shows distance, travel time and turn-by-turn steps.
async function showRoute(site) {
  if (!startPoint.value) return
  selectedSite.value = site
  routing.value = true
  routeError.value = ''
  try {
    const route = await getRoute(startPoint.value, site, travelMode.value)
    routeInfo.value = route
    map.getSource('route').setData({ type: 'Feature', geometry: route.geometry })
    fitTo(route.geometry.coordinates.map(([lng, lat]) => ({ lng, lat })))
  } catch (error) {
    console.error(error)
    routeInfo.value = null
    routeError.value = 'Could not calculate a route. Try another travel mode.'
  } finally {
    routing.value = false
  }
}

function clearRoute() {
  routeInfo.value = null
  routeError.value = ''
  map?.getSource('route')?.setData(emptyLine())
}

// Changing drive/walk/cycle recalculates the current route
watch(travelMode, () => {
  if (routeInfo.value && selectedSite.value) showRoute(selectedSite.value)
})

function fitTo(points) {
  const bounds = new mapboxgl.LngLatBounds()
  points.forEach((p) => bounds.extend([p.lng, p.lat]))
  map.fitBounds(bounds, { padding: 60, maxZoom: 14 })
}

defineExpose({ focusSite })
</script>

<style scoped>
.map-container {
  width: 100%;
  height: 520px;
  border-radius: 0.5rem;
  overflow: hidden;
}
@media (max-width: 991.98px) {
  .map-container {
    height: 360px;
  }
}
.site-list {
  max-height: 340px;
  overflow-y: auto;
}
.selected-site {
  background-color: #e9f5ee;
}
.btn-link {
  color: #1b4332;
  text-decoration: none;
}
.btn-link:hover,
.btn-link:focus-visible {
  text-decoration: underline;
}
.steps {
  max-height: 220px;
  overflow-y: auto;
}
</style>
