import { useEffect, useState } from 'react';
import api from '../utils/api';

const CATEGORIES = ['Food','Transport','Shopping','Entertainment','Health','Utilities','Education','Other'];

const emptyForm = { title: '', amount: '', category: 'Food', date: '', note: '' };

export default function Expenses() {
  const [expenses, setExpenses] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [filterCat, setFilterCat] = useState('');

  const fetchExpenses = async () => {
    const params = filterCat ? { category: filterCat } : {};
    const { data } = await api.get('/expenses', { params });
    setExpenses(data);
  };

  useEffect(() => { fetchExpenses(); }, [filterCat]);

  const handleChange = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleAdd = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/expenses', { ...form, amount: Number(form.amount) });
      setShowModal(false);
      setForm(emptyForm);
      fetchExpenses();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this expense?')) return;
    await api.delete(`/expenses/${id}`);
    setExpenses((prev) => prev.filter((e) => e._id !== id));
  };

  return (
    <div>
      <div className="page-header">
        <h1>My Expenses</h1>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          + Add Expense
        </button>
      </div>

      {/* Filter */}
      <div style={{ marginBottom: 20 }}>
        <select value={filterCat} onChange={(e) => setFilterCat(e.target.value)}
          style={{ minWidth: 160 }}>
          <option value="">All Categories</option>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>

      <div className="card">
        {expenses.length === 0 ? (
          <div className="empty-state">No expenses found.</div>
        ) : (
          expenses.map((e) => (
            <div className="expense-item" key={e._id}>
              <div className="expense-info">
                <h3>{e.title}</h3>
                <p>
                  <span className="badge">{e.category}</span>{' '}
                  · {new Date(e.date).toLocaleDateString()}
                  {e.note && ` · ${e.note}`}
                </p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div className="expense-amount">−₹{e.amount}</div>
                <button className="btn btn-danger" style={{ padding: '4px 10px' }}
                  onClick={() => handleDelete(e._id)}>
                  ✕
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Add Expense</h2>
            {error && <div className="error-msg">{error}</div>}
            <form onSubmit={handleAdd}>
              <div className="form-group">
                <label>Title</label>
                <input name="title" value={form.title} onChange={handleChange}
                  placeholder="e.g. Lunch at Swiggy" required />
              </div>
              <div className="form-group">
                <label>Amount (₹)</label>
                <input name="amount" type="number" value={form.amount}
                  onChange={handleChange} placeholder="0" min="1" required />
              </div>
              <div className="form-group">
                <label>Category</label>
                <select name="category" value={form.category} onChange={handleChange}>
                  {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Date</label>
                <input name="date" type="date" value={form.date} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label>Note (optional)</label>
                <input name="note" value={form.note} onChange={handleChange}
                  placeholder="Optional note" />
              </div>
              <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button className="btn btn-primary" disabled={loading}>
                  {loading ? 'Saving…' : 'Add Expense'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
