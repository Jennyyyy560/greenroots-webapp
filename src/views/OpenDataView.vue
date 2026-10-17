<template>
  <div class="container py-5">
    <div class="row justify-content-center">
      <div class="col-lg-10">
        <h1 class="text-greenroots mb-2">Open Data API</h1>
        <p class="lead">
          Councils, schools and community groups can use our planting data in their own reports,
          apps and maps. The API is free, read-only and needs no account.
        </p>
        <p class="small text-muted">
          No volunteer names or contact details are ever shared. Data is licensed CC BY 4.0; please
          credit GreenRoots Melbourne.
        </p>

        <!-- Endpoint reference -->
        <section class="card border-0 shadow-sm mb-4" aria-labelledby="endpointsTitle">
          <div class="card-body">
            <h2 id="endpointsTitle" class="h5">Endpoints</h2>
            <p class="small mb-2">Base URL:</p>
            <p>
              <code class="base-url">{{ BASE }}</code>
            </p>
            <div class="table-responsive">
              <table class="table table-sm align-middle">
                <caption class="visually-hidden">
                  Open Data API endpoints
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Endpoint</th>
                    <th scope="col">Returns</th>
                    <th scope="col">Optional parameters</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="e in ENDPOINTS" :key="e.path">
                    <td class="text-nowrap">
                      <code>GET {{ e.path }}</code>
                    </td>
                    <td>{{ e.description }}</td>
                    <td>
                      <code v-if="e.params">{{ e.params }}</code>
                      <span v-else class="text-muted">None</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p class="small text-muted mb-0">
              Limit: 60 requests per minute. Responses are JSON shaped as
              <code>{ data, meta }</code>, or <code>{ error }</code> with an HTTP status code.
            </p>
          </div>
        </section>

        <!-- Live "try it" console -->
        <section class="card border-0 shadow-sm mb-4" aria-labelledby="tryTitle">
          <div class="card-body">
            <h2 id="tryTitle" class="h5">Try it</h2>
            <form class="row g-2 align-items-end" @submit.prevent="tryIt">
              <div class="col-md-4">
                <label for="endpointSelect" class="form-label small fw-bold">Endpoint</label>
                <select id="endpointSelect" v-model="form.endpoint" class="form-select">
                  <option v-for="e in ENDPOINTS" :key="e.path" :value="e.path">{{ e.path }}</option>
                </select>
              </div>
              <div v-if="usesSuburb" class="col-md-3">
                <label for="apiSuburb" class="form-label small fw-bold">Suburb</label>
                <select id="apiSuburb" v-model="form.suburb" class="form-select">
                  <option value="">Any</option>
                  <option v-for="s in SUBURBS" :key="s" :value="s">{{ s }}</option>
                </select>
              </div>
              <div v-if="form.endpoint === '/v1/trees'" class="col-md-2">
                <label for="apiHealth" class="form-label small fw-bold">Health</label>
                <select id="apiHealth" v-model="form.health" class="form-select">
                  <option value="">Any</option>
                  <option>Good</option>
                  <option>Fair</option>
                  <option>Poor</option>
                </select>
              </div>
              <div class="col-md-3 d-grid">
                <button type="submit" class="btn btn-greenroots" :disabled="loading || !isOnline">
                  {{ loading ? 'Sending…' : 'Send request' }}
                </button>
              </div>
            </form>

            <p class="small mt-3 mb-1">Request URL:</p>
            <p>
              <a :href="requestUrl" target="_blank" rel="noopener" class="request-url">
                {{ requestUrl }}<span class="visually-hidden"> (opens in a new tab)</span>
              </a>
            </p>

            <div aria-live="polite">
              <p v-if="status" class="small mb-1">
                Response: <strong>{{ status }}</strong>
                <span v-if="elapsed"> · {{ elapsed }} ms</span>
              </p>
              <pre
                v-if="output"
                class="response p-3 rounded"
                tabindex="0"
                aria-label="API response"
              ><code>{{ output }}</code></pre>
            </div>
          </div>
        </section>

        <section class="card border-0 shadow-sm" aria-labelledby="examplesTitle">
          <div class="card-body">
            <h2 id="examplesTitle" class="h5">Examples</h2>
            <h3 class="h6 mt-3">Command line (curl)</h3>
            <pre
              class="example p-3 rounded"
              tabindex="0"
            ><code>curl "{{ BASE }}/v1/impact?suburb=Sunshine"</code></pre>
            <h3 class="h6 mt-3">JavaScript</h3>
            <pre
              class="example p-3 rounded"
              tabindex="0"
            ><code>const res = await fetch('{{ BASE }}/v1/trees?health=Poor&amp;limit=10')
