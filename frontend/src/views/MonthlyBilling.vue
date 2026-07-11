<template>
  <div>
    <div class="d-flex justify-content-between align-items-center mb-3">
      <div>
        <h2>Quản lý hàng tháng</h2>
        <p class="text-muted mb-0">Tổng hợp các khoản cần thu theo tháng, lưu vào cơ sở dữ liệu và cập nhật từng bản ghi.</p>
      </div>
      <div class="d-flex gap-2 align-items-center">
        <label class="form-label mb-0">Tháng</label>
        <input v-model="selectedMonth" type="month" class="form-control" />
        <button class="btn btn-primary" @click="summarizeMonth">Tổng hợp tháng</button>
      </div>
    </div>

    <div v-if="loading" class="text-muted">Đang tải dữ liệu...</div>

    <div v-else class="card shadow-sm">
      <div class="card-body">
        <div v-if="summaryMessage" class="alert alert-success py-2">{{ summaryMessage }}</div>
        <div class="table-responsive">
          <table class="table table-striped align-middle">
            <thead>
              <tr>
                <th>Tháng</th>
                <th>Phòng</th>
                <th>Người thuê</th>
                <th>Số điện cũ</th>
                <th>Số điện mới</th>
                <th>Số người</th>
                <th>Đơn giá điện</th>
                <th>Nước</th>
                <th>Dịch vụ</th>
                <th>Tổng số tiền</th>
                <th>Trạng thái</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in filteredEntries" :key="item._id || `${item.month}-${item.room_id}`">
                <td>{{ formatMonthLabel(item.month) }}</td>
                <td>{{ item.room_id?.room_code || item.room_code || '-' }}</td>
                <td>{{ item.tenant_user_id?.full_name || item.tenant_user_id?.username || item.tenant_name || '-' }}</td>
                <td>
                  <input v-model.number="item.old_electricity" type="number" min="0" required class="form-control form-control-sm" />
                </td>
                <td>
                  <input v-model.number="item.new_electricity" type="number" min="0" required class="form-control form-control-sm" />
                </td>
                <td>
                  <input v-model.number="item.number_of_people" type="number" min="1" class="form-control form-control-sm" :readonly="Boolean(item._id)" />
                </td>
                <td>
                  <input v-model.number="item.price_per_kwh" type="number" min="0" class="form-control form-control-sm" :readonly="Boolean(item._id)" />
                </td>
                <td>
                  <input v-model.number="item.price_per_water_per_person" type="number" min="0" class="form-control form-control-sm" :readonly="Boolean(item._id)" />
                </td>
                <td>
                  <input v-model.number="item.service_fee_per_person" type="number" min="0" class="form-control form-control-sm" :readonly="Boolean(item._id)" />
                </td>
                <td>{{ formatCurrency(item.total_amount) }}</td>
                <td>
                  <div class="d-flex align-items-center gap-2">
                    <span class="status-dot" :class="getStatusClass(item.status)"></span>
                    <select v-model="item.status" class="form-select form-select-sm">
                      <option value="draft">Bản nháp</option>
                      <option value="pending">Chưa thu</option>
                      <option value="paid">Đã thu</option>
                      <option value="cancelled">Hủy</option>
                    </select>
                  </div>
                </td>
                <td>
                  <div class="d-flex gap-2">
                    <button class="btn btn-sm btn-success" @click="saveItem(item)">Lưu</button>
                    <button class="btn btn-sm btn-outline-primary" @click="exportReceipt(item)">In phiếu</button>
                    <button class="btn btn-sm btn-outline-success" @click="shareReceipt(item)">Chia sẻ link</button>
                  </div>
                </td>
              </tr>
              <tr v-if="filteredEntries.length === 0">
                <td colspan="12" class="text-muted text-center py-4">Chưa có dữ liệu cho tháng này. Nhấn “Tổng hợp tháng” để tạo danh sách phòng.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <div v-if="shareModalVisible" class="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center" style="background: rgba(0,0,0,0.45); z-index: 1050;">
      <div class="bg-white rounded shadow p-4" style="width: min(95%, 480px);">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <h5 class="mb-0">Liên kết phiếu thu</h5>
          <button class="btn-close" type="button" @click="closeSharePopup"></button>
        </div>
        <p class="text-muted small mb-3">Sao chép đường dẫn dưới đây để gửi cho người thuê qua Zalo, Messenger hoặc chat khác.</p>
        <div class="input-group">
          <input :value="shareLink" class="form-control" readonly />
          <button class="btn btn-primary" type="button" @click="copyShareLink">Copy</button>
        </div>
        <div v-if="copyMessage" class="small mt-2" :class="copyMessage.includes('Đã') ? 'text-success' : 'text-danger'">{{ copyMessage }}</div>
        <div class="d-flex justify-content-end gap-2 mt-3">
          <button class="btn btn-outline-secondary btn-sm" type="button" @click="closeSharePopup">Đóng</button>
          <button class="btn btn-outline-primary btn-sm" type="button" @click="printFromPopup">In phiếu</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import api from '../services/api'
