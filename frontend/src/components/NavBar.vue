<template>
  <header class="bg-light py-2">
    <div class="container-fluid d-flex justify-content-between align-items-center">
      <div class="d-flex align-items-center gap-3">
        <a class="navbar-brand mb-0 h1" href="#">HomeRental</a>
      </div>
      <div class="d-flex align-items-center">
        <div v-if="user" class="me-3">Hi, {{ user.name || user.username }}</div>
        <button v-if="user" class="btn btn-outline-secondary" @click="logout">Logout</button>
        <router-link v-else class="btn btn-primary" to="/login">Login</router-link>
      </div>
    </div>
  </header>
</template>

<script>
import { authService } from '../services/auth'
export default {
  data() { return { user: authService.getUser() } },
  created() {
    this._onAuth = () => { this.user = authService.getUser() }
    window.addEventListener('authChanged', this._onAuth)
  },
  beforeUnmount() { window.removeEventListener('authChanged', this._onAuth) },
  methods: { logout() { authService.logout(); this.user = null; this.$router.push({ name: 'Login' }) } }
}
</script>
