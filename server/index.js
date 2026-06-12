const express = require('express');
const cors = require('cors');
const path = require('path');

const expensesRouter = require('./routes/expenses');
const budgetsRouter = require('./routes/budgets');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/expenses', expensesRouter);
app.use('/api/budgets', budgetsRouter);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`✅ Expense Tracker server running on http://localhost:${PORT}`);
});
