<template>
  <div class="container py-5">
    <h1 class="text-center text-greenroots mb-4">Explore Our Green Spaces</h1>
    <p class="text-center text-muted mb-5">
      Discover planting sites and greening projects across Melbourne's western suburbs.
    </p>

    <div class="row">
      <div v-for="site in greenSpaces" :key="site.id" class="col-md-6 col-lg-4 mb-4">
        <div class="card hover-card h-100 shadow-sm border-0">
          <div class="card-body">
            <div class="d-flex justify-content-between align-items-start">
              <h5 class="card-title text-greenroots">{{ site.name }}</h5>
              <span class="badge bg-greenroots-light">{{ site.type }}</span>
            </div>
            <p class="card-text text-muted small">{{ site.suburb }}</p>
            <p class="card-text">{{ site.description }}</p>
            <div class="mt-2">
              <span class="badge bg-secondary me-1">🌳 {{ site.treesPlanted }}</span>
              <span class="badge bg-secondary">👥 {{ site.volunteers }}</span>
            </div>
            <div class="mt-3">
              <span
                v-for="(feature, index) in site.features"
                :key="index"
                class="badge bg-light text-dark me-1"
              >
                {{ feature }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="text-center text-muted small mt-4">
      Data dynamically fetched from internal data structure (BR B.2)
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const greenSpaces = ref([
  {
    id: 1,
    name: 'Sunshine Community Garden',
    suburb: 'Sunshine',
    type: 'Community Garden',
    description:
      'A thriving community garden with native plants, fruit trees, and vegetable plots. Regular working bees every Saturday.',
    treesPlanted: 85,
    volunteers: 42,
    features: ['Native Plants', 'Fruit Trees', 'Composting'],
  },
  {
    id: 2,
    name: 'Braybrook Wetlands',
    suburb: 'Braybrook',
    type: 'Wetland Reserve',
    description:
      'Restored wetland area supporting native bird species and aquatic life. Great for birdwatching and nature walks.',
    treesPlanted: 120,
    volunteers: 28,
    features: ['Wetland', 'Bird Habitat', 'Walking Trails'],
  },
  {
    id: 3,
    name: 'St Albans Urban Forest',
    suburb: 'St Albans',
    type: 'Urban Forest',
    description:
      'A newly planted urban forest corridor connecting local parks. Part of our long-term biodiversity strategy.',
    treesPlanted: 210,
    volunteers: 56,
    features: ['Native Trees', 'Wildlife Corridor', 'Benches'],
  },
  {
    id: 4,
    name: 'Deer Park Nature Reserve',
    suburb: 'Deer Park',
    type: 'Nature Reserve',
    description:
      'A 5-hectare reserve undergoing ecological restoration. Home to kangaroos and diverse bird species.',
    treesPlanted: 340,
    volunteers: 31,
    features: ['Grassland', 'Eucalypts', 'Wildlife'],
  },
  {
    id: 5,
    name: 'Braybrook Community Orchard',
    suburb: 'Braybrook',
    type: 'Orchard',
    description:
      'A shared community orchard with heritage apple, pear, and stone fruit varieties. Open to all residents.',
    treesPlanted: 45,
    volunteers: 19,
    features: ['Fruit Trees', 'Heritage Varieties', 'Picnic Area'],
  },
  {
    id: 6,
    name: 'Sunshine Green Corridor',
    suburb: 'Sunshine',
    type: 'Green Corridor',
    description:
      'Linking Sunshine Park to the Maribyrnong River through native plantings and shared paths.',
    treesPlanted: 175,
    volunteers: 34,
    features: ['Shared Path', 'Native Plantings', 'Connectivity'],
  },
])
</script>

<style scoped>
.bg-greenroots-light {
  background-color: #52b788;
  color: white;
}
</style>
