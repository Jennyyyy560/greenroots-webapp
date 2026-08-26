import { createRouter, createWebHistory } from 'vue-router'

import HomeView from '../views/HomeView.vue'
import ProgramsView from '../views/ProgramsView.vue'
import ExploreView from '../views/ExploreView.vue'
import GetInvolvedView from '../views/GetInvolvedView.vue'
import ContactView from '../views/ContactView.vue'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: HomeView,
  },
  {
    path: '/programs',
    name: 'Programs',
    component: ProgramsView,
  },
  {
    path: '/explore',
    name: 'Explore',
    component: ExploreView,
  },
  {
    path: '/get-involved',
    name: 'GetInvolved',
    component: GetInvolvedView,
  },
  {
    path: '/contact',
    name: 'Contact',
    component: ContactView,
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
