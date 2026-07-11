<template>
  <div>
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h2>Quản lý hợp đồng</h2>
      <button class="btn btn-success" @click="openModal">Tạo hợp đồng</button>
    </div>

    <table class="table table-striped">
      <thead>
        <tr>
          <th>Mã hợp đồng</th>
          <th>Mã phòng</th>
          <th>Người thuê</th>
          <th>Người ở cùng</th>
          <th>Tiền cọc</th>
          <th>Ngày bắt đầu</th>
          <th>Ngày kết thúc</th>
          <th>Số lượng người</th>
          <th>Giá phòng</th>
          <th>Đơn giá điện (kWh)</th>
          <th>Đơn giá nước (người)</th>
          <th>Phí dịch vụ (người)</th>
          <th>Trạng thái</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="c in contracts" :key="c._id">
          <td>{{ c.contract_code }}</td>
          <td>{{ c.room_id?.room_code || '-' }}</td>
          <td>{{ c.tenant_user_id?.full_name || c.tenant_user_id?.username || '-' }}</td>
          <td>{{ (c.co_tenant_user_ids || []).map(u => u.full_name || u.username).join(', ') }}</td>
          <td>{{ formatCurrency(c.deposit_amount) }}</td>
          <td>{{ formatDate(c.start_date) }}</td>
          <td>{{ formatDate(c.end_date) }}</td>
          <td>{{ c.number_of_people }}</td>
          <td>{{ formatCurrency(c.room_price) }}</td>
          <td>{{ formatCurrency(c.price_per_kwh) }}</td>
          <td>{{ formatCurrency(c.price_per_water_per_person) }}</td>
          <td>{{ formatCurrency(c.service_fee_per_person) }}</td>
          <td>
            <div class="d-flex align-items-center gap-2">
              <span class="status-badge" :class="getStatusBadgeClass(c.status)"></span>
              <span>{{ getStatusLabel(c.status) }}</span>
            </div>
          </td>
          <td>
            <div class="d-flex gap-2">
              <button class="btn btn-sm btn-outline-info" @click="viewDetail(c)" title="Xem chi tiết">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M10.5 8a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0"/>
                  <path d="M0 8s3-5.5 8-5.5S16 8 16 8s-3 5.5-8 5.5S0 8 0 8m8 3.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7"/>
                </svg>
              </button>
              <button class="btn btn-sm btn-outline-primary" @click="startEdit(c)" title="Chỉnh sửa">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M12.854.146a.5.5 0 0 0-.707 0L10.5 1.793 14.207 5.5l1.647-1.647a.5.5 0 0 0 0-.708zm-1.414 1.414L11.207 2.5 3.5 10.207 1.647 1.647 8.5-8.5z"/>
                  <path d="M.5 13.5A.5.5 0 0 0 1 14v.5a.5.5 0 0 0 .5.5H2a.5.5 0 0 0 .5-.5V14a.5.5 0 0 0-.5-.5z"/>
                </svg>
              </button>
              <button class="btn btn-sm btn-outline-danger" @click="remove(c._id)" title="Xóa">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M5.5 5.5A.5.5 0 0 1 6 5h4a.5.5 0 0 1 .5.5v7a.5.5 0 0 1-.5.5H6a.5.5 0 0 1-.5-.5z"/>
                  <path d="M11 4.5V3a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v1.5H2.5a.5.5 0 0 0 0 1h.5v8a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-8h.5a.5.5 0 0 0 0-1zm-6-.5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v1H5z"/>
                </svg>
              </button>
            </div>
          </td>
        </tr>
      </tbody>
    </table>

    <div v-if="showDetailModal" class="modal fade show d-block" tabindex="-1" style="background: rgba(0,0,0,0.5)">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <div class="d-flex align-items-center gap-2">
              <span class="status-badge" :class="getStatusBadgeClass(selectedContract?.status)"></span>
              <h5 class="modal-title mb-0">Chi tiết hợp đồng</h5>
            </div>
            <button type="button" class="btn-close" @click="closeDetailModal"></button>
          </div>
          <div v-if="selectedContract" class="modal-body">
            <div class="row g-3">
              <div class="col-md-6">
                <p class="mb-2"><strong>Mã hợp đồng:</strong> {{ selectedContract.contract_code || '-' }}</p>
              </div>
              <div class="col-md-6">
                <p class="mb-2"><strong>Mã phòng:</strong> {{ selectedContract.room_id?.room_code || '-' }}</p>
              </div>
              <div class="col-md-6">
                <p class="mb-2"><strong>Người thuê:</strong> {{ selectedContract.tenant_user_id?.full_name || selectedContract.tenant_user_id?.username || '-' }}</p>
              </div>
              <div class="col-md-6">
                <p class="mb-2"><strong>Người ở cùng:</strong> {{ getCoTenantsLabel(selectedContract.co_tenant_user_ids) }}</p>
              </div>
              <div class="col-md-6">
                <p class="mb-2"><strong>Tiền cọc:</strong> {{ formatCurrency(selectedContract.deposit_amount) }}</p>
              </div>
              <div class="col-md-6">
                <p class="mb-2"><strong>Số lượng người:</strong> {{ selectedContract.number_of_people || '-' }}</p>
              </div>
              <div class="col-md-6">
                <p class="mb-2"><strong>Giá phòng:</strong> {{ formatCurrency(selectedContract.room_price) }}</p>
              </div>
              <div class="col-md-6">
                <p class="mb-2"><strong>Đơn giá điện:</strong> {{ formatCurrency(selectedContract.price_per_kwh) }}</p>
              </div>
              <div class="col-md-6">
                <p class="mb-2"><strong>Đơn giá nước:</strong> {{ formatCurrency(selectedContract.price_per_water_per_person) }}</p>
              </div>
              <div class="col-md-6">
                <p class="mb-2"><strong>Phí dịch vụ:</strong> {{ formatCurrency(selectedContract.service_fee_per_person) }}</p>
              </div>
              <div class="col-md-6">
                <p class="mb-2"><strong>Ngày bắt đầu:</strong> {{ formatDate(selectedContract.start_date) }}</p>
              </div>
              <div class="col-md-6">
                <p class="mb-2"><strong>Ngày kết thúc:</strong> {{ formatDate(selectedContract.end_date) }}</p>
              </div>
              <div class="col-md-6">
                <p class="mb-2"><strong>Ngày bắt đầu thanh toán:</strong> {{ selectedContract.payment_start_date || '-' }}</p>
              </div>
              <div class="col-md-6">
                <p class="mb-2"><strong>Ngày kết thúc thanh toán:</strong> {{ selectedContract.payment_end_date || '-' }}</p>
              </div>
              <div class="col-12">
                <p class="mb-2"><strong>Trạng thái:</strong> {{ getStatusLabel(selectedContract.status) }}</p>
              </div>
              <div class="col-12">
                <p class="mb-0"><strong>Ghi chú:</strong> {{ selectedContract.notes || 'Không có' }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-if="showModal" class="modal fade show d-block" tabindex="-1" style="background: rgba(0,0,0,0.5)">
      <div class="modal-dialog modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">{{ editing ? 'Cập nhật hợp đồng' : 'Tạo hợp đồng' }}</h5>
            <button type="button" class="btn-close" @click="closeModal"></button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="editing ? updateContract() : createContract()">
              <div class="row g-3">
                <div class="col-md-4">
                  <label class="form-label">Mã hợp đồng</label>
                  <input v-model="form.contract_code" class="form-control" required />
                </div>
                <div class="col-md-4">
                  <label class="form-label">Mã phòng</label>
                  <select v-model="form.room_id" class="form-select" required>
                    <option :value="''">-- Chọn phòng --</option>
                    <option v-for="r in rooms" :key="r._id" :value="r._id">{{ r.room_code }}</option>
                  </select>
                </div>
                <div class="col-md-4">
                  <label class="form-label">Người thuê</label>
                  <select v-model="form.tenant_user_id" class="form-select" required>
                    <option :value="''">-- Chọn người thuê --</option>
                    <option v-for="u in users" :key="u._id" :value="u._id">{{ u.full_name || u.username }}</option>
                  </select>
                </div>

                <div class="col-md-6">
                  <label class="form-label">Người ở cùng</label>
                  <select v-model="form.co_tenant_user_ids" class="form-select" multiple size="5">
                    <option v-for="u in users" :key="u._id" :value="u._id">{{ u.full_name || u.username }}</option>
                  </select>
                  <div class="form-text">Có thể chọn nhiều người ở cùng bằng cách giữ Ctrl/Cmd.</div>
                </div>

                <div class="col-md-3">
                  <label class="form-label">Tiền cọc</label>
                  <input v-model.number="form.deposit_amount" type="number" min="0" class="form-control" />
                </div>

                <div class="col-md-3">
                  <label class="form-label">Số lượng người</label>
                  <input v-model.number="form.number_of_people" type="number" min="1" class="form-control" />
                </div>

                <div class="col-md-4">
                  <label class="form-label">Giá phòng</label>
                  <input v-model.number="form.room_price" type="number" min="0" class="form-control" />
                </div>
                <div class="col-md-4">
                  <label class="form-label">Đơn giá điện (kWh)</label>
                  <input v-model.number="form.price_per_kwh" type="number" min="0" class="form-control" />
                </div>
                <div class="col-md-4">
                  <label class="form-label">Đơn giá nước (theo người)</label>
                  <input v-model.number="form.price_per_water_per_person" type="number" min="0" class="form-control" />
                </div>
                <div class="col-md-4">
                  <label class="form-label">Phí dịch vụ (theo người)</label>
                  <input v-model.number="form.service_fee_per_person" type="number" min="0" class="form-control" />
                </div>

                <div class="col-md-4">
                  <label class="form-label">Ngày bắt đầu</label>
                  <input v-model="form.start_date" type="date" class="form-control" required />
                </div>
                <div class="col-md-4">
                  <label class="form-label">Ngày kết thúc</label>
                  <input v-model="form.end_date" type="date" class="form-control" required />
                </div>
                <div class="col-md-4">
                  <label class="form-label">Trạng thái</label>
                  <select v-model="form.status" class="form-select" required>
                    <option value="effective">Hiệu lực</option>
                    <option value="expired">Hết hiệu lực</option>
                    <option value="draft">Bản nháp</option>
                  </select>
                </div>

                <div class="col-md-4">
                  <label class="form-label">Ngày bắt đầu thanh toán</label>
                  <input v-model.number="form.payment_start_date" type="number" min="1" max="31" class="form-control" />
                </div>
                <div class="col-md-4">
                  <label class="form-label">Ngày kết thúc thanh toán</label>
                  <input v-model.number="form.payment_end_date" type="number" min="1" max="31" class="form-control" />
                </div>

                <div class="col-12">
                  <label class="form-label">Ghi chú</label>
                  <textarea v-model="form.notes" class="form-control" rows="3"></textarea>
                </div>
              </div>

              <div class="mt-4 d-flex justify-content-end">
                <button type="button" class="btn btn-secondary me-2" @click="closeModal">Hủy</button>
                <button class="btn btn-success">{{ editing ? 'Lưu' : 'Tạo' }}</button>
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
  contract_code: '',
  room_id: '',
  tenant_user_id: '',
  co_tenant_user_ids: [],
  deposit_amount: 0,
  start_date: '',
  end_date: '',
  number_of_people: 1,
  room_price: 0,
  price_per_kwh: 0,
  price_per_water_per_person: 0,
  service_fee_per_person: 0,
  status: 'draft',
  payment_start_date: 1,
  payment_end_date: 31,
  notes: ''
})

