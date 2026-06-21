import { createRouter, createWebHistory } from 'vue-router'
import Login from '../views/Login.vue'
import Dashboard from '../views/Dashboard.vue'
import Users from '../views/Users.vue'
import { authService } from '../services/auth'

const routes = [
  { path: '/', name: 'Home', component: Dashboard, meta: { requiresAuth: true } },
  { path: '/login', name: 'Login', component: Login },
  { path: '/users', name: 'Users', component: Users, meta: { requiresAuth: true, requiresAdmin: true } }
]

const router = createRouter({ history: createWebHistory(), routes })

router.beforeEach((to, from, next) => {
  const user = authService.getUser()
  if (to.meta.requiresAuth && !authService.isAuthenticated()) return next({ name: 'Login' })
  if (to.meta.requiresAdmin && user?.role !== 'admin') return next({ name: 'Home' })
  next()
})

export default router
