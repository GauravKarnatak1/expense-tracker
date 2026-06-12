import { useState } from 'react';
import { CATEGORIES, CATEGORY_COLORS, fmt } from '../hooks/useExpenses';

export default function BudgetWidget({ budgets, perCategory, onSave }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState({});
  const [saving, setSaving] = useState(false);

  const startEdit = () => {
    setDraft({ ...budgets });
    setEditing(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave(draft);
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  const hasAnyBudget = CATEGORIES.some(c => (budgets[c] || 0) > 0);

  return (
    <div className="card">
      <div className="card-header">
        <span className="card-title">
          <span className="icon">🎯</span> Monthly Budgets
        </span>
        {!editing ? (
          <button className="btn btn-ghost" style={{ padding: '4px 10px', fontSize: '0.78rem' }} onClick={startEdit}>
            ✏️ Edit
          </button>
        ) : (
          <div style={{ display: 'flex', gap: 6 }}>
            <button className="btn btn-ghost" style={{ padding: '4px 10px', fontSize: '0.78rem' }} onClick={() => setEditing(false)} disabled={saving}>
              Cancel
            </button>
            <button className="btn btn-primary" style={{ padding: '4px 14px', fontSize: '0.78rem' }} onClick={handleSave} disabled={saving}>
              {saving ? '⏳' : '✓ Save'}
            </button>
          </div>
        )}
      </div>

      <div className="card-body">
        {editing ? (
          <div className="budget-grid">
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: 4 }}>
              Set ₹0 to disable a budget limit.
            </p>
            {CATEGORIES.map(cat => (
              <div key={cat} className="budget-input-row">
                <span style={{ color: CATEGORY_COLORS[cat], fontSize: '0.82rem', fontWeight: 600, width: 110 }}>
                  {cat}
                </span>
                <input
                  id={`budget-${cat}`}
                  className="input budget-input"
                  type="number"
                  min="0"
                  step="100"
                  placeholder="0"
                  value={draft[cat] ?? 0}
                  onChange={e => setDraft(d => ({ ...d, [cat]: e.target.value }))}
                  aria-label={`Budget for ${cat}`}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="budget-grid">
            {!hasAnyBudget && (
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center', padding: '8px 0' }}>
                No budgets set. Click Edit to add limits.
              </p>
            )}
            {CATEGORIES.map(cat => {
              const budget = budgets[cat] || 0;
              const spent = perCategory[cat] || 0;
              if (budget === 0) return null;

              const pct = Math.min((spent / budget) * 100, 100);
              const isOver = spent > budget;
              const isWarn = !isOver && pct >= 80;
              const fillClass = isOver ? 'over' : isWarn ? 'warn' : 'safe';

              return (
                <div key={cat} className="budget-row">
                  <div className="budget-row-header">
                    <span className="budget-cat">
                      <span style={{ width: 8, height: 8, borderRadius: '50%', background: CATEGORY_COLORS[cat], display: 'inline-block' }} />
                      {cat}
                      {isOver && <span style={{ fontSize: '0.7rem', background: 'rgba(244,63,94,0.15)', color: 'var(--red)', padding: '1px 6px', borderRadius: 99, marginLeft: 4 }}>Over!</span>}
                    </span>
                    <span className={`budget-amounts${isOver ? ' over' : ''}`}>
                      {fmt(spent)} / {fmt(budget)}
                    </span>
                  </div>
                  <div className="budget-track">
                    <div
                      className={`budget-fill ${fillClass}`}
                      style={{ width: `${pct}%` }}
                      role="progressbar"
                      aria-valuenow={Math.round(pct)}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`${cat} budget: ${Math.round(pct)}% used`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