const { data, meta } = await res.json()
console.log(`${meta.total} trees need attention`, data)</code></pre>
            <h3 class="h6 mt-3">Python</h3>
            <pre class="example p-3 rounded" tabindex="0"><code>import requests
stats = requests.get("{{ BASE }}/v1/impact").json()["data"]
print(stats["treesPlanted"], "trees planted")</code></pre>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref, computed } from 'vue'
import { useOnlineStatus } from '../composables/useOnlineStatus'

// Same region as the other Cloud Functions (see src/firebase/config.js)
const BASE = `https://australia-southeast2-${import.meta.env.VITE_FIREBASE_PROJECT_ID}.cloudfunctions.net/openApi`
const SUBURBS = ['Sunshine', 'Braybrook', 'St Albans', 'Deer Park']
const ENDPOINTS = [
  {
    path: '/v1/impact',
    description: 'Headline numbers: trees, species, volunteer hours, tree health',
    params: '?suburb=',
  },
  {
    path: '/v1/trees',
    description: 'Planted trees, 20 per page by default',
    params: '?suburb= &health= &limit= &offset=',
  },
  {
    path: '/v1/sessions',
    description: 'Upcoming volunteer sessions with spots left',
    params: null,
  },
  { path: '/v1', description: 'List of endpoints', params: null },
]

const { isOnline } = useOnlineStatus()
const form = reactive({ endpoint: '/v1/impact', suburb: '', health: '' })
const loading = ref(false)
const status = ref('')
const elapsed = ref(0)
const output = ref('')

const usesSuburb = computed(() => ['/v1/impact', '/v1/trees'].includes(form.endpoint))

// Builds the exact URL that will be called, so users can copy it or open it directly
const requestUrl = computed(() => {
  const params = new URLSearchParams()
  if (usesSuburb.value && form.suburb) params.set('suburb', form.suburb)
  if (form.endpoint === '/v1/trees') {
    if (form.health) params.set('health', form.health)
    params.set('limit', '5')
  }
  const query = params.toString()
  return `${BASE}${form.endpoint}${query ? `?${query}` : ''}`
})

// Calls the API exactly like an outside developer would: a plain fetch, no Firebase SDK
async function tryIt() {
  loading.value = true
  output.value = ''
  status.value = ''
  const started = performance.now()
  try {
    const res = await fetch(requestUrl.value)
    elapsed.value = Math.round(performance.now() - started)
    status.value = `${res.status} ${res.ok ? 'OK' : res.statusText || 'Error'}`
    output.value = JSON.stringify(await res.json(), null, 2)
  } catch (error) {
    status.value = 'Network error'
    elapsed.value = 0
    output.value = error.message
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.base-url,
.request-url {
  word-break: break-all;
}
.response,
.example {
  background: #1b2b24;
  color: #e9f5ee;
  font-size: 0.85rem;
  max-height: 24rem;
  overflow: auto;
  white-space: pre-wrap;
  word-break: break-word;
}
.response:focus-visible,
.example:focus-visible {
  outline: 3px solid #2d6a4f;
  outline-offset: 2px;
}
</style>
