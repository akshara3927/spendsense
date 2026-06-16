const express = require('express');
const Group = require('../models/Group');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);

// GET /api/groups — all groups the user is part of
router.get('/', async (req, res) => {
  try {
    const groups = await Group.find({ members: req.userId })
      .populate('members', 'name email')
      .populate('createdBy', 'name email')
      .populate('expenses.paidBy', 'name email')
      .populate('expenses.splitAmong', 'name email');

    res.json(groups);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/groups — create group
router.post('/', async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ message: 'Group name required' });

    const group = await Group.create({
      name,
      createdBy: req.userId,
      members: [req.userId], // creator is auto-added
    });

    await group.populate('members', 'name email');
    res.status(201).json(group);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/groups/:id/members — add member by email
router.post('/:id/members', async (req, res) => {
  try {
    const { email } = req.body;
    const group = await Group.findById(req.params.id);

    if (!group) return res.status(404).json({ message: 'Group not found' });

    // Only members can add others
    if (!group.members.includes(req.userId))
      return res.status(403).json({ message: 'Not a member of this group' });

    const userToAdd = await User.findOne({ email });
    if (!userToAdd) return res.status(404).json({ message: 'User not found' });

    if (group.members.includes(userToAdd._id))
      return res.status(400).json({ message: 'User already in group' });

    group.members.push(userToAdd._id);
    await group.save();

    await group.populate('members', 'name email');
    res.json(group);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/groups/:id/expenses — add shared expense
router.post('/:id/expenses', async (req, res) => {
  try {
    const { title, amount, splitAmong, note, date } = req.body;
    const group = await Group.findById(req.params.id);

    if (!group) return res.status(404).json({ message: 'Group not found' });
    if (!title || !title.trim())
      return res.status(400).json({ message: 'Title is required' });
    if (!amount || isNaN(amount) || Number(amount) <= 0)
      return res.status(400).json({ message: 'Amount must be a positive number' });

    if (!group.members.map(String).includes(req.userId.toString()))
      return res.status(403).json({ message: 'Not a member of this group' });

    // Default: split among all members
    const splitList = splitAmong?.length ? splitAmong : group.members.map(String);

    group.expenses.push({
      title,
      amount,
      paidBy: req.userId,
      splitAmong: splitList,
      note,
      date,
    });

    await group.save();

    await group.populate('members', 'name email');
    await group.populate('expenses.paidBy', 'name email');
    await group.populate('expenses.splitAmong', 'name email');

    res.status(201).json(group);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/groups/:id/settlements — who owes whom
router.get('/:id/settlements', async (req, res) => {
  try {
    const group = await Group.findById(req.params.id)
      .populate('members', 'name email')
      .populate('expenses.paidBy', 'name')
      .populate('expenses.splitAmong', 'name');

    if (!group) return res.status(404).json({ message: 'Group not found' });

    const settlements = group.calculateSettlements();

    // Enrich with user names
    const memberMap = {};
    group.members.forEach((m) => { memberMap[m._id.toString()] = m.name; });

    const enriched = settlements.map((s) => ({
      from: memberMap[s.from] || s.from,
      to: memberMap[s.to] || s.to,
      amount: s.amount,
    }));

    res.json({ settlements: enriched });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
