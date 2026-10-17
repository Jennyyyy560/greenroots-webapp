<template>
  <footer class="bg-greenroots-dark text-white py-4 mt-5">
    <div class="container">
      <div class="row align-items-center">
        <div class="col-md-6">
          <p class="h5 mb-1"><span aria-hidden="true">🌿</span> GreenRoots Melbourne</p>
          <p class="footer-muted small mb-0">Urban Greening, Tree-Planting &amp; Biodiversity</p>
        </div>
        <div class="col-md-6 text-md-end">
          <!-- Links for partners and developers that don't need a place in the main menu -->
          <nav aria-label="Footer" class="mb-1">
            <router-link to="/open-data" class="footer-link small">Open Data API</router-link>
            <span class="footer-muted small mx-2" aria-hidden="true">·</span>
            <router-link to="/resources" class="footer-link small">Accessibility</router-link>
          </nav>
          <p class="footer-muted small mb-0">
            &copy; 2026 GreenRoots Melbourne. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  </footer>
</template>

<script setup></script>

<style scoped>
.footer-muted {
  color: rgba(255, 255, 255, 0.85);
}
.footer-link {
  color: #fff;
  text-decoration: underline;
}
.footer-link:hover {
  color: #d8f3dc;
}
</style>
