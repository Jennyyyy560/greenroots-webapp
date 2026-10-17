<template>
  <div class="chart-box" :style="{ height: `${height}px` }">
    <canvas ref="canvasEl" role="img" :aria-label="summary"></canvas>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
// Register only the Chart.js pieces that used
import { Chart, BarController, BarElement, CategoryScale, LinearScale, Tooltip } from 'chart.js'

Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip)

const props = defineProps({
  labels: { type: Array, required: true },
  values: { type: Array, required: true },
  colors: { type: [String, Array], default: '#2d6a4f' },
  horizontal: { type: Boolean, default: false },
  unit: { type: String, default: '' }, // shown in the tooltip, e.g. "trees" or "hours"
  summary: { type: String, required: true }, // accessible description of the chart
  height: { type: Number, default: 280 },
})

// Emits the clicked bar's label so the parent page can drill down into it
const emit = defineEmits(['select'])

const canvasEl = ref(null)
// Kept outside Vue's reactivity on purpose: Chart.js manages its own internal state
let chart = null

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

function buildConfig() {
  const valueAxis = props.horizontal ? 'x' : 'y'
  return {
    type: 'bar',
    data: {
      labels: props.labels,
      datasets: [
        {
          data: props.values,
          backgroundColor: props.colors,
          borderRadius: 4,
          maxBarThickness: 36,
        },
      ],
    },
    options: {
      indexAxis: props.horizontal ? 'y' : 'x',
      responsive: true,
      maintainAspectRatio: false,
      animation: reduceMotion ? false : { duration: 400 },
      plugins: {
        legend: { display: false }, // single series: the card title names it
        tooltip: {
          callbacks: {
            label: (ctx) => ` ${ctx.formattedValue} ${props.unit}`.trimEnd(),
          },
        },
      },
      scales: {
        [valueAxis]: {
          beginAtZero: true,
          ticks: { precision: 0, color: '#5c636a' },
          grid: { color: '#e9ecef' },
        },
        [props.horizontal ? 'y' : 'x']: {
          ticks: {
            color: '#343a40',
            // On phones, shorten long labels (e.g. site names); the tooltip and table show the full text
            callback(value) {
              const label = this.getLabelForValue(value)
              return this.chart.width < 480 && label.length > 16 ? `${label.slice(0, 15)}…` : label
            },
          },
          grid: { display: false },
        },
      },
      onHover: (event, elements) => {
        event.native.target.style.cursor = elements.length ? 'pointer' : 'default'
      },
      onClick: (_event, elements) => {
        if (elements.length) emit('select', props.labels[elements[0].index])
      },
    },
  }
}

onMounted(() => {
  chart = new Chart(canvasEl.value, buildConfig())
})

// When the filters change, update the existing chart instead of re-creating it
watch(
  () => [props.labels, props.values, props.colors],
  () => {
    if (!chart) return
    chart.data.labels = props.labels
    chart.data.datasets[0].data = props.values
    chart.data.datasets[0].backgroundColor = props.colors
    chart.update()
  },
)

// Free the canvas when leaving the page to avoid memory leaks
onBeforeUnmount(() => {
  chart?.destroy()
  chart = null
})
</script>

<style scoped>
.chart-box {
  position: relative;
  width: 100%;
}
</style>
