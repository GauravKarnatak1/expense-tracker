import { CATEGORIES, CATEGORY_COLORS, fmt } from '../hooks/useExpenses';

export default function SummaryPanel({ totalThisMonth, highestExpense, perCategory }) {
  const maxCatAmount = Math.max(...Object.values(perCategory), 1);

  const now = new Date();
  const monthName = now.toLocaleString('en-IN', { month: 'long', year: 'numeric' });

  return (
    <div className="card summary-panel">
      <div className="card-header">
        <span className="card-title">
          <span className="icon">📊</span> Summary
        </span>
        <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{monthName}</span>
      </div>

      <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* Top stats */}
        <div className="summary-stat-grid">
          <div className="stat-card full-width">
            <div className="stat-label">Total Spent This Month</div>
            <div className="stat-value accent">{fmt(totalThisMonth)}</div>
          </div>

          <div className="stat-card">
            <div className="stat-label">Highest Expense</div>
            {highestExpense ? (
              <>
                <div className="stat-value" style={{ fontSize: '1.1rem' }}>
                  {fmt(highestExpense.amount)}
                </div>
                <div className="stat-sub">{highestExpense.category} · {highestExpense.note || 'No note'}</div>
              </>
            ) : (
              <div className="stat-value" style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>—</div>
            )}
          </div>

          <div className="stat-card">
            <div className="stat-label">Categories Used</div>
            <div className="stat-value" style={{ fontSize: '1.6rem' }}>
              {CATEGORIES.filter(c => perCategory[c] > 0).length}
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 400 }}>
                {' '}/ {CATEGORIES.length}
              </span>
            </div>
          </div>
        </div>

        {/* Per-category breakdown */}
        <div>
          <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)', marginBottom: 10 }}>
            By Category
          </div>
          <div className="category-breakdown">
            {CATEGORIES.map(cat => {
              const amount = perCategory[cat] || 0;
              const pct = (amount / maxCatAmount) * 100;
              const color = CATEGORY_COLORS[cat];
              return (
                <div key={cat}>
                  <div className="cat-row">
                    <span className="cat-dot" style={{ background: color }} />
                    <span className="cat-name">{cat}</span>
                    <span className="cat-amount">{amount > 0 ? fmt(amount) : <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>—</span>}</span>
                  </div>
                  <div style={{ paddingLeft: 18 }}>
                    <div className="cat-bar-track">
                      <div
                        className="cat-bar-fill"
                        style={{ width: `${pct}%`, background: color, opacity: amount > 0 ? 1 : 0.2 }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
