<template>
  <div class="star-rating">
    <div class="stars">
      <span
        v-for="star in 5"
        :key="star"
        class="star"
        :class="{
          'star-filled': star <= hoverValue || (star <= localRating && hoverValue === 0),
          'star-hover': star <= hoverValue,
          clickable: clickable,
        }"
        @mouseenter="clickable && (hoverValue = star)"
        @mouseleave="clickable && (hoverValue = 0)"
        @click="clickable && handleStarClick(star)"
      >
        ★
      </span>
    </div>

    <div v-if="average && !hideAverage" class="rating-info">
      <span class="average">{{ average }}</span>
      <span class="count">({{ count }} reviews)</span>
    </div>
    <div v-else-if="!hideAverage" class="rating-info">
      <span class="no-ratings">No ratings yet</span>
    </div>

    <div v-if="userRating && !hideUserRating" class="user-rating small text-muted">
      You rated: {{ userRating }} ★
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  siteId: {
    type: [Number, String],
    required: true,
  },
  average: {
    type: Number,
    default: null,
  },
  count: {
    type: Number,
    default: 0,
  },
  userRating: {
    type: Number,
    default: null,
  },
  clickable: {
    type: Boolean,
    default: true,
  },
  hideAverage: {
    type: Boolean,
    default: false,
  },
  hideUserRating: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['rate'])

const localRating = ref(props.userRating || 0)
const hoverValue = ref(0)

watch(
  () => props.userRating,
  (newVal) => {
    localRating.value = newVal || 0
  },
)

function handleStarClick(star) {
  if (!props.clickable) return
  localRating.value = star
  emit('rate', { siteId: props.siteId, score: star })
}
</script>

<style scoped>
.star-rating {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.stars {
  display: flex;
  gap: 2px;
}

.star {
  font-size: 1.5rem;
  color: #ddd;
  transition: all 0.15s ease;
  line-height: 1;
}

.star-filled {
  color: #f5b342;
}

.star-hover {
  color: #f5b342;
  transform: scale(1.1);
}

.clickable {
  cursor: pointer;
}

.rating-info {
  font-size: 0.85rem;
  display: flex;
  align-items: center;
  gap: 4px;
}

.average {
  font-weight: 600;
  color: #2d6a4f;
}

.count {
  color: #888;
}

.no-ratings {
  color: #bbb;
  font-style: italic;
  font-size: 0.8rem;
}

.user-rating {
  font-size: 0.75rem;
  color: #888;
}
</style>
