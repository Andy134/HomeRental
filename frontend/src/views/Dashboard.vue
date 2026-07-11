<template>
  <div>
    <h2>Dashboard</h2>
    <p>Welcome to the admin dashboard.</p>

    <div v-if="!isAdmin" class="alert alert-info">User list is visible to admins only.</div>

    <div v-else>
      <div class="row mt-4 g-4">
        <div class="col-md-6">
          <div class="card shadow-sm h-100">
            <div class="card-body">
              <div class="d-flex justify-content-between align-items-center">
                <h4 class="mb-0">Recent Users</h4>
                <div class="d-flex align-items-center gap-2">
                  <span class="badge bg-primary">{{ totalUsers }}</span>
                  <router-link class="btn btn-sm btn-outline-primary" to="/users">Quản lý user</router-link>
                </div>
              </div>
              <table class="table table-sm table-striped mt-2">
                <thead><tr><th>Username</th><th>Name</th><th>Email</th><th>Role</th></tr></thead>
                <tbody>
                  <tr v-for="u in users" :key="u._id">
                    <td>{{ u.username }}</td>
                    <td>{{ u.name }}</td>
                    <td>{{ u.email }}</td>
                    <td>{{ u.role }}</td>
                  </tr>
                </tbody>
              </table>
              <div v-if="users.length===0" class="text-muted">No users found.</div>
            </div>
          </div>
        </div>

        <div class="col-md-6">
          <div class="card shadow-sm h-100">
            <div class="card-body">
              <div class="d-flex justify-content-between align-items-center">
                <h4 class="mb-0">Monthly Billing Summary</h4>
                <div class="d-flex align-items-center gap-2">
                  <span class="badge bg-info text-dark">{{ currentMonthLabel }}</span>
                  <router-link class="btn btn-sm btn-outline-info" to="/monthly-billing">Xem hàng tháng</router-link>
                </div>
              </div>
              <div class="mt-3">
                <div class="mb-2"><strong>Total pending:</strong> {{ formatCurrency(totalPendingAmount) }}</div>
                <div class="mb-2"><strong>Draft records:</strong> {{ draftCount }}</div>
                <div><strong>Overdue:</strong> {{ overdueCount }}</div>
              </div>
              <div v-if="overdueEntries.length" class="mt-3">
                <div class="text-danger fw-bold mb-2">Overdue payments</div>
                <ul class="list-group">
                  <li v-for="item in overdueEntries" :key="item._id" class="list-group-item list-group-item-danger">
                    <div class="d-flex justify-content-between align-items-center gap-2">
                      <div>
                        <div>{{ item.room_id?.room_code || '-' }} - {{ item.tenant_user_id?.full_name || item.tenant_user_id?.username || '-' }}</div>
                        <div class="small text-danger">Quá hạn {{ item.overdueDays }} ngày</div>
                      </div>
                      <span>{{ formatCurrency(item.total_amount) }}</span>
                    </div>
                  </li>
                </ul>
              </div>
              <div v-else class="text-muted mt-3">No overdue payments for this month.</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import api from '../services/api'
import { authService } from '../services/auth'
import { Bar } from 'vue-chartjs'
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js'

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend)

export default {
  components: { Bar },
  data() {
    return {
      users: [],
      totalUsers: 0,
      isAdmin: authService.getUser()?.role === 'admin',
      monthlyEntries: [],
      currentMonth: this.getCurrentMonth(),
      expenses: [],
      chartData: { labels: [], datasets: [] },
      chartOptions: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: { display: true, position: 'top' },
          title: { display: true, text: 'Thu Chi Hàng Tháng' }
        },
        scales: {
          y: { beginAtZero: true, ticks: { callback: (value) => new Intl.NumberFormat('vi-VN').format(value) } }
        }
      }
    }
  },
  computed: {
    currentMonthLabel() {
      return this.currentMonth.replace('-', '/').replace(/(\d{4})\/(\d{2})/, '$2/$1')
    },
    totalPendingAmount() {
      return this.monthlyEntries.filter(item => item.status === 'pending' || item.status === 'draft').reduce((sum, item) => sum + (Number(item.total_amount) || 0), 0)
    },
    draftCount() {
      return this.monthlyEntries.filter(item => item.status === 'draft').length
    },
    overdueEntries() {
      const today = new Date()
      const currentYear = today.getFullYear()
      const currentMonth = today.getMonth() + 1
      const monthLabel = `${currentYear}-${String(currentMonth).padStart(2, '0')}`

      return this.monthlyEntries
        .filter(item => {
          if (item.status === 'paid' || item.status === 'cancelled') return false
          if (item.month !== monthLabel) return false

          const endDay = Number(item.payment_end_day || 31)
          return today.getDate() > endDay
        })
        .map(item => {
          const endDay = Number(item.payment_end_day || 31)
          return {
            ...item,
            overdueDays: Math.max(0, today.getDate() - endDay)
          }
        })
    },
    overdueCount() {
      return this.overdueEntries.length
    }
  },
  async created() {
    if (!this.isAdmin) return
    try {
      const [usersRes, monthlyRes, expensesRes] = await Promise.all([
        api.get('/users'),
        api.get('/monthly-billings'),
        api.get('/expenses')
      ])
      this.totalUsers = Array.isArray(usersRes.data) ? usersRes.data.length : 0
      this.users = (Array.isArray(usersRes.data) ? usersRes.data : []).slice(0, 10)
      this.monthlyEntries = Array.isArray(monthlyRes.data) ? monthlyRes.data : []
      this.expenses = Array.isArray(expensesRes.data) ? expensesRes.data : []
      this.buildChartData()
    } catch (err) {
      console.error('Failed to load dashboard data', err)
    }
  },
  methods: {
    getCurrentMonth() {
      const now = new Date()
      return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
    },
    formatCurrency(value) {
      return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value || 0)
    },
    buildChartData() {
      const monthlyData = {}
      const now = new Date()
      const currentMonth = now.getMonth()
      const currentYear = now.getFullYear()

      // Initialize last 6 months
      for (let i = 5; i >= 0; i--) {
        const date = new Date(currentYear, currentMonth - i, 1)
        const month = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
        monthlyData[month] = { income: 0, expenses: 0 }
      }

      // Add income from paid monthly billings
      this.monthlyEntries
        .filter(item => item.status === 'paid')
        .forEach(item => {
          if (monthlyData[item.month]) {
            monthlyData[item.month].income += Number(item.total_amount) || 0
          }
        })

      // Add expenses
      this.expenses.forEach(item => {
        const expenseDate = new Date(item.date)
        const month = `${expenseDate.getFullYear()}-${String(expenseDate.getMonth() + 1).padStart(2, '0')}`
        if (monthlyData[month]) {
          monthlyData[month].expenses += Number(item.amount) || 0
        }
      })

      // Convert to chart format
      const labels = Object.keys(monthlyData).map(m => {
        const [year, month] = m.split('-')
        return `T${month}/${year}`
      })
      const income = Object.values(monthlyData).map(d => d.income)
      const expenses = Object.values(monthlyData).map(d => d.expenses)

      this.chartData = {
        labels,
        datasets: [
          {
            label: 'Thu nhập',
            data: income,
            backgroundColor: 'rgba(75, 192, 75, 0.6)',
            borderColor: 'rgba(75, 192, 75, 1)',
            borderWidth: 1
          },
          {
            label: 'Chi phí',
            data: expenses,
            backgroundColor: 'rgba(255, 99, 99, 0.6)',
            borderColor: 'rgba(255, 99, 99, 1)',
            borderWidth: 1
          }
        ]
      }
    }
  }
}
</script>