export default {
  data() {
    return { contracts: [], rooms: [], users: [], form: defaultForm(), editing: false, editId: null, showModal: false, showDetailModal: false, selectedContract: null }
  },
  created() { this.load(); this.loadAux() },
  methods: {
    async load() { const res = await api.get('/contracts'); this.contracts = res.data },
    async loadAux() { const r = await api.get('/rooms'); const u = await api.get('/users'); this.rooms = r.data; this.users = u.data },
    formatCurrency(v) {
      const amount = Number(v || 0)
      return new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 }).format(amount) + ' ₫'
    },
    formatDate(d) { return d ? new Date(d).toLocaleDateString() : '-' },
    getStatusLabel(status) {
      return {
        effective: 'Hiệu lực',
        expired: 'Hết hiệu lực',
        draft: 'Bản nháp'
      }[status] || status || '-'
    },
    getStatusBadgeClass(status) {
      return {
        effective: 'status-badge--effective',
        expired: 'status-badge--expired',
        draft: 'status-badge--draft'
      }[status] || 'status-badge--draft'
    },
    getCoTenantsLabel(coTenants) {
      if (!Array.isArray(coTenants) || coTenants.length === 0) return '-'
      return coTenants.map(user => user.full_name || user.username || '-').join(', ')
    },
    formatDateForInput(d) {
      if (!d) return ''
      const date = new Date(d)
      if (Number.isNaN(date.getTime())) return ''
      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      return `${year}-${month}-${day}`
    },
    formatDayOfMonth(v) {
      if (v === null || v === undefined || v === '') return ''
      const num = Number(v)
      if (Number.isNaN(num)) return ''
      return Math.min(31, Math.max(1, Math.trunc(num)))
    },
    openModal() { this.editing = false; this.editId = null; this.form = defaultForm(); this.showModal = true },
    closeModal() { this.editing = false; this.editId = null; this.form = defaultForm(); this.showModal = false },
    viewDetail(contract) { this.selectedContract = contract; this.showDetailModal = true },
    closeDetailModal() { this.selectedContract = null; this.showDetailModal = false },
    async createContract() { await api.post('/contracts', this.form); this.closeModal(); await this.load() },
    startEdit(c) {
      this.editing = true
      this.editId = c._id
      this.form = {
        ...c,
        room_id: c.room_id?._id || c.room_id,
        tenant_user_id: c.tenant_user_id?._id || c.tenant_user_id,
        co_tenant_user_ids: (c.co_tenant_user_ids || []).map(x => x._id || x),
        start_date: this.formatDateForInput(c.start_date),
        end_date: this.formatDateForInput(c.end_date),
        payment_start_date: this.formatDayOfMonth(c.payment_start_date),
        payment_end_date: this.formatDayOfMonth(c.payment_end_date)
      }
      this.showModal = true
    },
    async updateContract() { await api.put(`/contracts/${this.editId}`, this.form); this.closeModal(); await this.load() },
    async remove(id) { if (!confirm('Delete contract?')) return; await api.delete(`/contracts/${id}`); await this.load() }
  }
}
</script>

<style scoped>
.status-badge {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  display: inline-block;
  flex-shrink: 0;
}
.status-badge--effective {
  background-color: #198754;
}
.status-badge--expired {
  background-color: #dc3545;
}
.status-badge--draft {
  background-color: #6c757d;
}
</style>
