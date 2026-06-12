import { useState } from 'react';
import { CATEGORIES, CATEGORY_COLORS } from '../hooks/useExpenses';

const today = () => new Date().toISOString().slice(0, 10);

const EMPTY = { amount: '', category: '', date: today(), note: '' };

export default function ExpenseForm({ initial = null, onSave, onCancel, loading }) {
  const [form, setForm] = useState(initial ? {
    amount: String(initial.amount),
    category: initial.category,
    date: initial.date,
    note: initial.note || '',
  } : { ...EMPTY });
  const [errors, setErrors] = useState([]);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const validate = () => {
    const errs = [];
    const amount = parseFloat(form.amount);
    if (!form.amount || isNaN(amount) || amount <= 0) errs.push('Amount must be a positive number.');
    if (!form.category) errs.push('Category is required.');
    if (!form.date) errs.push('Date is required.');
    else if (form.date > today()) errs.push('Date cannot be in the future.');
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (errs.length) { setErrors(errs); return; }
    setErrors([]);
    try {
      await onSave({ ...form, amount: parseFloat(form.amount) });
    } catch (err) {
      const apiErrors = err?.response?.data?.errors || ['Something went wrong.'];
      setErrors(apiErrors);
    }
  };

  const color = CATEGORY_COLORS[form.category] || '#6b7280';

  return (
    <form onSubmit={handleSubmit}>
      <div className="modal-body">
        {errors.length > 0 && (
          <div className="form-errors">
            {errors.map((e, i) => <div key={i}>⚠ {e}</div>)}
          </div>
        )}

        <div className="form-row">
          <div className="form-field">
            <label htmlFor="exp-amount">Amount (₹)</label>
            <input
              id="exp-amount"
              className="input"
              type="number"
              min="0.01"
              step="0.01"
              placeholder="0.00"
              value={form.amount}
              onChange={e => set('amount', e.target.value)}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="exp-date">Date</label>
            <input
              id="exp-date"
              className="input"
              type="date"
              max={today()}
              value={form.date}
              onChange={e => set('date', e.target.value)}
              required
            />
          </div>
        </div>

        <div className="form-field">
          <label htmlFor="exp-category">Category</label>
          <select
            id="exp-category"
            className="select"
            value={form.category}
            onChange={e => set('category', e.target.value)}
            required
            style={{ borderColor: form.category ? color + '66' : undefined }}
          >
            <option value="">Select a category…</option>
            {CATEGORIES.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="exp-note">Note (optional)</label>
          <textarea
            id="exp-note"
            className="textarea"
            placeholder="What was this for?"
            value={form.note}
            onChange={e => set('note', e.target.value)}
            maxLength={200}
          />
        </div>
      </div>

      <div className="modal-footer">
        <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={loading}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? '⏳ Saving…' : initial ? '✏️ Update' : '➕ Add Expense'}
        </button>
      </div>
    </form>
  );
}
