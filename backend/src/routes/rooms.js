const express = require('express');
const Room = require('../models/room');
const { authMiddleware, requireAdmin } = require('../middleware/auth');

const router = express.Router();

const sanitizeRoomPayload = (payload = {}) => {
  const next = { ...payload };
  const emptyFields = ['tenant_user_id', 'co_tenant_user_id'];
  emptyFields.forEach((field) => {
    if (next[field] === '' || next[field] === null || next[field] === undefined) {
      delete next[field];
    }
  });
  return next;
};

router.get('/', authMiddleware, requireAdmin, async (req, res) => {
  const rooms = await Room.find().sort({ createdAt: -1 });
  res.json(rooms);
});

router.post('/', authMiddleware, requireAdmin, async (req, res) => {
  const room = new Room(sanitizeRoomPayload(req.body));
  await room.save();
  res.status(201).json(room);
});

router.put('/:id', authMiddleware, requireAdmin, async (req, res) => {
  const room = await Room.findByIdAndUpdate(req.params.id, sanitizeRoomPayload(req.body), { new: true });
  if (!room) return res.status(404).json({ message: 'Not found' });
  res.json(room);
});

router.delete('/:id', authMiddleware, requireAdmin, async (req, res) => {
  const room = await Room.findByIdAndDelete(req.params.id);
  if (!room) return res.status(404).json({ message: 'Not found' });
  res.json({ message: 'Deleted' });
});

module.exports = router;
module.exports.sanitizeRoomPayload = sanitizeRoomPayload;
