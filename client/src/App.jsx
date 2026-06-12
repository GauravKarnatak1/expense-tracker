import { useState, useCallback } from 'react';
import { useExpenses } from './hooks/useExpenses';
import { fmt } from './hooks/useExpenses';
import ExpenseForm from './components/ExpenseForm';
import ExpenseTable from './components/ExpenseTable';
import FilterBar from './components/FilterBar';
import SummaryPanel from './components/SummaryPanel';
import CategoryChart from './components/CategoryChart';
import BudgetWidget from './components/BudgetWidget';

// ── Toast system ─────────────────────────────────────────────
let _toastId = 0;
function useToast() {
  const [toasts, setToasts] = useState([]);
  const addToast = useCallback((msg, type = 'info') => {
    const id = ++_toastId;
    setToasts(t => [...t, { id, msg, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3000);
  }, []);
  return { toasts, addToast };
}

// ── CSV export ────────────────────────────────────────────────
function exportCSV(expenses) {
  const headers = ['Date', 'Category', 'Amount', 'Note'];
  const rows = expenses.map(e => [
    e.date,
    e.category,
    e.amount.toFixed(2),
    `"${(e.note || '').replace(/"/g, '""')}"`,
  ]);
  const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `expenses-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

// ── App ───────────────────────────────────────────────────────
export default function App() {
  const {
    expenses, budgets, loading, error,
    categoryFilter, setCategoryFilter,
    datePreset, setDatePreset,
    customFrom, setCustomFrom,
    customTo, setCustomTo,
    addExpense, editExpense, removeExpense, saveBudgets,
    totalThisMonth, highestExpense, perCategory,
  } = useExpenses();

  const { toasts, addToast } = useToast();

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [formLoading, setFormLoading] = useState(false);

  // Left-panel tab
  const [leftTab, setLeftTab] = useState('summary'); // 'summary' | 'chart' | 'budgets'

  const openAdd = () => { setEditTarget(null); setModalOpen(true); };
  const openEdit = (exp) => { setEditTarget(exp); setModalOpen(true); };
  const closeModal = () => { setModalOpen(false); setEditTarget(null); };

  const handleSave = async (data) => {
    setFormLoading(true);
    try {
      if (editTarget) {
        await editExpense(editTarget.id, data);
        addToast('Expense updated ✓', 'success');
      } else {
        await addExpense(data);
        addToast('Expense added ✓', 'success');
      }
      closeModal();
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id) => {
    await removeExpense(id);
    addToast('Expense deleted', 'info');
  };

  const handleSaveBudgets = async (data) => {
    await saveBudgets(data);
    addToast('Budgets saved ✓', 'success');
  };

  return (
    <div className="app-wrapper">
      {/* ── Header ── */}
      <header className="app-header">
        <div className="header-brand">
          <div className="header-logo">💸</div>
          <div>
            <h1>SpendWise</h1>
            <p>Personal Expense Tracker</p>
          </div>
        </div>

        <div className="header-actions">
          <button
            id="btn-export-csv"
            className="btn btn-secondary"
            onClick={() => { exportCSV(expenses); addToast(`Exported ${expenses.length} records`, 'info'); }}
            disabled={expenses.length === 0}
            title="Export visible expenses as CSV"
          >
            ⬇ Export CSV
          </button>
          <button
            id="btn-add-expense"
            className="btn btn-primary"
            onClick={openAdd}
          >
            ＋ Add Expense
          </button>
        </div>
      </header>

      {/* ── Error banner ── */}
      {error && (
        <div style={{
          background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.3)',
          borderRadius: 12, padding: '14px 20px', marginBottom: 24,
          color: 'var(--red)', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: 10,
        }}>
          ⚠ {error}
        </div>
      )}

      {/* ── Main grid ── */}
      <div className="main-grid">
        {/* ── Left column ── */}
        <aside className="left-col">
          {/* Tab switcher */}
          <div className="tabs">
            <button className={`tab-btn${leftTab === 'summary' ? ' active' : ''}`} onClick={() => setLeftTab('summary')}>📊 Summary</button>
            <button className={`tab-btn${leftTab === 'chart' ? ' active' : ''}`} onClick={() => setLeftTab('chart')}>🍩 Chart</button>
            <button className={`tab-btn${leftTab === 'budgets' ? ' active' : ''}`} onClick={() => setLeftTab('budgets')}>🎯 Budgets</button>
          </div>

          {leftTab === 'summary' && (
            <SummaryPanel
              totalThisMonth={totalThisMonth}
              highestExpense={highestExpense}
              perCategory={perCategory}
            />
          )}

          {leftTab === 'chart' && (
            <div className="card">
              <div className="card-header">
                <span className="card-title"><span className="icon">🍩</span> Spending by Category</span>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>This Month</span>
              </div>
              <div className="card-body" style={{ padding: '16px 8px' }}>
                <CategoryChart perCategory={perCategory} />
              </div>
            </div>
          )}

          {leftTab === 'budgets' && (
            <BudgetWidget
              budgets={budgets}
              perCategory={perCategory}
              onSave={handleSaveBudgets}
            />
          )}
        </aside>

        {/* ── Right column ── */}
        <main className="right-col">
          {/* Filter card */}
          <div className="card">
            <div className="card-header">
              <span className="card-title"><span className="icon">🔍</span> Filter</span>
            </div>
            <div className="card-body">
              <FilterBar
                categoryFilter={categoryFilter}
                setCategoryFilter={setCategoryFilter}
                datePreset={datePreset}
                setDatePreset={setDatePreset}
                customFrom={customFrom}
                setCustomFrom={setCustomFrom}
                customTo={customTo}
                setCustomTo={setCustomTo}
                count={expenses.length}
              />
            </div>
          </div>

          {/* Expense list card */}
          <div className="card">
            <div className="card-header">
              <span className="card-title"><span className="icon">🧾</span> Expenses</span>
              {expenses.length > 0 && (
                <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--accent-light)' }}>
                  {fmt(expenses.reduce((s, e) => s + e.amount, 0))}
                </span>
              )}
            </div>
            <ExpenseTable
              expenses={expenses}
              loading={loading}
              onEdit={openEdit}
              onDelete={handleDelete}
            />
          </div>
        </main>
      </div>

      {/* ── Add / Edit Modal ── */}
      {modalOpen && (
        <div
          className="modal-overlay"
          onClick={e => e.target === e.currentTarget && closeModal()}
          role="dialog"
          aria-modal="true"
          aria-label={editTarget ? 'Edit expense' : 'Add expense'}
        >
          <div className="modal">
            <div className="modal-header">
              <span className="modal-title">
                {editTarget ? '✏️ Edit Expense' : '➕ New Expense'}
              </span>
              <button
                className="btn btn-ghost btn-icon"
                onClick={closeModal}
                aria-label="Close modal"
              >
                ✕
              </button>
            </div>
            <ExpenseForm
              initial={editTarget}
              onSave={handleSave}
              onCancel={closeModal}
              loading={formLoading}
            />
          </div>
        </div>
      )}

      {/* ── Toasts ── */}
      <div className="toast-container" aria-live="polite">
        {toasts.map(t => (
          <div key={t.id} className={`toast ${t.type}`}>
            {t.type === 'success' && '✅'}
            {t.type === 'error' && '❌'}
            {t.type === 'info' && 'ℹ️'}
            {t.msg}
          </div>
        ))}
      </div>
    </div>
  );
}
