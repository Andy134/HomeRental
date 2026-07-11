const express = require('express');
const MonthlyBilling = require('../models/monthlyBilling');
const { authMiddleware, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/', authMiddleware, requireAdmin, async (req, res) => {
  const { month } = req.query;
  const query = month ? { month } : {};
  const items = await MonthlyBilling.find(query)
    .populate('room_id', 'room_code')
    .populate('tenant_user_id', 'full_name username')
    .sort({ month: 1, createdAt: 1 });
  res.json(items);
});

router.post('/summarize', authMiddleware, requireAdmin, async (req, res) => {
  const { month, contracts, rooms } = req.body;
  if (!month) return res.status(400).json({ message: 'month is required' });

  const roomDocs = Array.isArray(rooms) ? rooms : [];
  const contractDocs = Array.isArray(contracts) ? contracts : [];
  const existing = await MonthlyBilling.find({ month }).lean();
  const existingByRoomId = new Map(existing.map(item => [String(item.room_id), item]));
  const bulkOps = [];

  for (const room of roomDocs) {
    const roomId = room._id || room.id;
    if (!roomId) continue;

    const contract = contractDocs.find(item => String(item.room_id?._id || item.room_id) === String(roomId));
    const payload = {
      month,
      room_id: roomId,
      tenant_user_id: contract?.tenant_user_id?._id || contract?.tenant_user_id || undefined,
      old_electricity: 0,
      new_electricity: 0,
      number_of_people: contract?.number_of_people || 1,
      price_per_kwh: contract?.price_per_kwh || 0,
      price_per_water_per_person: contract?.price_per_water_per_person || 0,
      service_fee_per_person: contract?.service_fee_per_person || 0,
      room_price: room?.price || 0,
      payment_start_day: contract?.payment_start_date || 1,
      payment_end_day: contract?.payment_end_date || 31,
      total_amount: 0,
      status: 'draft'
    };

    const existingItem = existingByRoomId.get(String(roomId));
    if (existingItem) {
      bulkOps.push({
        updateOne: {
          filter: { _id: existingItem._id },
          update: { $set: payload },
          upsert: true
        }
      });
    } else {
      bulkOps.push({ insertOne: { document: payload } });
    }
  }

  if (bulkOps.length > 0) {
    await MonthlyBilling.bulkWrite(bulkOps, { ordered: false });
  }

  const createdItems = await MonthlyBilling.find({ month }).populate('room_id', 'room_code').populate('tenant_user_id', 'full_name username').sort({ createdAt: 1 });
  res.status(201).json(createdItems);
});

router.get('/public/:id', async (req, res) => {
  const { id } = req.params;
  const item = await MonthlyBilling.findById(id)
    .populate('room_id', 'room_code')
    .populate('tenant_user_id', 'full_name username');
  if (!item) return res.status(404).json({ message: 'Not found' });
  res.json(item);
});

router.put('/:id', authMiddleware, requireAdmin, async (req, res) => {
  const { id } = req.params;
  const payload = { ...req.body };

  if (payload.old_electricity === undefined || payload.new_electricity === undefined || payload.old_electricity === '' || payload.new_electricity === '') {
    return res.status(400).json({ message: 'old_electricity and new_electricity are required' });
  }

  const used = Number(payload.new_electricity) - Number(payload.old_electricity);
  const electricityCost = Math.max(used, 0) * Number(payload.price_per_kwh || 0);
  const waterCost = Number(payload.number_of_people || 1) * Number(payload.price_per_water_per_person || 0);
  const serviceCost = Number(payload.number_of_people || 1) * Number(payload.service_fee_per_person || 0);
  payload.total_amount = Number(payload.room_price || 0) + electricityCost + waterCost + serviceCost;
  if (payload.status === 'draft' || payload.status === undefined) {
    payload.status = 'pending';
  }

  const updated = await MonthlyBilling.findByIdAndUpdate(id, payload, { new: true })
    .populate('room_id', 'room_code')
    .populate('tenant_user_id', 'full_name username');
  if (!updated) return res.status(404).json({ message: 'Not found' });
  res.json(updated);
});

module.exports = router;
