import { createRouter, createWebHistory } from 'vue-router'
import Login from '../views/Login.vue'
import Dashboard from '../views/Dashboard.vue'
import Users from '../views/Users.vue'
import Rooms from '../views/Rooms.vue'
import Contracts from '../views/Contracts.vue'
import MonthlyBilling from '../views/MonthlyBilling.vue'
import ReceiptView from '../views/ReceiptView.vue'
import Expenses from '../views/Expenses.vue'
import { authService } from '../services/auth'

const routes = [
  { path: '/', name: 'Home', component: Dashboard, meta: { requiresAuth: true } },
  { path: '/login', name: 'Login', component: Login },
  { path: '/users', name: 'Users', component: Users, meta: { requiresAuth: true, requiresAdmin: true } },
  { path: '/rooms', name: 'Rooms', component: Rooms, meta: { requiresAuth: true, requiresAdmin: true } },
  { path: '/contracts', name: 'Contracts', component: Contracts, meta: { requiresAuth: true, requiresAdmin: true } },
  { path: '/monthly-billing', name: 'MonthlyBilling', component: MonthlyBilling, meta: { requiresAuth: true, requiresAdmin: true } },
  { path: '/expenses', name: 'Expenses', component: Expenses, meta: { requiresAuth: true, requiresAdmin: true } },
  { path: '/receipt/:id', name: 'ReceiptView', component: ReceiptView }
]

const router = createRouter({ history: createWebHistory(), routes })

router.beforeEach((to, from, next) => {
  const user = authService.getUser()
  if (to.meta.requiresAuth && !authService.isAuthenticated()) return next({ name: 'Login' })
  if (to.meta.requiresAdmin && user?.role !== 'admin') return next({ name: 'Home' })
  next()
})

export default router
