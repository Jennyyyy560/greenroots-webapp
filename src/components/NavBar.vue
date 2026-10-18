<template>
  <nav class="navbar navbar-expand-lg navbar-dark bg-greenroots" aria-label="Main navigation">
    <div class="container">
      <router-link class="navbar-brand fw-bold" to="/"> 🌿 GreenRoots Melbourne </router-link>

      <button
        class="navbar-toggler"
        type="button"
        data-bs-toggle="collapse"
        data-bs-target="#navbarNav"
        aria-controls="navbarNav"
        aria-expanded="false"
        aria-label="Toggle navigation"
      >
        <span class="navbar-toggler-icon"></span>
      </button>

      <div class="collapse navbar-collapse" id="navbarNav">
        <ul class="navbar-nav ms-auto">
          <li class="nav-item">
            <router-link class="nav-link" active-class="active" exact-active-class="active" to="/">
              Home
            </router-link>
          </li>
          <!-- About groups three related pages, following the A1.1 sitemap
               (About Us > Impact & Reports). Bootstrap's dropdown supports keyboard:
               Enter/Space opens it, arrow keys move, Esc closes. -->
          <li class="nav-item dropdown">
            <button
              type="button"
              class="nav-link dropdown-toggle"
              :class="{ active: aboutActive }"
              data-bs-toggle="dropdown"
              aria-expanded="false"
            >
              About
            </button>
            <ul class="dropdown-menu">
              <li v-for="item in ABOUT_LINKS" :key="item.to">
                <router-link
                  class="dropdown-item"
                  active-class="active"
                  :aria-current="route.path === item.to ? 'page' : null"
                  :to="item.to"
                >
                  {{ item.label }}
                </router-link>
              </li>
            </ul>
          </li>
          <li class="nav-item">
            <router-link class="nav-link" active-class="active" to="/get-involved">
              Get Involved
            </router-link>
          </li>
          <li class="nav-item">
            <router-link class="nav-link" active-class="active" to="/explore">
              Explore & Map
            </router-link>
          </li>
          <li class="nav-item">
            <router-link class="nav-link" active-class="active" to="/resources">
              Resources
            </router-link>
          </li>
          <li class="nav-item">
            <router-link class="nav-link" active-class="active" to="/contact">
              Contact
            </router-link>
          </li>
          <!-- Account sits apart as a button so it doesn't read as another content page -->
          <li class="nav-item ms-lg-2">
            <router-link class="nav-link account-link" active-class="active" to="/account">
              My Account
            </router-link>
          </li>
        </ul>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()

const ABOUT_LINKS = [
  { to: '/about', label: 'About Us' },
  { to: '/programs', label: 'Programs' },
  { to: '/impact', label: 'Our Impact' },
]

// Highlight "About" in the menu bar when any page inside it is open
const aboutActive = computed(() => ABOUT_LINKS.some((item) => item.to === route.path))
</script>

<style scoped>
.navbar {
  position: relative;
  /* Bootstrap's default 55% white links only reach 3.1:1 on our green.
     90% white gives about 5.6:1, passing WCAG AA (4.5:1) */
  --bs-navbar-color: rgba(255, 255, 255, 0.9);
  --bs-navbar-hover-color: #d8f3dc;
  --bs-navbar-active-color: #ffffff;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
}
.nav-link {
  font-weight: 500;
  padding: 0.5rem 1rem !important;
  white-space: nowrap; /* keep labels like "Explore & Map" on one line */
}
/* Small laptops: tighten spacing so the menu stays on one row */
@media (min-width: 992px) and (max-width: 1199.98px) {
  .nav-link {
    padding: 0.5rem 0.6rem !important;
  }
}
/* The dropdown toggle is a <button>, so remove the browser's button styling */
button.nav-link {
  background: none;
  border: 0;
}
.dropdown-item.active,
.dropdown-item:active {
  background-color: #2d6a4f;
  color: #fff;
}
.dropdown-item:focus-visible {
  outline: 3px solid #2d6a4f;
  outline-offset: -3px;
}
/* My Account as an outlined button */
.account-link {
  border: 1px solid rgba(255, 255, 255, 0.75);
  border-radius: 6px;
}
/* Extra class in the selector so it beats the general .nav-link.active rule below */
.nav-link.account-link.active,
.nav-link.account-link.active:hover {
  background-color: #fff;
  color: #1b4332 !important;
  border-bottom: 1px solid #fff;
}
.nav-link:focus-visible {
  outline: 3px solid #d8f3dc;
  outline-offset: 2px;
  border-radius: 4px;
}
.nav-link:hover {
  color: #d8f3dc !important;
}
.nav-link.active {
  color: #d8f3dc !important;
  border-bottom: 2px solid #d8f3dc;
}
@media (max-width: 991.98px) {
  .nav-link.active {
    border-bottom: none;
    background-color: rgba(255, 255, 255, 0.1);
    border-radius: 4px;
  }
}
@media (max-width: 576px) {
  .navbar-brand {
    font-size: 0.9rem;
  }
}
@media (min-width: 1400px) {
  .navbar-brand {
    font-size: 1.5rem;
  }
}

@media (max-width: 991.98px) {
  .navbar-collapse {
    position: absolute;
    top: 100%;
    left: -1rem;
    right: -1rem;
    background-color: #2d6a4f;
    box-shadow: 0 4px 10px rgba(0, 0, 0, 0.25);
    padding: 0.5rem 1.5rem 1rem;
    z-index: 1050;
    border-radius: 0 0 8px 8px;
    max-height: 80vh;
    overflow-y: auto;
  }
}
</style>
