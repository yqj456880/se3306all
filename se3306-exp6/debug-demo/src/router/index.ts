import { createRouter, createWebHistory } from 'vue-router'
import UserProfile from '../views/UserProfile.vue'
import FansList from '../views/FansList.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/user/42' },
    { path: '/user/:id(\\d+)', component: UserProfile },
    { path: '/user/:id(\\d+)/fans', component: FansList },
  ],
})

export default router