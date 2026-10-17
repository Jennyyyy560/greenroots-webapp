<template>
  <nav class="navbar navbar-expand-xl navbar-dark bg-greenroots" aria-label="Main navigation">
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
          <li class="nav-item">
            <router-link class="nav-link" active-class="active" to="/about"> About </router-link>
          </li>
          <li class="nav-item">
            <router-link class="nav-link" active-class="active" to="/programs">
              Programs
            </router-link>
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
            <router-link class="nav-link" active-class="active" to="/impact">
              Our Impact
            </router-link>
          </li>
          <li class="nav-item">
            <router-link class="nav-link" active-class="active" to="/resources">
              Resources
            </router-link>
          </li>
          <li class="nav-item">
            <router-link class="nav-link" active-class="active" to="/account">
              My Account
            </router-link>
          </li>
          <li class="nav-item">
            <router-link class="nav-link" active-class="active" to="/contact">
              Contact
            </router-link>
          </li>
        </ul>
      </div>
    </div>
  </nav>
</template>

<script setup></script>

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
/* Nine links: tighten spacing on laptop widths so they fit on one row */
@media (min-width: 1200px) and (max-width: 1399.98px) {
  .nav-link {
    padding: 0.5rem 0.55rem !important;
  }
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
@media (max-width: 1199.98px) {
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

@media (max-width: 1199.98px) {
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
