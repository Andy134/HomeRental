export function buildReceiptShareUrl(origin, receiptId) {
  const cleanOrigin = (origin || '').replace(/\/$/, '')
  return `${cleanOrigin}/receipt/${receiptId}`
}

export function buildReceiptShareText(roomName, tenantName, monthLabel) {
  return `Xin chào ${tenantName}! Bạn có phiếu thu phòng ${roomName} tháng ${monthLabel}. Vui lòng mở liên kết để xem chi tiết.`
}
