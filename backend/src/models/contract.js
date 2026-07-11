const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema({
  name: String,
  url: String,
  type: String,
  uploaded_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  uploaded_at: Date
}, { _id: false });

const signatureSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  role: String,
  signed_at: Date,
  signature_data: String
}, { _id: false });

const contractSchema = new mongoose.Schema({
  contract_code: { type: String, required: true, unique: true, trim: true },
  room_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
  tenant_user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  co_tenant_user_ids: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  deposit_amount: { type: Number, default: 0 },
  deposit_paid: { type: Boolean, default: false },
  deposit_paid_at: { type: Date },
  start_date: { type: Date, required: true },
  end_date: { type: Date, required: true },
  payment_start_date: { type: Number, min: 1, max: 31 },
  payment_end_date: { type: Number, min: 1, max: 31 },
  number_of_people: { type: Number, default: 1 },
  room_price: { type: Number, default: 0 },
  price_per_kwh: { type: Number, default: 0 },
  price_per_water_per_person: { type: Number, default: 0 },
  service_fee_per_person: { type: Number, default: 0 },
  status: { type: String, enum: ['effective', 'expired', 'draft'], default: 'draft' },
  documents: [documentSchema],
  signatures: [signatureSchema],
  notes: { type: String },
  created_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = mongoose.model('Contract', contractSchema);
