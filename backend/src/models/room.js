const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
  room_code: { type: String, required: true, unique: true, trim: true },
  room_type: { type: String, trim: true },
  amenities: { type: String, trim: true },
  price: { type: Number, default: 0 },
  status: { type: String, enum: ['Đang ở', 'Trống', 'Đã cọc', 'Đang bảo trì'], default: 'Trống' }
}, { timestamps: true });

module.exports = mongoose.model('Room', roomSchema);
