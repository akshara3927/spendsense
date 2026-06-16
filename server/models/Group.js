const mongoose = require('mongoose');

// Each expense within a group
const groupExpenseSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  amount: { type: Number, required: true, min: 0 },
  paidBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  splitAmong: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  date: { type: Date, default: Date.now },
  note: { type: String },
});

const groupSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    expenses: [groupExpenseSchema],
  },
  { timestamps: true }
);

/*
  Settlement calculation (interview-worthy algo):
  1. Calculate net balance per member (paid - owed)
  2. Separate into creditors (positive) and debtors (negative)
  3. Greedily match debtors to creditors — minimizes number of transactions
*/
groupSchema.methods.calculateSettlements = function () {
  const balances = {};

  // Init all members at 0
  this.members.forEach((m) => {
    balances[m.toString()] = 0;
  });

  // For each expense: payer gets credited, each split member gets debited
  this.expenses.forEach((expense) => {
    const { paidBy, splitAmong, amount } = expense;
    const share = amount / splitAmong.length;

    balances[paidBy.toString()] = (balances[paidBy.toString()] || 0) + amount;

    splitAmong.forEach((member) => {
      balances[member.toString()] = (balances[member.toString()] || 0) - share;
    });
  });

  // Separate creditors and debtors
  const creditors = [];
  const debtors = [];

  Object.entries(balances).forEach(([userId, balance]) => {
    if (balance > 0.01) creditors.push({ userId, amount: balance });
    else if (balance < -0.01) debtors.push({ userId, amount: -balance });
  });

  // Greedy matching
  const settlements = [];
  let i = 0, j = 0;

  while (i < debtors.length && j < creditors.length) {
    const debtor = debtors[i];
    const creditor = creditors[j];
    const amount = Math.min(debtor.amount, creditor.amount);

    settlements.push({
      from: debtor.userId,
      to: creditor.userId,
      amount: parseFloat(amount.toFixed(2)),
    });

    debtor.amount -= amount;
    creditor.amount -= amount;

    if (debtor.amount < 0.01) i++;
    if (creditor.amount < 0.01) j++;
  }

  return settlements;
};

module.exports = mongoose.model('Group', groupSchema);
