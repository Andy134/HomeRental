<template>
  <div>
    <h2>Dashboard</h2>
    <p>Welcome to the admin dashboard.</p>

    <div v-if="!isAdmin" class="alert alert-info">User list is visible to admins only.</div>

    <div v-else>
      <div class="row mt-4">
        <div class="col-md-6">
          <div class="d-flex justify-content-between align-items-center">
            <h4 class="mb-0">Recent Users</h4>
            <span class="badge bg-primary">{{ totalUsers }}</span>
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
  </div>
</template>

<script>
import api from '../services/api'
import { authService } from '../services/auth'

export default {
  data() {
    return { users: [], totalUsers: 0, isAdmin: authService.getUser()?.role === 'admin' }
  },
  async created() {
    if (!this.isAdmin) return
    try {
      const res = await api.get('/users')
      this.totalUsers = Array.isArray(res.data) ? res.data.length : 0
      this.users = (Array.isArray(res.data) ? res.data : []).slice(0, 10)
    } catch (err) {
      console.error('Failed to load users', err)
    }
  }
}
</script>
