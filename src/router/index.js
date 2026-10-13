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
  { path: '/', name: 'Home', component: HomeView },
  { path: '/about', name: 'About', component: AboutView },
  { path: '/programs', name: 'Programs', component: ProgramsView },
  { path: '/get-involved', name: 'GetInvolved', component: GetInvolvedView },
  { path: '/explore', name: 'Explore', component: ExploreView },
  { path: '/resources', name: 'Resources', component: ResourcesView },
  { path: '/account', name: 'Account', component: AccountView },
  { path: '/contact', name: 'Contact', component: ContactView },
  {
    path: '/volunteer-dashboard',
    name: 'VolunteerDashboard',
    component: VolunteerDashboardView,
    meta: { requiresAuth: true, role: 'volunteer' },
  },
  {
    path: '/admin-dashboard',
    name: 'AdminDashboard',
    component: AdminDashboardView,
    meta: { requiresAuth: true, role: 'admin' },
  },
  {
    path: '/admin/tree-inventory',
    name: 'TreeInventory',
    component: () => import('../views/TreeInventoryView.vue'),
    meta: { requiresAuth: true, role: 'admin' },
  },
  {
    path: '/admin/volunteer-hours',
    name: 'VolunteerHours',
    component: () => import('../views/VolunteerHoursView.vue'),
    meta: { requiresAuth: true, role: 'admin' },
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

export default router
