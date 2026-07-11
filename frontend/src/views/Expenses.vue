<template>
  <div>
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h2>Quản lý khoản chi</h2>
      <button class="btn btn-success" @click="openModal">Thêm khoản chi</button>
    </div>

    <div v-if="loading" class="text-muted">Đang tải dữ liệu...</div>

    <div v-else class="card shadow-sm">
      <div class="card-body">
        <div class="table-responsive">
          <table class="table table-striped align-middle">
            <thead>
              <tr>
                <th>Ngày</th>
                <th>Mô tả</th>
                <th>Số tiền</th>
                <th>Ghi chú</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="e in expenses" :key="e._id">
                <td>{{ formatDate(e.date) }}</td>
                <td>{{ e.description }}</td>
                <td class="fw-bold">{{ formatCurrency(e.amount) }}</td>
                <td>{{ e.notes || '-' }}</td>
                <td>
                  <div class="d-flex gap-2">
                    <button class="btn btn-sm btn-outline-primary" @click="startEdit(e)" title="Chỉnh sửa">
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                        <path d="M12.854.146a.5.5 0 0 0-.707 0L10.5 1.793 14.207 5.5l1.647-1.647a.5.5 0 0 0 0-.708zm-1.414 1.414L11.207 2.5 3.5 10.207 1.647 1.647 8.5-8.5z"/>
                        <path d="M.5 13.5A.5.5 0 0 0 1 14v.5a.5.5 0 0 0 .5.5H2a.5.5 0 0 0 .5-.5V14a.5.5 0 0 0-.5-.5z"/>
                      </svg>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" @click="remove(e._id)" title="Xóa">
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                        <path d="M5.5 5.5A.5.5 0 0 1 6 5h4a.5.5 0 0 1 .5.5v7a.5.5 0 0 1-.5.5H6a.5.5 0 0 1-.5-.5z"/>
                        <path d="M11 4.5V3a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v1.5H2.5a.5.5 0 0 0 0 1h.5v8a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-8h.5a.5.5 0 0 0 0-1zm-6-.5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v1H5z"/>
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
            <tfoot v-if="expenses.length > 0">
              <tr class="fw-bold border-top">
                <td colspan="2" class="text-end">Tổng cộng:</td>
                <td>{{ formatCurrency(totalAmount) }}</td>
                <td colspan="2"></td>
              </tr>
            </tfoot>
          </table>
        </div>
        <div v-if="expenses.length === 0" class="text-muted text-center py-4">Chưa có khoản chi nào.</div>
      </div>
    </div>

    <div v-if="showModal" class="modal fade show d-block" tabindex="-1" style="background: rgba(0,0,0,0.5)">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">{{ editing ? 'Cập nhật khoản chi' : 'Thêm khoản chi' }}</h5>
            <button type="button" class="btn-close" @click="closeModal"></button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="editing ? updateExpense() : createExpense()">
              <div class="mb-3">
                <label class="form-label">Ngày</label>
                <input v-model="form.date" type="date" class="form-control" required />
              </div>
              <div class="mb-3">
                <label class="form-label">Mô tả</label>
                <input v-model="form.description" type="text" class="form-control" placeholder="Ví dụ: Mua bảng báo thị" required />
              </div>
              <div class="mb-3">
                <label class="form-label">Số tiền</label>
                <input v-model.number="form.amount" type="number" min="0" class="form-control" required />
              </div>
              <div class="mb-3">
                <label class="form-label">Ghi chú</label>
                <textarea v-model="form.notes" class="form-control" rows="2"></textarea>
              </div>

              <div class="d-flex justify-content-end gap-2">
                <button type="button" class="btn btn-secondary" @click="closeModal">Hủy</button>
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
  date: new Date().toISOString().split('T')[0],
  description: '',
  amount: 0,
  notes: ''
})

export default {
  data() {
    return {
      expenses: [],
      form: defaultForm(),
      editing: false,
      editId: null,
      showModal: false,
      loading: false
    }
  },
  computed: {
    totalAmount() {
      return this.expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0)
    }
  },
  created() {
    this.loadExpenses()
  },
  methods: {
    async loadExpenses() {
      this.loading = true
      try {
        const res = await api.get('/expenses')
        this.expenses = Array.isArray(res.data) ? res.data : []
      } catch (error) {
        console.error('Failed to load expenses', error)
        this.expenses = []
      } finally {
        this.loading = false
      }
    },
    formatDate(d) {
      return d ? new Date(d).toLocaleDateString('vi-VN') : '-'
    },
    formatCurrency(v) {
      const amount = Number(v || 0)
      return new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 }).format(amount) + ' ₫'
    },
    formatDateForInput(d) {
      if (!d) return new Date().toISOString().split('T')[0]
      const date = new Date(d)
      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      return `${year}-${month}-${day}`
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
    async createExpense() {
      try {
        await api.post('/expenses', this.form)
        this.closeModal()
        await this.loadExpenses()
      } catch (error) {
        console.error('Failed to create expense', error)
        alert('Thêm khoản chi thất bại')
      }
    },
    startEdit(e) {
      this.editing = true
      this.editId = e._id
      this.form = {
        date: this.formatDateForInput(e.date),
        description: e.description,
        amount: e.amount,
        notes: e.notes
      }
      this.showModal = true
    },
    async updateExpense() {
      try {
        await api.put(`/expenses/${this.editId}`, this.form)
        this.closeModal()
        await this.loadExpenses()
      } catch (error) {
        console.error('Failed to update expense', error)
        alert('Cập nhật khoản chi thất bại')
      }
    },
    async remove(id) {
      if (!confirm('Xóa khoản chi này?')) return
      try {
        await api.delete(`/expenses/${id}`)
        await this.loadExpenses()
      } catch (error) {
        console.error('Failed to delete expense', error)
        alert('Xóa khoản chi thất bại')
      }
    }
  }
}
</script>
