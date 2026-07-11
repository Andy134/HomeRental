<template>
  <div class="container py-4">
    <div v-if="loading" class="text-muted">Đang tải phiếu thu...</div>
    <div v-else-if="error" class="alert alert-danger">{{ error }}</div>
    <div v-else class="card shadow-sm">
      <div class="card-body">
        <div class="d-flex justify-content-between align-items-start mb-4 gap-3">
          <div>
            <h2 class="mb-1">Phiếu thu</h2>
            <p class="text-muted mb-0">Liên kết này được gửi cho bạn để xem thông tin khoản cần thu.</p>
          </div>
          <button class="btn btn-outline-primary" @click="printReceipt">In / Xuất PDF</button>
        </div>

        <div class="row g-3">
          <div class="col-12 col-md-6">
            <div class="border rounded p-3 h-100">
              <div class="fw-bold mb-2">Thông tin chung</div>
              <div class="mb-2"><span class="text-muted">Mã phiếu:</span> {{ receiptCode }}</div>
              <div class="mb-2"><span class="text-muted">Tháng:</span> {{ formatMonthLabel(receipt?.month) }}</div>
              <div class="mb-2"><span class="text-muted">Phòng:</span> {{ receipt?.room_id?.room_code || '-' }}</div>
              <div class="mb-2"><span class="text-muted">Người thuê:</span> {{ receipt?.tenant_user_id?.full_name || receipt?.tenant_user_id?.username || '-' }}</div>
              <div class="mb-2"><span class="text-muted">Trạng thái:</span> {{ statusLabel(receipt?.status) }}</div>
            </div>
          </div>
          <div class="col-12 col-md-6">
            <div class="border rounded p-3 h-100">
              <div class="fw-bold mb-2">Chi tiết thanh toán</div>
              <div class="mb-2"><span class="text-muted">Số điện cũ:</span> {{ receipt?.old_electricity ?? '-' }}</div>
              <div class="mb-2"><span class="text-muted">Số điện mới:</span> {{ receipt?.new_electricity ?? '-' }}</div>
              <div class="mb-2"><span class="text-muted">Số người:</span> {{ receipt?.number_of_people ?? '-' }}</div>
              <div class="mb-2"><span class="text-muted">Tổng tiền:</span> <strong>{{ formatCurrency(receipt?.total_amount) }}</strong></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import api from '../services/api'

export default {
  data() {
    return {
      receipt: null,
      loading: true,
      error: ''
    }
  },
  computed: {
    receiptCode() {
      return this.receipt ? `${this.receipt.room_id?.room_code || '-'}-${this.receipt.month || '-'}` : '-'
    }
  },
  created() {
    this.loadReceipt()
  },
  methods: {
    async loadReceipt() {
      this.loading = true
      try {
        const res = await api.get(`/monthly-billings/public/${this.$route.params.id}`)
        this.receipt = res.data
      } catch (error) {
        console.error('Failed to load public receipt', error)
        this.error = 'Không tìm thấy phiếu thu hoặc liên kết không còn hợp lệ.'
      } finally {
        this.loading = false
      }
    },
    printReceipt() {
      window.print()
    },
    formatCurrency(value) {
      return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value || 0)
    },
    formatMonthLabel(month) {
      if (!month) return '-'
      const [year, monthValue] = month.split('-')
      return `${monthValue}/${year}`
    },
    statusLabel(status) {
      if (status === 'paid') return 'Đã thu'
      if (status === 'pending') return 'Chưa thu'
      if (status === 'cancelled') return 'Hủy'
      return 'Bản nháp'
    }
  }
}
</script>
