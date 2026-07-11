const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema({
  date: { type: Date, required: true },
  description: { type: String, required: true, trim: true },
  amount: { type: Number, required: true, min: 0 },
  notes: { type: String }
}, { timestamps: true });

expenseSchema.index({ date: -1 });

module.exports = mongoose.model('Expense', expenseSchema);
