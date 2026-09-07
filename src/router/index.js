import { createRouter, createWebHistory } from 'vue-router'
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
  { path: '/volunteer-dashboard', name: 'VolunteerDashboard', component: VolunteerDashboardView },
  { path: '/admin-dashboard', name: 'AdminDashboard', component: AdminDashboardView },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
