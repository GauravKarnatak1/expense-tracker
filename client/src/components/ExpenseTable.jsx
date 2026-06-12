import { useState } from 'react';
import { CATEGORY_COLORS, fmt } from '../hooks/useExpenses';

function CategoryBadge({ category }) {
  const color = CATEGORY_COLORS[category] || '#6b7280';
  return (
    <span
      className="category-badge"
      style={{ color, borderColor: color + '44', background: color + '14' }}
    >
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: color, display: 'inline-block' }} />
      {category}
    </span>
  );
}

export default function ExpenseTable({ expenses, loading, onEdit, onDelete }) {
  const [deletingId, setDeletingId] = useState(null);
  const [confirmId, setConfirmId] = useState(null);

  const handleDelete = async (id) => {
    setDeletingId(id);
    try {
      await onDelete(id);
    } finally {
      setDeletingId(null);
      setConfirmId(null);
    }
  };

  const formatDate = (iso) => {
    const [y, m, d] = iso.split('-');
    return new Date(+y, +m - 1, +d).toLocaleDateString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric',
    });
  };

  if (loading) {
    return (
      <div style={{ padding: '24px' }}>
        {[...Array(5)].map((_, i) => (
          <div key={i} className="skeleton" style={{ height: 48, marginBottom: 8 }} />
        ))}
      </div>
    );
  }

  if (!expenses.length) {
    return (
      <div className="empty-state">
        <div className="empty-icon">🧾</div>
        <p>No expenses found. Add one to get started!</p>
      </div>
    );
  }

  return (
    <div className="expense-table-wrap">
      <table className="expense-table" aria-label="Expenses list">
        <thead>
          <tr>
            <th>Date</th>
            <th>Category</th>
            <th>Note</th>
            <th style={{ textAlign: 'right' }}>Amount</th>
            <th style={{ textAlign: 'right' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {expenses.map(exp => (
            <tr key={exp.id}>
              <td className="td-date">{formatDate(exp.date)}</td>
              <td><CategoryBadge category={exp.category} /></td>
              <td className="td-note" title={exp.note}>{exp.note || <span style={{ opacity: 0.3 }}>—</span>}</td>
              <td className="td-amount" style={{ textAlign: 'right' }}>{fmt(exp.amount)}</td>
              <td>
                {confirmId === exp.id ? (
                  <div className="td-actions">
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Sure?</span>
                    <button
                      className="btn btn-danger btn-icon"
                      onClick={() => handleDelete(exp.id)}
                      disabled={deletingId === exp.id}
                      aria-label="Confirm delete"
                      title="Confirm delete"
                    >
                      {deletingId === exp.id ? '⏳' : '✓'}
                    </button>
                    <button
                      className="btn btn-ghost btn-icon"
                      onClick={() => setConfirmId(null)}
                      aria-label="Cancel delete"
                      title="Cancel"
                    >
                      ✕
                    </button>
                  </div>
                ) : (
                  <div className="td-actions">
                    <button
                      className="btn btn-ghost btn-icon"
                      onClick={() => onEdit(exp)}
                      aria-label={`Edit expense ${exp.note || exp.category}`}
                      title="Edit"
                    >
                      ✏️
                    </button>
                    <button
                      className="btn btn-danger btn-icon"
                      onClick={() => setConfirmId(exp.id)}
                      aria-label={`Delete expense ${exp.note || exp.category}`}
                      title="Delete"
                    >
                      🗑️
                    </button>
                  </div>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
