<template>
  <aside class="bg-white vh-100 border-end p-3">
    <nav class="nav flex-column">
      <router-link class="nav-link" to="/">Dashboard</router-link>
      <router-link v-if="user?.role==='admin'" class="nav-link" to="/users">User Management</router-link>
    </nav>
  </aside>
</template>

<script>
import { authService } from '../services/auth'
export default {
  data() { return { user: authService.getUser() } },
  created() { this._onAuth = () => { this.user = authService.getUser() }; window.addEventListener('authChanged', this._onAuth) },
  beforeUnmount() { window.removeEventListener('authChanged', this._onAuth) }
}
</script>
