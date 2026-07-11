<template>
  <div>
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h2>Quản lý người thuê</h2>
      <button class="btn btn-success" @click="openModal">Đăng ký mới</button>
    </div>

    <div class="table-responsive">
      <table class="table table-striped align-middle">
        <thead>
          <tr>
            <th>Username</th>
            <th>Tên</th>
            <th>CCCD</th>
            <th>Điện thoại</th>
            <th>Biển số</th>
            <th>Tiền cọc</th>
            <th>Ngày bắt đầu</th>
            <th>Ngày kết thúc</th>
            <th>Trạng thái</th>
            <th>Giấy tờ</th>
            <th>Ghi chú</th>
            <th>Role</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="u in users" :key="u._id">
            <td>{{ u.username }}</td>
            <td>{{ u.full_name || u.name || '-' }}</td>
            <td>{{ u.cccd || '-' }}</td>
            <td>{{ u.phone || '-' }}</td>
            <td>{{ u.license_plate || '-' }}</td>
            <td>{{ formatCurrency(u.deposit_amount) }}</td>
            <td>{{ u.start_date || '-' }}</td>
            <td>{{ u.end_date || '-' }}</td>
            <td>{{ u.status || 'active' }}</td>
            <td>{{ u.documents || '-' }}</td>
            <td>{{ u.notes || '-' }}</td>
            <td>{{ u.role }}</td>
            <td>
              <button class="btn btn-sm btn-primary me-1" @click="startEdit(u)">Edit</button>
              <button class="btn btn-sm btn-danger" @click="remove(u._id)">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="showModal" class="modal fade show d-block" tabindex="-1" style="background: rgba(0,0,0,0.5)">
      <div class="modal-dialog modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">{{ editing ? 'Cập nhật người thuê' : 'Đăng ký người thuê' }}</h5>
            <button type="button" class="btn-close" @click="closeModal"></button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="editing ? updateUser() : createUser()">
              <div class="row g-3">
                <div class="col-md-6">
                  <label class="form-label">Username</label>
                  <input v-model="form.username" class="form-control" :disabled="editing" required />
                </div>
                <div class="col-md-6">
                  <label class="form-label">Password</label>
                  <input v-model="form.password" type="password" class="form-control" :required="!editing" :placeholder="editing ? 'Để trống nếu không đổi' : 'password'" />
                </div>
                <div class="col-md-6">
                  <label class="form-label">Email</label>
                  <input v-model="form.email" type="email" class="form-control" />
                </div>
                <div class="col-md-6">
                  <label class="form-label">Vai trò</label>
                  <select v-model="form.role" class="form-select">
                    <option value="user">user</option>
                    <option value="admin">admin</option>
                  </select>
                </div>
                <div class="col-md-6">
                  <label class="form-label">Tên</label>
                  <input v-model="form.full_name" class="form-control" />
                </div>
                <div class="col-md-6">
                  <label class="form-label">CCCD</label>
                  <input v-model="form.cccd" class="form-control" />
                </div>
                <div class="col-md-6">
                  <label class="form-label">Điện thoại</label>
                  <input v-model="form.phone" class="form-control" />
                </div>
                <div class="col-md-6">
                  <label class="form-label">Biển số</label>
                  <input v-model="form.license_plate" class="form-control" />
                </div>
                <div class="col-md-6">
                  <label class="form-label">Tiền cọc</label>
                  <input v-model.number="form.deposit_amount" type="number" min="0" class="form-control" />
                </div>
                <div class="col-md-6">
                  <label class="form-label">Trạng thái</label>
                  <select v-model="form.status" class="form-select">
                    <option value="active">active</option>
                    <option value="inactive">inactive</option>
                    <option value="pending">pending</option>
                    <option value="expired">expired</option>
                  </select>
                </div>
                <div class="col-md-6">
                  <label class="form-label">Ngày bắt đầu</label>
                  <input v-model="form.start_date" type="date" class="form-control" />
                </div>
                <div class="col-md-6">
                  <label class="form-label">Ngày kết thúc</label>
                  <input v-model="form.end_date" type="date" class="form-control" />
                </div>
                <div class="col-12">
                  <label class="form-label">Giấy tờ</label>
                  <input v-model="form.documents" class="form-control" />
                </div>
                <div class="col-12">
                  <label class="form-label">Ghi chú</label>
                  <textarea v-model="form.notes" class="form-control" rows="3"></textarea>
                </div>
              </div>

              <div class="mt-4 d-flex justify-content-end">
                <button type="button" class="btn btn-secondary me-2" @click="closeModal">Hủy</button>
                <button class="btn btn-success">{{ editing ? 'Lưu' : 'Đăng ký' }}</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import api from '../services/api'

const defaultForm = () => ({
  username: '',
  password: '',
  email: '',
  role: 'user',
  full_name: '',
  cccd: '',
  phone: '',
  license_plate: '',
  deposit_amount: 0,
  start_date: '',
  end_date: '',
  status: 'active',
  documents: '',
  notes: ''
})

export default {
  data() {
    return {
      users: [],
      form: defaultForm(),
      editing: false,
      editId: null,
      showModal: false
    }
  },
  created() { this.load() },
  methods: {
    async load() { const res = await api.get('/users'); this.users = res.data },
    formatCurrency(value) {
      const num = Number(value || 0)
      return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(num)
    },
    openModal() {
      this.editing = false
      this.editId = null
      this.form = defaultForm()
      this.showModal = true
    },
    closeModal() {
      this.editing = false
      this.editId = null
      this.form = defaultForm()
      this.showModal = false
    },
    async createUser() {
      await api.post('/users', this.form)
      this.closeModal()
      await this.load()
    },
    startEdit(u) {
      this.editing = true
      this.editId = u._id
      this.form = {
        username: u.username,
        password: '',
        email: u.email || '',
        role: u.role || 'user',
        full_name: u.full_name || u.name || '',
        cccd: u.cccd || '',
        phone: u.phone || '',
        license_plate: u.license_plate || '',
        deposit_amount: u.deposit_amount || 0,
        start_date: u.start_date || '',
        end_date: u.end_date || '',
        status: u.status || 'active',
        documents: u.documents || '',
        notes: u.notes || ''
      }
      this.showModal = true
    },
    async updateUser() {
      const payload = { ...this.form }
      if (!payload.password) delete payload.password
      await api.put(`/users/${this.editId}`, payload)
      this.closeModal()
      await this.load()
    },
    async remove(id) { if (!confirm('Delete user?')) return; await api.delete(`/users/${id}`); await this.load() }
  }
}
</script>
