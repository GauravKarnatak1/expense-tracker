import { CATEGORIES } from '../hooks/useExpenses';

const DATE_PRESETS = [
  { key: 'this-month', label: 'This Month' },
  { key: 'last-month', label: 'Last Month' },
  { key: 'all',        label: 'All Time' },
  { key: 'custom',     label: 'Custom' },
];

export default function FilterBar({
  categoryFilter, setCategoryFilter,
  datePreset, setDatePreset,
  customFrom, setCustomFrom,
  customTo, setCustomTo,
  count,
}) {
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Category filter */}
      <div className="filter-bar">
        <span className="filter-label">Category:</span>
        <div className="filter-group">
          <button
            className={`chip${categoryFilter === 'All' ? ' active' : ''}`}
            onClick={() => setCategoryFilter('All')}
          >
            All
          </button>
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              className={`chip${categoryFilter === cat ? ' active' : ''}`}
              onClick={() => setCategoryFilter(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Date filter */}
      <div className="filter-bar" style={{ alignItems: 'flex-start' }}>
        <span className="filter-label" style={{ paddingTop: 6 }}>Period:</span>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div className="filter-group">
            {DATE_PRESETS.map(p => (
              <button
                key={p.key}
                className={`chip${datePreset === p.key ? ' active' : ''}`}
                onClick={() => setDatePreset(p.key)}
              >
                {p.label}
              </button>
            ))}
          </div>

          {datePreset === 'custom' && (
            <div className="date-inputs">
              <input
                id="filter-from"
                type="date"
                className="input"
                style={{ width: 150 }}
                max={today}
                value={customFrom}
                onChange={e => setCustomFrom(e.target.value)}
                aria-label="From date"
              />
              <span>→</span>
              <input
                id="filter-to"
                type="date"
                className="input"
                style={{ width: 150 }}
                min={customFrom || undefined}
                max={today}
                value={customTo}
                onChange={e => setCustomTo(e.target.value)}
                aria-label="To date"
              />
            </div>
          )}
        </div>

        {count !== undefined && (
          <span style={{ marginLeft: 'auto', fontSize: '0.78rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', paddingTop: 6 }}>
            {count} result{count !== 1 ? 's' : ''}
          </span>
        )}
      </div>
    </div>
  );
}
