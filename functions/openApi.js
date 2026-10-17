// GreenRoots Open Data API (BR F.1 Open API)
// A public, read-only REST API so councils, schools and other groups can reuse the data.
// Unlike the onCall functions, this is a plain HTTPS endpoint
// anyone can open in a browser, curl, Python, Excel, etc.
//
//   GET /v1            -> list of endpoints
//   GET /v1/impact     -> headline numbers   (?suburb=)
//   GET /v1/trees      -> tree records       (?suburb= &health= &limit= &offset=)
//   GET /v1/sessions   -> upcoming volunteer sessions with spots left
//
// Privacy: no volunteer names or emails are ever returned.
import { onRequest } from 'firebase-functions/v2/https'
import { getFirestore } from 'firebase-admin/firestore'
import { logger } from 'firebase-functions'
import { SESSIONS } from './sessions.js'
import { melbourneNow, hasStarted } from './booking.js'

// The website already hosts this data, so the API reads it from there
const SITE = 'https://greenroots-webapp.pages.dev'
const SUBURBS = ['Sunshine', 'Braybrook', 'St Albans', 'Deer Park']
const HEALTH = ['Good', 'Fair', 'Poor']
const MAX_LIMIT = 100

// Keep fetched data in memory for 5 minutes so users don't download it on every request
const dataCache = new Map()
async function loadJson(file) {
  const hit = dataCache.get(file)
  if (hit && Date.now() - hit.time < 5 * 60 * 1000) return hit.data
  const res = await fetch(`${SITE}/data/${file}`)
  if (!res.ok) throw new Error(`Could not load ${file} (${res.status})`)
  const data = await res.json()
  dataCache.set(file, { data, time: Date.now() })
  return data
}

// Simple rate limit: 60 requests per minute per IP address (per server instance)
const hits = new Map()
function rateLimited(ip) {
  const now = Date.now()
  const entry = hits.get(ip)
  if (!entry || now - entry.start > 60_000) {
    hits.set(ip, { start: now, count: 1 })
    return false
  }
  entry.count++
  return entry.count > 60
}

// Every response uses the same JSON shape: { data, meta } or { error }
const send = (res, status, body) => res.status(status).json(body)
const fail = (res, status, message) => send(res, status, { error: { status, message } })

// Validate an optional query value against a fixed list (case-insensitive)
function pick(value, allowed, name) {
  if (value === undefined) return { ok: true, value: undefined }
  const match = allowed.find((a) => a.toLowerCase() === String(value).toLowerCase())
  return match
    ? { ok: true, value: match }
    : { ok: false, message: `Invalid ${name}. Use one of: ${allowed.join(', ')}` }
}

function intParam(value, fallback, min, max) {
  if (value === undefined) return fallback
  const n = Number(value)
  return Number.isInteger(n) && n >= min && n <= max ? n : null
}

// Volunteer-hour records only store the site, so derive the suburb from the site name
const suburbOfSite = (site) => SUBURBS.find((s) => site.startsWith(s)) || null

// ---------- endpoint handlers ----------

function index() {
  return {
    data: {
      name: 'GreenRoots Melbourne Open Data API',
      version: 'v1',
      endpoints: {
        '/v1/impact': 'Headline impact numbers. Optional: ?suburb=',
        '/v1/trees': 'Planted trees. Optional: ?suburb= &health= &limit= (1-100) &offset=',
        '/v1/sessions': 'Upcoming volunteer sessions with spots left',
      },
      suburbs: SUBURBS,
      license: 'CC BY 4.0 — please credit GreenRoots Melbourne',
    },
  }
}

async function impact(query) {
  const suburb = pick(query.suburb, SUBURBS, 'suburb')
  if (!suburb.ok) return { status: 400, message: suburb.message }

  const [trees, hours] = await Promise.all([
    loadJson('trees.json'),
    loadJson('volunteer-hours.json'),
  ])
  const t = trees.filter((x) => !suburb.value || x.suburb === suburb.value)
  const h = hours.filter(
    (x) => x.status === 'Approved' && (!suburb.value || suburbOfSite(x.site) === suburb.value),
  )
  const healthCounts = Object.fromEntries(
    HEALTH.map((k) => [k, t.filter((x) => x.health === k).length]),
  )

  return {
    data: {
      suburb: suburb.value || 'All',
      treesPlanted: t.length,
      nativeSpecies: new Set(t.map((x) => x.species)).size,
      volunteerHours: h.reduce((sum, x) => sum + x.hours, 0),
      treeHealth: healthCounts,
      sites: [...new Set(t.map((x) => x.site))].sort(),
    },
  }
}

