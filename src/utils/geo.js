// Mapbox web service helpers for the Explore map.
// Geocoding API = search for a place, Directions API = route, distance and travel time.
const TOKEN = import.meta.env.VITE_MAPBOX_TOKEN

// Bias search results towards Melbourne's west
export const MELBOURNE_WEST = { lng: 144.83, lat: -37.78 }

export async function searchPlaces(query) {
  const params = new URLSearchParams({
    q: query,
    access_token: TOKEN,
    country: 'au',
    proximity: `${MELBOURNE_WEST.lng},${MELBOURNE_WEST.lat}`,
    limit: '5',
    language: 'en',
  })
  const res = await fetch(`https://api.mapbox.com/search/geocode/v6/forward?${params}`)
  if (!res.ok) throw new Error(`Geocoding failed (${res.status})`)
  const json = await res.json()

  return json.features.map((f) => ({
    id: f.id,
    name: f.properties.name,
    address: f.properties.full_address || f.properties.place_formatted || '',
    lng: f.geometry.coordinates[0],
    lat: f.geometry.coordinates[1],
  }))
}

// profile: 'driving' | 'walking' | 'cycling'. Returns the route line (GeoJSON) plus trip info and steps.
export async function getRoute(from, to, profile = 'driving') {
  const coords = `${from.lng},${from.lat};${to.lng},${to.lat}`
  const params = new URLSearchParams({
    access_token: TOKEN,
    geometries: 'geojson',
    overview: 'full',
    steps: 'true',
    language: 'en',
  })
  const res = await fetch(
    `https://api.mapbox.com/directions/v5/mapbox/${profile}/${coords}?${params}`,
  )
  if (!res.ok) throw new Error(`Directions failed (${res.status})`)
  const json = await res.json()
  if (!json.routes?.length) throw new Error('No route found')

  const route = json.routes[0]
  return {
    geometry: route.geometry,
    distance: route.distance,
    duration: route.duration,
    steps: route.legs[0].steps.map((s) => ({
      instruction: s.maneuver.instruction,
      distance: s.distance,
    })),
  }
}

// Straight-line distance between two points using the Haversine formula (Earth radius 6371 km)
export function distanceKm(a, b) {
  const R = 6371
  const toRad = (deg) => (deg * Math.PI) / 180
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

export function formatDistance(metres) {
  return metres >= 1000 ? `${(metres / 1000).toFixed(1)} km` : `${Math.round(metres)} m`
}

export function formatDuration(seconds) {
  const mins = Math.round(seconds / 60)
  if (mins < 60) return `${mins} min`
  return `${Math.floor(mins / 60)} h ${mins % 60} min`
}

export const hasMapboxToken = Boolean(TOKEN)
