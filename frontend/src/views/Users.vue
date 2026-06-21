<template>
  <div>
    <h2>User Management</h2>
    <form class="row g-2 mb-3" @submit.prevent="createUser">
      <div class="col-md-2"><input v-model="form.username" class="form-control" placeholder="username" required /></div>
      <div class="col-md-2"><input v-model="form.password" type="password" class="form-control" placeholder="password" required /></div>
      <div class="col-md-2"><input v-model="form.name" class="form-control" placeholder="name" /></div>
      <div class="col-md-2"><input v-model="form.email" class="form-control" placeholder="email" /></div>
      <div class="col-md-2">
        <select v-model="form.role" class="form-select">
          <option value="user">user</option>
          <option value="admin">admin</option>
        </select>
      </div>
      <div class="col-md-2"><button class="btn btn-success">Create</button></div>
    </form>

    <table class="table table-striped">
      <thead><tr><th>Username</th><th>Name</th><th>Email</th><th>Role</th><th></th></tr></thead>
      <tbody>
        <tr v-for="u in users" :key="u._id">
          <td>{{ u.username }}</td>
          <td>{{ u.name }}</td>
          <td>{{ u.email }}</td>
          <td>{{ u.role }}</td>
          <td>
            <button class="btn btn-sm btn-primary me-1" @click="startEdit(u)">Edit</button>
            <button class="btn btn-sm btn-danger" @click="remove(u._id)">Delete</button>
          </td>
        </tr>
      </tbody>
    </table>

    <div v-if="editing" class="card p-3">
      <h5>Edit User</h5>
      <form @submit.prevent="updateUser">
        <div class="mb-2"><input v-model="form.username" class="form-control" disabled /></div>
        <div class="mb-2"><input v-model="form.name" class="form-control" /></div>
        <div class="mb-2"><input v-model="form.email" class="form-control" /></div>
        <div class="mb-2">
          <select v-model="form.role" class="form-select">
            <option value="user">user</option>
            <option value="admin">admin</option>
          </select>
        </div>
        <div class="mb-2"><input v-model="form.password" type="password" class="form-control" placeholder="new password (optional)" /></div>
        <button class="btn btn-primary">Save</button>
        <button class="btn btn-secondary ms-2" @click.prevent="cancelEdit">Cancel</button>
      </form>
    </div>
  </div>
</template>

<script>
import api from '../services/api'
export default {
  data() {
    return { users: [], form: { username: '', password: '', name: '', email: '', role: 'user' }, editing: false, editId: null }
  },
  created() { this.load() },
  methods: {
    async load() { const res = await api.get('/users'); this.users = res.data },
    async createUser() {
      await api.post('/users', this.form)
      this.form = { username: '', password: '', name: '', email: '', role: 'user' }
      await this.load()
    },
    startEdit(u) { this.editing = true; this.editId = u._id; this.form = { username: u.username, name: u.name, email: u.email, role: u.role, password: '' } },
    cancelEdit() { this.editing = false; this.editId = null; this.form = { username: '', password: '', name: '', email: '', role: 'user' } },
    async updateUser() { await api.put(`/users/${this.editId}`, this.form); this.cancelEdit(); await this.load() },
    async remove(id) { if (!confirm('Delete user?')) return; await api.delete(`/users/${id}`); await this.load() }
  }
}
</script>
