const express = require('express');
const Expense = require('../models/expense');
const { authMiddleware, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/', authMiddleware, requireAdmin, async (req, res) => {
  try {
    const expenses = await Expense.find().sort({ date: -1 });
    res.json(expenses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/', authMiddleware, requireAdmin, async (req, res) => {
  const { date, description, amount, notes } = req.body;
  if (!date || !description || amount === undefined || amount === null) {
    return res.status(400).json({ message: 'date, description, and amount are required' });
  }

  const expense = new Expense({
    date: new Date(date),
    description,
    amount: Number(amount),
    notes
  });

  try {
    const saved = await expense.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.put('/:id', authMiddleware, requireAdmin, async (req, res) => {
  const { id } = req.params;
  const { date, description, amount, notes } = req.body;

  if (!date || !description || amount === undefined || amount === null) {
    return res.status(400).json({ message: 'date, description, and amount are required' });
  }

  try {
    const updated = await Expense.findByIdAndUpdate(id, {
      date: new Date(date),
      description,
      amount: Number(amount),
      notes
    }, { new: true });

    if (!updated) return res.status(404).json({ message: 'Not found' });
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.delete('/:id', authMiddleware, requireAdmin, async (req, res) => {
  const { id } = req.params;

  try {
    const deleted = await Expense.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ message: 'Not found' });
    res.json({ message: 'Deleted' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;
