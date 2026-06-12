const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, '../data/budgets.json');
const CATEGORIES = ['Food', 'Transport', 'Bills', 'Entertainment', 'Other'];

const DEFAULT_BUDGETS = {
  Food: 0,
  Transport: 0,
  Bills: 0,
  Entertainment: 0,
  Other: 0,
};

function readBudgets() {
  if (!fs.existsSync(DATA_FILE)) {
    fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
    fs.writeFileSync(DATA_FILE, JSON.stringify(DEFAULT_BUDGETS, null, 2), 'utf8');
  }
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}

function writeBudgets(budgets) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(budgets, null, 2), 'utf8');
}

// GET /api/budgets
router.get('/', (req, res) => {
  res.json(readBudgets());
});

// PUT /api/budgets
router.put('/', (req, res) => {
  const budgets = readBudgets();
  for (const cat of CATEGORIES) {
    if (req.body[cat] !== undefined) {
      const val = parseFloat(req.body[cat]);
      budgets[cat] = isNaN(val) || val < 0 ? 0 : val;
    }
  }
  writeBudgets(budgets);
  res.json(budgets);
});

module.exports = router;