import { buildReceiptShareUrl } from '../utils/receiptShare.mjs'

export default {
  data() {
    return {
      selectedMonth: this.getCurrentMonth(),
      monthlyEntries: [],
      contracts: [],
      rooms: [],
      loading: false,
      summaryMessage: '',
      shareModalVisible: false,
      shareLink: '',
      copyMessage: '',
      activeReceipt: null
    }
  },
  computed: {
    filteredEntries() {
      return this.monthlyEntries.filter(item => item.month === this.selectedMonth)
    }
  },
  created() {
    this.loadData()
  },
  methods: {
    getCurrentMonth() {
      const now = new Date()
      return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
    },
    async loadData() {
      this.loading = true
      try {
        const [contractsRes, roomsRes] = await Promise.all([
          api.get('/contracts'),
          api.get('/rooms')
        ])
        this.contracts = Array.isArray(contractsRes.data) ? contractsRes.data : []
        this.rooms = Array.isArray(roomsRes.data) ? roomsRes.data : []
        await this.loadEntries()
      } catch (error) {
        console.error('Failed to load billing data', error)
      } finally {
        this.loading = false
      }
    },
    async loadEntries() {
      try {
        const res = await api.get('/monthly-billings', { params: { month: this.selectedMonth } })
        this.monthlyEntries = Array.isArray(res.data) ? res.data : []
      } catch (error) {
        console.error('Failed to load monthly billings', error)
        this.monthlyEntries = []
      }
    },
    async summarizeMonth() {
      try {
        const res = await api.post('/monthly-billings/summarize', {
          month: this.selectedMonth,
          contracts: this.contracts,
          rooms: this.rooms
        })
        this.monthlyEntries = Array.isArray(res.data) ? res.data : []
        this.summaryMessage = `Đã tổng hợp ${this.monthlyEntries.length} bản ghi cho tháng ${this.formatMonthLabel(this.selectedMonth)}.`
        await this.loadEntries()
      } catch (error) {
        console.error('Failed to summarize month', error)
        this.summaryMessage = 'Tổng hợp tháng thất bại. Vui lòng kiểm tra lại dữ liệu.'
      }
    },
    getStatusClass(status) {
      return {
        draft: 'status-dot--draft',
        pending: 'status-dot--pending',
        paid: 'status-dot--paid',
        cancelled: 'status-dot--cancelled'
      }[status] || 'status-dot--draft'
    },
    async saveItem(item) {
      if (item.old_electricity === '' || item.new_electricity === '' || item.old_electricity === null || item.new_electricity === null) {
        alert('Số điện cũ và mới là bắt buộc')
        return
      }

      try {
        const res = await api.put(`/monthly-billings/${item._id}`, {
          old_electricity: item.old_electricity,
          new_electricity: item.new_electricity,
          number_of_people: item.number_of_people,
          price_per_kwh: item.price_per_kwh,
          price_per_water_per_person: item.price_per_water_per_person,
          service_fee_per_person: item.service_fee_per_person,
          room_price: item.room_price,
          status: item.status
        })
        const index = this.monthlyEntries.findIndex(entry => entry._id === item._id)
        if (index >= 0) this.monthlyEntries.splice(index, 1, res.data)
      } catch (error) {
        console.error('Failed to save billing item', error)
      }
    },
    async shareReceipt(item) {
      this.openSharePopup(item)
    },
    async exportReceipt(item) {
      this.openPrintWindow(item)
    },
    openSharePopup(item) {
      const receiptId = item._id
      if (!receiptId) {
        alert('Vui lòng lưu phiếu thu trước khi tạo link.')
        return
      }

      this.activeReceipt = item
      this.shareLink = buildReceiptShareUrl(window.location.origin, receiptId)
      this.copyMessage = ''
      this.shareModalVisible = true
    },
    closeSharePopup() {
      this.shareModalVisible = false
      this.copyMessage = ''
    },
    async copyShareLink() {
      if (!this.shareLink) return
      try {
        await navigator.clipboard.writeText(this.shareLink)
        this.copyMessage = 'Đã copy liên kết.'
      } catch (error) {
        this.copyMessage = 'Không thể tự động copy, vui lòng copy thủ công.'
        window.prompt('Copy liên kết phiếu thu:', this.shareLink)
      }
    },
    printFromPopup() {
      if (this.activeReceipt) {
        this.closeSharePopup()
        this.openPrintWindow(this.activeReceipt)
      }
    },
    openPrintWindow(item) {
      const roomName = item.room_id?.room_code || item.room_code || '-'
      const tenantName = item.tenant_user_id?.full_name || item.tenant_user_id?.username || item.tenant_name || '-'
      const monthLabel = this.formatMonthLabel(item.month)
      const receiptDate = new Date().toLocaleDateString('vi-VN')
      const receiptHtml = `
        <html>
          <head>
            <title>Phiếu thu ${roomName}</title>
            <style>
              body { font-family: Arial, sans-serif; padding: 24px; color: #111; }
              .title { font-size: 24px; font-weight: bold; text-align: center; margin-bottom: 12px; }
              .subtitle { text-align: center; margin-bottom: 24px; }
              .row { display: flex; justify-content: space-between; margin-bottom: 8px; }
              .label { font-weight: bold; }
              .box { border: 1px solid #333; padding: 16px; border-radius: 8px; }
              .total { font-size: 18px; font-weight: bold; margin-top: 16px; }
              @media print { body { padding: 0; } .no-print { display: none; } }
            </style>
          </head>
          <body>
            <div class="box">
              <div class="title">PHIẾU THU</div>
              <div class="subtitle">Mẫu đơn giản</div>
              <div class="row"><span class="label">Mã phiếu:</span><span>${roomName}-${item.month}</span></div>
              <div class="row"><span class="label">Tháng:</span><span>${monthLabel}</span></div>
              <div class="row"><span class="label">Phòng:</span><span>${roomName}</span></div>
              <div class="row"><span class="label">Người thuê:</span><span>${tenantName}</span></div>
              <div class="row"><span class="label">Số điện cũ:</span><span>${item.old_electricity ?? '-'}</span></div>
              <div class="row"><span class="label">Số điện mới:</span><span>${item.new_electricity ?? '-'}</span></div>
              <div class="row"><span class="label">Số người:</span><span>${item.number_of_people ?? '-'}</span></div>
              <div class="row"><span class="label">Tổng tiền:</span><span>${this.formatCurrency(item.total_amount)}</span></div>
              <div class="row"><span class="label">Trạng thái:</span><span>${item.status === 'paid' ? 'Đã thu' : item.status === 'pending' ? 'Chưa thu' : item.status === 'cancelled' ? 'Hủy' : 'Bản nháp'}</span></div>
              <div class="row"><span class="label">Ngày xuất:</span><span>${receiptDate}</span></div>
              <div class="total">Số tiền cần thu: ${this.formatCurrency(item.total_amount)}</div>
            </div>
            <div class="no-print" style="margin-top: 16px;">
              <button onclick="window.print()">In / Lưu PDF</button>
            </div>
          </body>
        </html>
      `

      const printWindow = window.open('', '_blank', 'width=900,height=1100')
      if (!printWindow) {
        alert('Trình duyệt chặn cửa sổ popup. Vui lòng cho phép popup để xuất phiếu thu.')
        return
      }

      printWindow.document.write(receiptHtml)
      printWindow.document.close()
      setTimeout(() => printWindow.focus(), 200)
    },
    formatCurrency(value) {
      return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value || 0)
    },
    formatMonthLabel(month) {
      if (!month) return '-'
      const [year, monthValue] = month.split('-')
      return `${monthValue}/${year}`
    }
  },
  watch: {
    selectedMonth() {
      this.loadEntries()
    }
  }
}
</script>

<style scoped>
.status-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  display: inline-block;
  flex-shrink: 0;
}
.status-dot--draft {
  background-color: #6c757d;
}
.status-dot--pending {
  background-color: #fd7e14;
}
.status-dot--paid {
  background-color: #198754;
}
.status-dot--cancelled {
  background-color: #dc3545;
}
</style>