async function treesList(query) {
  const suburb = pick(query.suburb, SUBURBS, 'suburb')
  if (!suburb.ok) return { status: 400, message: suburb.message }
  const health = pick(query.health, HEALTH, 'health')
  if (!health.ok) return { status: 400, message: health.message }
  const limit = intParam(query.limit, 20, 1, MAX_LIMIT)
  const offset = intParam(query.offset, 0, 0, 100000)
  if (limit === null)
    return { status: 400, message: `limit must be a whole number from 1 to ${MAX_LIMIT}` }
  if (offset === null) return { status: 400, message: 'offset must be a whole number of 0 or more' }

  const trees = await loadJson('trees.json')
  const matches = trees.filter(
    (x) =>
      (!suburb.value || x.suburb === suburb.value) && (!health.value || x.health === health.value),
  )
  // Only public fields — the volunteer who planted the tree ("plantedBy") is left out on purpose
  const page = matches.slice(offset, offset + limit).map((x) => ({
    tag: x.tag,
    commonName: x.commonName,
    species: x.species,
    site: x.site,
    suburb: x.suburb,
    plantedDate: x.plantedDate,
    heightM: x.heightM,
    health: x.health,
  }))

  return { data: page, meta: { total: matches.length, limit, offset, returned: page.length } }
}

async function sessions() {
  const db = getFirestore()
  const snaps = await db.getAll(...SESSIONS.map((s) => db.doc(`sessionCounts/${s.id}`)))
  const booked = Object.fromEntries(
    snaps.map((snap, i) => [SESSIONS[i].id, snap.exists ? snap.data().count : 0]),
  )
  const now = melbourneNow()
  const data = SESSIONS.filter((s) => !hasStarted(s, now)).map((s) => {
    return {
      id: s.id,
      title: s.title,
      site: s.site,
      date: s.date,
      start: s.start,
      end: s.end,
      capacity: s.capacity,
      spotsLeft: Math.max(0, s.capacity - booked[s.id]),
    }
  })
  return { data, meta: { total: data.length, timezone: 'Australia/Melbourne' } }
}

const ROUTES = {
  '/v1': index,
  '/v1/impact': impact,
  '/v1/trees': treesList,
  '/v1/sessions': sessions,
}

// ---------- the HTTPS function ----------

// invoker: 'public' lets anyone call it without a Google login;
// cors: true lets any website call it from the browser (it's public, read-only data)
// The region is set here because this file is imported before index.js runs setGlobalOptions()
export const openApi = onRequest(
  { region: 'australia-southeast2', cors: true, invoker: 'public' },
  async (req, res) => {
    if (req.method !== 'GET') {
      res.set('Allow', 'GET')
      return fail(res, 405, 'This API is read-only. Use GET.')
    }
    if (rateLimited(req.ip)) {
      res.set('Retry-After', '60')
      return fail(res, 429, 'Too many requests. Please wait a minute and try again.')
    }

    const path = req.path.replace(/\/+$/, '') || '/v1'
    const handler = ROUTES[path === '' || path === '/' ? '/v1' : path]
    if (!handler) return fail(res, 404, `Unknown endpoint ${path}. See /v1 for the list.`)

    try {
      const result = await handler(req.query)
      if (result.status) return fail(res, result.status, result.message)
      // Let browsers and proxies reuse the answer for 5 minutes
      res.set('Cache-Control', 'public, max-age=300')
      return send(res, 200, result)
    } catch (error) {
      logger.error('Open API error', { path, error: error.message })
      return fail(res, 500, 'Something went wrong on our side. Please try again later.')
    }
  },
)
