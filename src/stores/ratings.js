import { defineStore } from 'pinia'
import { ref } from 'vue'

// Ratings store: keeps the running total and count per site so the average is cheap to compute.
// Each user's own score is stored so they can change their rating instead of adding a second one.
export const useRatingsStore = defineStore('ratings', () => {
  const ratings = ref({})

  function initRatings() {
    const saved = localStorage.getItem('greenSpaceRatings')
    if (saved) {
      try {
        ratings.value = JSON.parse(saved)
        return
      } catch {
        localStorage.removeItem('greenSpaceRatings')
      }
    }

    ratings.value = {
      1: { total: 8, count: 3, userRatings: {} },
      2: { total: 14, count: 4, userRatings: {} },
      3: { total: 9, count: 3, userRatings: {} },
      4: { total: 12, count: 4, userRatings: {} },
      5: { total: 7, count: 2, userRatings: {} },
      6: { total: 5, count: 2, userRatings: {} },
    }
    saveToLocalStorage()
  }

  function saveToLocalStorage() {
    localStorage.setItem('greenSpaceRatings', JSON.stringify(ratings.value))
  }

  function getAverageRating(siteId) {
    const site = ratings.value[siteId]
    if (!site || site.count === 0) return null
    return Number((site.total / site.count).toFixed(1))
  }

  function getRatingCount(siteId) {
    return ratings.value[siteId]?.count || 0
  }

  function getUserRating(siteId, userId) {
    return ratings.value[siteId]?.userRatings?.[userId] ?? null
  }

  // If the user already rated this site, remove their old score before adding the new one
  function submitRating(siteId, score, userId) {
    if (!ratings.value[siteId]) {
      ratings.value[siteId] = { total: 0, count: 0, userRatings: {} }
    }

    const site = ratings.value[siteId]
    const previousScore = site.userRatings[userId]

    if (previousScore !== undefined) {
      site.total -= previousScore
      site.count -= 1
    }

    site.total += score
    site.count += 1
    site.userRatings[userId] = score

    saveToLocalStorage()
    return {
      average: getAverageRating(siteId),
      count: site.count,
      userRating: score,
    }
  }

  function hasUserRated(siteId, userId) {
    return ratings.value[siteId]?.userRatings?.[userId] !== undefined
  }

  function resetRatings() {
    localStorage.removeItem('greenSpaceRatings')
    initRatings()
  }

  return {
    ratings,
    initRatings,
    getAverageRating,
    getRatingCount,
    getUserRating,
    submitRating,
    hasUserRated,
    resetRatings,
  }
})
