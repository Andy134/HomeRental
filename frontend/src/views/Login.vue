<template>
  <div class="row justify-content-center">
    <div class="col-md-4">
      <h3>Login</h3>
      <form @submit.prevent="submit">
        <div class="mb-3">
          <label class="form-label">Username</label>
          <input v-model="username" class="form-control" />
        </div>
        <div class="mb-3">
          <label class="form-label">Password</label>
          <input v-model="password" type="password" class="form-control" />
        </div>
        <button class="btn btn-primary">Login</button>
      </form>
      <div v-if="error" class="alert alert-danger mt-3">{{ error }}</div>
    </div>
  </div>
</template>

<script>
import { authService } from '../services/auth'
export default {
  data() { return { username: '', password: '', error: null } },
  methods: {
    async submit() {
      try {
        await authService.login(this.username, this.password)
        this.$router.push({ name: 'Home' })
      } catch (err) {
        this.error = err.response?.data?.message || 'Login failed'
      }
    }
  }
}
</script>
