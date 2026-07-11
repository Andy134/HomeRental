const mongoose = require('mongoose');

const monthlyBillingSchema = new mongoose.Schema({
  month: { type: String, required: true, trim: true },
  room_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
  tenant_user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  old_electricity: { type: Number, required: true, min: 0 },
  new_electricity: { type: Number, required: true, min: 0 },
  number_of_people: { type: Number, default: 1, min: 1 },
  price_per_kwh: { type: Number, default: 0, min: 0 },
  price_per_water_per_person: { type: Number, default: 0, min: 0 },
  service_fee_per_person: { type: Number, default: 0, min: 0 },
  room_price: { type: Number, default: 0, min: 0 },
  payment_start_day: { type: Number, default: 1, min: 1, max: 31 },
  payment_end_day: { type: Number, default: 31, min: 1, max: 31 },
  total_amount: { type: Number, default: 0, min: 0 },
  status: { type: String, enum: ['draft', 'pending', 'paid', 'cancelled'], default: 'draft' },
  notes: { type: String }
}, { timestamps: true });

monthlyBillingSchema.index({ month: 1, room_id: 1 }, { unique: true });

module.exports = mongoose.model('MonthlyBilling', monthlyBillingSchema);
