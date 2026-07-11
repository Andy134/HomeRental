const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true, trim: true },
  name: { type: String, trim: true },
  full_name: { type: String, trim: true },
  email: { type: String, trim: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  cccd: { type: String, trim: true },
  phone: { type: String, trim: true },
  license_plate: { type: String, trim: true },
  deposit_amount: { type: Number, default: 0 },
  start_date: { type: String, trim: true },
  end_date: { type: String, trim: true },
  status: { type: String, enum: ['active', 'inactive', 'pending', 'expired'], default: 'active' },
  documents: { type: String, trim: true },
  notes: { type: String, trim: true }
}, { timestamps: true });

userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
}

module.exports = mongoose.model('User', userSchema);
