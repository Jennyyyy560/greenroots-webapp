<template>
  <div class="star-rating">
    <!-- Clickable: real <button>s so keyboard users can Tab to a star and press Enter (BR E.3) -->
    <div
      v-if="clickable"
      class="stars"
      role="group"
      :aria-label="`Rate ${siteName || 'this green space'}`"
    >
      <button
        v-for="star in 5"
        :key="star"
        type="button"
        class="star star-btn"
        :class="{
          'star-filled': star <= hoverValue || (star <= localRating && hoverValue === 0),
          'star-hover': star <= hoverValue,
        }"
        :aria-label="`${star} out of 5 stars`"
        :aria-pressed="star === localRating ? 'true' : 'false'"
        @mouseenter="hoverValue = star"
        @mouseleave="hoverValue = 0"
        @focus="hoverValue = star"
        @blur="hoverValue = 0"
        @click="handleStarClick(star)"
      >
        <span aria-hidden="true">★</span>
      </button>
    </div>
    <!-- Read-only: one image with a text alternative instead of five unlabeled characters -->
    <div
      v-else
      class="stars"
      role="img"
      :aria-label="average ? `Average rating ${average} out of 5` : 'Not rated yet'"
    >
      <span
        v-for="star in 5"
        :key="star"
        class="star"
        :class="{ 'star-filled': average && star <= Math.round(average) }"
        aria-hidden="true"
        >★</span
      >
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
  siteName: {
    type: String,
    default: '',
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
  /* empty stars need 3:1 contrast as a graphical control (WCAG 1.4.11) */
  color: #8a8f94;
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

.star-btn {
  background: none;
  border: none;
  padding: 0 1px;
  cursor: pointer;
  border-radius: 4px;
}
.star-btn:focus-visible {
  outline: 3px solid #2d6a4f;
  outline-offset: 1px;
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
  color: #6c757d;
}

.no-ratings {
  color: #6c757d;
  font-style: italic;
  font-size: 0.8rem;
}

.user-rating {
  font-size: 0.75rem;
  color: #6c757d;
}
</style>
