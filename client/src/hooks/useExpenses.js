import { useState, useEffect, useCallback } from 'react';
import {
  getExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
  getBudgets,
  updateBudgets,
} from '../api/expenses';

export const CATEGORIES = ['Food', 'Transport', 'Bills', 'Entertainment', 'Other'];

export const CATEGORY_COLORS = {
  Food: '#f97316',
  Transport: '#3b82f6',
  Bills: '#ef4444',
  Entertainment: '#a855f7',
  Other: '#6b7280',
};

// Indian Rupee formatter
export const fmt = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(n);

function getDateRange(preset) {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');

  if (preset === 'this-month') {
    const from = `${yyyy}-${mm}-01`;
    const to = now.toISOString().slice(0, 10);
    return { from, to };
  }
  if (preset === 'last-month') {
    const d = new Date(yyyy, now.getMonth() - 1, 1);
    const y2 = d.getFullYear();
    const m2 = String(d.getMonth() + 1).padStart(2, '0');
    const lastDay = new Date(yyyy, now.getMonth(), 0).getDate();
    return { from: `${y2}-${m2}-01`, to: `${y2}-${m2}-${lastDay}` };
  }
  return { from: '', to: '' };
}

export function useExpenses() {
  const [expenses, setExpenses] = useState([]);
  const [budgets, setBudgets] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [datePreset, setDatePreset] = useState('this-month');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');

  const buildParams = useCallback(() => {
    const params = {};
    if (categoryFilter !== 'All') params.category = categoryFilter;

    if (datePreset === 'custom') {
      if (customFrom) params.from = customFrom;
      if (customTo) params.to = customTo;
    } else if (datePreset !== 'all') {
      const range = getDateRange(datePreset);
      if (range.from) params.from = range.from;
      if (range.to) params.to = range.to;
    }
    return params;
  }, [categoryFilter, datePreset, customFrom, customTo]);

  const fetchExpenses = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getExpenses(buildParams());
      setExpenses(data);
    } catch (e) {
      setError('Failed to load expenses. Is the server running?');
    } finally {
      setLoading(false);
    }
  }, [buildParams]);

  const fetchBudgets = useCallback(async () => {
    try {
      const data = await getBudgets();
      setBudgets(data);
    } catch {}
  }, []);

  useEffect(() => { fetchExpenses(); }, [fetchExpenses]);
  useEffect(() => { fetchBudgets(); }, [fetchBudgets]);

  const addExpense = async (data) => {
    const created = await createExpense(data);
    await fetchExpenses();
    return created;
  };

  const editExpense = async (id, data) => {
    const updated = await updateExpense(id, data);
    await fetchExpenses();
    return updated;
  };

  const removeExpense = async (id) => {
    await deleteExpense(id);
    await fetchExpenses();
  };

  const saveBudgets = async (data) => {
    const updated = await updateBudgets(data);
    setBudgets(updated);
    return updated;
  };

  // Summary derived from all expenses for this month regardless of other filters
  const [allThisMonth, setAllThisMonth] = useState([]);
  useEffect(() => {
    const range = getDateRange('this-month');
    getExpenses({ from: range.from, to: range.to })
      .then(setAllThisMonth)
      .catch(() => {});
  }, [expenses]);

  const totalThisMonth = allThisMonth.reduce((s, e) => s + e.amount, 0);
  const highestExpense = allThisMonth.length
    ? allThisMonth.reduce((max, e) => (e.amount > max.amount ? e : max), allThisMonth[0])
    : null;

  const perCategory = CATEGORIES.reduce((acc, cat) => {
    acc[cat] = allThisMonth.filter(e => e.category === cat).reduce((s, e) => s + e.amount, 0);
    return acc;
  }, {});

  return {
    expenses,
    budgets,
    loading,
    error,
    // filters
    categoryFilter, setCategoryFilter,
    datePreset, setDatePreset,
    customFrom, setCustomFrom,
    customTo, setCustomTo,
    // actions
    addExpense,
    editExpense,
    removeExpense,
    saveBudgets,
    refetch: fetchExpenses,
    // summary
    totalThisMonth,
    highestExpense,
    perCategory,
  };
}
