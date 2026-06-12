const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const DATA_FILE = path.join(__dirname, '../data/expenses.json');
const CATEGORIES = ['Food', 'Transport', 'Bills', 'Entertainment', 'Other'];

// --- Helpers ---
function readExpenses() {
  if (!fs.existsSync(DATA_FILE)) {
    fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
    fs.writeFileSync(DATA_FILE, '[]', 'utf8');
  }
  const raw = fs.readFileSync(DATA_FILE, 'utf8');
  return JSON.parse(raw);
}

function writeExpenses(expenses) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(expenses, null, 2), 'utf8');
}

function validate(body) {
  const errors = [];
  const amount = parseFloat(body.amount);

  if (isNaN(amount) || amount <= 0) {
    errors.push('Amount must be a positive number.');
  }
  if (!body.category || !CATEGORIES.includes(body.category)) {
    errors.push(`Category must be one of: ${CATEGORIES.join(', ')}.`);
  }
  if (!body.date) {
    errors.push('Date is required.');
  } else {
    // Reject future dates (compare date strings to avoid timezone issues)
    const today = new Date().toISOString().slice(0, 10);
    if (body.date > today) {
      errors.push('Date cannot be in the future.');
    }
  }
  return errors;
}

// GET /api/expenses?category=Food&from=2024-01-01&to=2024-01-31
router.get('/', (req, res) => {
  let expenses = readExpenses();
  const { category, from, to } = req.query;

  if (category && CATEGORIES.includes(category)) {
    expenses = expenses.filter(e => e.category === category);
  }
  if (from) {
    expenses = expenses.filter(e => e.date >= from);
  }
  if (to) {
    expenses = expenses.filter(e => e.date <= to);
  }

  // Sort newest first
  expenses.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  res.json(expenses);
});

// POST /api/expenses
router.post('/', (req, res) => {
  const errors = validate(req.body);
  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  const expenses = readExpenses();
  const newExpense = {
    id: uuidv4(),
    amount: parseFloat(req.body.amount),
    category: req.body.category,
    date: req.body.date,
    note: req.body.note ? req.body.note.trim() : '',
    createdAt: new Date().toISOString(),
  };

  expenses.push(newExpense);
  writeExpenses(expenses);
  res.status(201).json(newExpense);
});

// PUT /api/expenses/:id
router.put('/:id', (req, res) => {
  const errors = validate(req.body);
  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  const expenses = readExpenses();
  const idx = expenses.findIndex(e => e.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ errors: ['Expense not found.'] });
  }

  expenses[idx] = {
    ...expenses[idx],
    amount: parseFloat(req.body.amount),
    category: req.body.category,
    date: req.body.date,
    note: req.body.note ? req.body.note.trim() : '',
  };

  writeExpenses(expenses);
  res.json(expenses[idx]);
});

// DELETE /api/expenses/:id
router.delete('/:id', (req, res) => {
  const expenses = readExpenses();
  const idx = expenses.findIndex(e => e.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ errors: ['Expense not found.'] });
  }
  expenses.splice(idx, 1);
  writeExpenses(expenses);
  res.status(204).send();
});

module.exports = router;
