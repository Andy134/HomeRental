const express = require('express');
const Contract = require('../models/contract');
const Room = require('../models/room');
const { authMiddleware, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// List contracts (admin)
router.get('/', authMiddleware, requireAdmin, async (req, res) => {
  const contracts = await Contract.find().populate('room_id', 'room_code').populate('tenant_user_id', 'full_name username').populate('co_tenant_user_ids', 'full_name username').sort({ createdAt: -1 });
  res.json(contracts);
});

// Create contract (admin)
router.post('/', authMiddleware, requireAdmin, async (req, res) => {
  const payload = { ...req.body };
  // basic validation
  if (!payload.room_id || !payload.tenant_user_id || !payload.start_date || !payload.end_date || !payload.status) return res.status(400).json({ message: 'room_id, tenant_user_id, start_date, end_date and status are required' });
  if (payload.payment_start_date && payload.payment_end_date && new Date(payload.payment_start_date) > new Date(payload.payment_end_date)) {
    return res.status(400).json({ message: 'payment_start_date must be before or equal to payment_end_date' });
  }

  // check overlapping active contracts for the same room
  const overlap = await Contract.findOne({ room_id: payload.room_id, status: 'effective', $or: [ { start_date: { $lt: new Date(payload.end_date) }, end_date: { $gt: new Date(payload.start_date) } } ] });
  if (overlap) return res.status(400).json({ message: 'Room has overlapping active contract' });

  const contract = new Contract(payload);
  await contract.save();
  res.status(201).json(contract);
});

// Get contract
router.get('/:id', authMiddleware, requireAdmin, async (req, res) => {
  const contract = await Contract.findById(req.params.id).populate('room_id', 'room_code').populate('tenant_user_id', 'full_name username').populate('co_tenant_user_ids', 'full_name username');
  if (!contract) return res.status(404).json({ message: 'Not found' });
  res.json(contract);
});

// Update contract
router.put('/:id', authMiddleware, requireAdmin, async (req, res) => {
  const updates = { ...req.body };
  const contract = await Contract.findByIdAndUpdate(req.params.id, updates, { new: true });
  if (!contract) return res.status(404).json({ message: 'Not found' });
  res.json(contract);
});

// Delete contract
router.delete('/:id', authMiddleware, requireAdmin, async (req, res) => {
  const contract = await Contract.findByIdAndDelete(req.params.id);
  if (!contract) return res.status(404).json({ message: 'Not found' });
  res.json({ message: 'Deleted' });
});

module.exports = router;
