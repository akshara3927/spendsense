const express = require('express');
const mongoose = require('mongoose');
const Expense = require('../models/Expense');
const auth = require('../middleware/auth');

const router = express.Router();

// All routes require auth
router.use(auth);

// GET /api/expenses — get all expenses for logged-in user
router.get('/', async (req, res) => {
  try {
    const { category, month, year } = req.query;
    const filter = { user: req.userId };

    if (category) filter.category = category;

    if (month && year) {
      const start = new Date(year, month - 1, 1);
      const end = new Date(year, month, 1);
      filter.date = { $gte: start, $lt: end };
    }

    const expenses = await Expense.find(filter).sort({ date: -1 });
    res.json(expenses);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/expenses — add expense
router.post('/', async (req, res) => {
  try {
    const { title, amount, category, date, note } = req.body;

    if (!title || !title.trim())
      return res.status(400).json({ message: 'Title is required' });
    if (!amount || isNaN(amount) || Number(amount) <= 0)
      return res.status(400).json({ message: 'Amount must be a positive number' });

    const expense = await Expense.create({
      user: req.userId,
      title,
      amount,
      category,
      date,
      note,
    });

    res.status(201).json(expense);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/expenses/analytics — data for charts
// ⚠️ Must be defined BEFORE /:id or Express matches "analytics" as an id param
router.get('/analytics', async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.userId);

    // Category breakdown (pie chart)
    const byCategory = await Expense.aggregate([
      { $match: { user: userId } },
      { $group: { _id: '$category', total: { $sum: '$amount' } } },
      { $sort: { total: -1 } },
    ]);

    // Monthly totals for current year (bar chart)
    const year = new Date().getFullYear();
    const byMonth = await Expense.aggregate([
      {
        $match: {
          user: userId,
          date: { $gte: new Date(`${year}-01-01`), $lt: new Date(`${year + 1}-01-01`) },
        },
      },
      {
        $group: {
          _id: { $month: '$date' },
          total: { $sum: '$amount' },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const monthlyData = byMonth.map((m) => ({
      month: months[m._id - 1],
      total: m.total,
    }));

    res.json({ byCategory, byMonth: monthlyData });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/expenses/:id
router.delete('/:id', async (req, res) => {
  try {
    const expense = await Expense.findOne({ _id: req.params.id, user: req.userId });

    if (!expense)
      return res.status(404).json({ message: 'Expense not found' });

    await expense.deleteOne();
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;