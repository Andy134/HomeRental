const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/user');
const { authMiddleware, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// List users (admin only)
router.get('/', authMiddleware, requireAdmin, async (req, res) => {
  const users = await User.find().sort({ createdAt: -1 });
  res.json(users.map(u => u.toJSON()));
});

// Create user (admin)
router.post('/', authMiddleware, requireAdmin, async (req, res) => {
  const { username, password, role = 'user', ...rest } = req.body;
  if (!username || !password) return res.status(400).json({ message: 'username and password required' });
  const existing = await User.findOne({ username });
  if (existing) return res.status(400).json({ message: 'username already exists' });
  const hashed = await bcrypt.hash(password, 10);
  const user = new User({ username, password: hashed, role, ...rest });
  await user.save();
  res.status(201).json(user.toJSON());
});

// Get single user (admin)
router.get('/:id', authMiddleware, requireAdmin, async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'Not found' });
  res.json(user.toJSON());
});

// Update user (admin)
router.put('/:id', authMiddleware, requireAdmin, async (req, res) => {
  const updates = { ...req.body };
  if (updates.password) updates.password = await bcrypt.hash(updates.password, 10);
  const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true });
  if (!user) return res.status(404).json({ message: 'Not found' });
  res.json(user.toJSON());
});

// Delete user (admin)
router.delete('/:id', authMiddleware, requireAdmin, async (req, res) => {
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) return res.status(404).json({ message: 'Not found' });
  res.json({ message: 'Deleted' });
});

module.exports = router;
