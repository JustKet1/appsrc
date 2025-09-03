// router/index.js
import { createRouter, createWebHistory } from 'vue-router'
import OrganizationList from '../components/OrganizationList.vue'
import OrganizationForm from '../components/OrganizationForm.vue'

const routes = [
  {
    path: '/',
    name: 'OrganizationList',
    component: OrganizationList
  },
  {
    path: '/add',
    name: 'OrganizationForm',
    component: OrganizationForm
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router