import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import HomeView from '../views/HomeView.vue'
import AboutView from '../views/AboutView.vue'
import ProgramsView from '../views/ProgramsView.vue'
import GetInvolvedView from '../views/GetInvolvedView.vue'
import ExploreView from '../views/ExploreView.vue'
import ResourcesView from '../views/ResourcesView.vue'
import AccountView from '../views/AccountView.vue'
import ContactView from '../views/ContactView.vue'
import AdminDashboardView from '../views/AdminDashboardView.vue'
import VolunteerDashboardView from '../views/VolunteerDashboardView.vue'

const routes = [
  { path: '/', name: 'Home', component: HomeView, meta: { title: 'Home' } },
  { path: '/about', name: 'About', component: AboutView, meta: { title: 'About' } },
  { path: '/programs', name: 'Programs', component: ProgramsView, meta: { title: 'Programs' } },
  {
    path: '/get-involved',
    name: 'GetInvolved',
    component: GetInvolvedView,
    meta: { title: 'Get Involved' },
  },
  { path: '/explore', name: 'Explore', component: ExploreView, meta: { title: 'Explore & Map' } },
  {
    // Lazy-loaded so Chart.js is only downloaded when someone opens this page
    path: '/impact',
    name: 'Impact',
    component: () => import('../views/ImpactView.vue'),
    meta: { title: 'Our Impact' },
  },
  {
    path: '/open-data',
    name: 'OpenData',
    component: () => import('../views/OpenDataView.vue'),
    meta: { title: 'Open Data API' },
  },
  { path: '/resources', name: 'Resources', component: ResourcesView, meta: { title: 'Resources' } },
  { path: '/account', name: 'Account', component: AccountView, meta: { title: 'My Account' } },
  { path: '/contact', name: 'Contact', component: ContactView, meta: { title: 'Contact' } },
  {
    path: '/volunteer-dashboard',
    name: 'VolunteerDashboard',
    component: VolunteerDashboardView,
    meta: { title: 'Volunteer Dashboard', requiresAuth: true, role: 'volunteer' },
  },
  {
    path: '/admin-dashboard',
    name: 'AdminDashboard',
    component: AdminDashboardView,
    meta: { title: 'Admin Dashboard', requiresAuth: true, role: 'admin' },
  },
  {
    path: '/admin/tree-inventory',
    name: 'TreeInventory',
    component: () => import('../views/TreeInventoryView.vue'),
    meta: { title: 'Tree Inventory', requiresAuth: true, role: 'admin' },
  },
  {
    path: '/admin/volunteer-hours',
    name: 'VolunteerHours',
    component: () => import('../views/VolunteerHoursView.vue'),
    meta: { title: 'Volunteer Hours', requiresAuth: true, role: 'admin' },
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach((to) => {
  const authStore = useAuthStore()

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return { name: 'Account', query: { redirect: to.fullPath } }
  }

  if (to.meta.role && authStore.userRole !== to.meta.role) {
    // Logged in but wrong role -> send to their own dashboard.
    // Unknown roles go Home, so a bad role value can never cause a redirect loop.
    if (authStore.userRole === 'admin') return { name: 'AdminDashboard' }
    if (authStore.userRole === 'volunteer') return { name: 'VolunteerDashboard' }
    return { name: 'Home' }
  }
})

// Every page gets its own <title>, e.g. "Tree Inventory | GreenRoots Melbourne"
router.afterEach((to) => {
  document.title = to.meta.title
    ? `${to.meta.title} | GreenRoots Melbourne`
    : 'GreenRoots Melbourne'
})

export default router
