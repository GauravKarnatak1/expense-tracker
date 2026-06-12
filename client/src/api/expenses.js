import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL
});

export const getExpenses = (params = {}) =>
  api.get('/expenses', { params }).then(r => r.data);

export const createExpense = (data) =>
  api.post('/expenses', data).then(r => r.data);

export const updateExpense = (id, data) =>
  api.put(`/expenses/${id}`, data).then(r => r.data);

export const deleteExpense = (id) =>
  api.delete(`/expenses/${id}`);

export const getBudgets = () =>
  api.get('/budgets').then(r => r.data);

export const updateBudgets = (data) =>
  api.put('/budgets', data).then(r => r.data);
