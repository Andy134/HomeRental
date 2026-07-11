<template>
  <div>
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h2>Quản lý phòng</h2>
      <button class="btn btn-success" @click="openModal">Thêm phòng</button>
    </div>

    <div class="table-responsive">
      <table class="table table-striped align-middle">
        <thead>
          <tr>
            <th>Mã phòng</th>
            <th>Loại phòng</th>
            <th>Tiện ích</th>
            <th>Giá</th>
            <th>Trạng thái</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="room in rooms" :key="room._id">
            <td>{{ room.room_code }}</td>
            <td>{{ room.room_type || '-' }}</td>
            <td>{{ room.amenities || '-' }}</td>
            <td>{{ formatCurrency(room.price) }}</td>
            <td>{{ room.status }}</td>
            <td>
              <button class="btn btn-sm btn-primary me-1" @click="startEdit(room)">Edit</button>
              <button class="btn btn-sm btn-danger" @click="remove(room._id)">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="showModal" class="modal fade show d-block" tabindex="-1" style="background: rgba(0,0,0,0.5)">
      <div class="modal-dialog modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">{{ editing ? 'Cập nhật phòng' : 'Thêm phòng' }}</h5>
            <button type="button" class="btn-close" @click="closeModal"></button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="editing ? updateRoom() : createRoom()">
              <div class="row g-3">
                <div class="col-md-6">
                  <label class="form-label">Mã phòng</label>
                  <input v-model="form.room_code" class="form-control" required />
                </div>
                <div class="col-md-6">
                  <label class="form-label">Giá</label>
                  <input v-model.number="form.price" type="number" min="0" class="form-control" />
                </div>

                <div class="col-md-6">
                  <label class="form-label">Loại phòng</label>
                  <textarea v-model="form.room_type" class="form-control" rows="2"></textarea>
                </div>
                <div class="col-md-6">
                  <label class="form-label">Tiện ích</label>
                  <textarea v-model="form.amenities" class="form-control" rows="2"></textarea>
                </div>

                <div class="col-md-6">
                  <label class="form-label">Trạng thái</label>
                  <select v-model="form.status" class="form-select">
                    <option value="Đang ở">Đang ở</option>
                    <option value="Trống">Trống</option>
                    <option value="Đã cọc">Đã cọc</option>
                    <option value="Đang bảo trì">Đang bảo trì</option>
                  </select>
                </div>
              </div>

              <div class="mt-4 d-flex justify-content-end">
                <button type="button" class="btn btn-secondary me-2" @click="closeModal">Hủy</button>
                <button class="btn btn-success">{{ editing ? 'Lưu' : 'Thêm' }}</button>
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
  room_code: '',
  room_type: '',
  amenities: '',
  price: 0,
  status: 'Trống'
})

export default {
  data() {
    return {
      rooms: [],
      form: defaultForm(),
      editing: false,
      editId: null,
      showModal: false
    }
  },
  created() { this.load() },
  methods: {
    async load() {
      const res = await api.get('/rooms')
      this.rooms = res.data
    },
    formatCurrency(value) {
      const num = Number(value || 0)
      return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(num)
    },
    getUserLabel(user) {
      if (!user) return '-'
      if (typeof user === 'string') return user
      return user.full_name || user.username || '-'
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
    async createRoom() {
      await api.post('/rooms', this.form)
      this.closeModal()
      await this.load()
    },
    startEdit(room) {
      this.editing = true
      this.editId = room._id
      this.form = {
        room_code: room.room_code || '',
        room_type: room.room_type || '',
        amenities: room.amenities || '',
        price: room.price || 0,
        status: room.status || 'Trống'
      }
      this.showModal = true
    },
    async updateRoom() {
      await api.put(`/rooms/${this.editId}`, this.form)
      this.closeModal()
      await this.load()
    },
    async remove(id) {
      if (!confirm('Delete room?')) return
      await api.delete(`/rooms/${id}`)
      await this.load()
    }
  }
}
</script>
