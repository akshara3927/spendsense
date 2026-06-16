import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

export default function GroupDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [group, setGroup] = useState(null);
  const [settlements, setSettlements] = useState([]);
  const [showAddMember, setShowAddMember] = useState(false);
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [memberEmail, setMemberEmail] = useState('');
  const [expenseForm, setExpenseForm] = useState({ title: '', amount: '', note: '' });
  const [error, setError] = useState('');

  const fetchGroup = async () => {
    const [groupRes, settlementRes] = await Promise.all([
      api.get('/groups'),
      api.get(`/groups/${id}/settlements`),
    ]);
    setGroup(groupRes.data.find((g) => g._id === id));
    setSettlements(settlementRes.data.settlements);
  };

  useEffect(() => { fetchGroup(); }, [id]);

  const handleAddMember = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post(`/groups/${id}/members`, { email: memberEmail });
      setMemberEmail('');
      setShowAddMember(false);
      fetchGroup();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed');
    }
  };

  const handleAddExpense = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post(`/groups/${id}/expenses`, {
        ...expenseForm,
        amount: Number(expenseForm.amount),
      });
      setExpenseForm({ title: '', amount: '', note: '' });
      setShowAddExpense(false);
      fetchGroup();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed');
    }
  };

  if (!group) return <div className="loading">Loading…</div>;

  const totalSpent = group.expenses.reduce((s, e) => s + e.amount, 0);

  return (
    <div>
      <div className="page-header">
        <h1>👥 {group.name}</h1>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-ghost" onClick={() => setShowAddMember(true)}>
            + Add Member
          </button>
          <button className="btn btn-primary" onClick={() => setShowAddExpense(true)}>
            + Add Expense
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
        <div className="stat-card">
          <div className="stat-label">Total Spent</div>
          <div className="stat-value">₹{totalSpent.toFixed(0)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Members</div>
          <div className="stat-value">{group.members.length}</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* Members */}
        <div className="card">
          <div className="card-title">Members</div>
          {group.members.map((m) => (
            <div key={m._id} style={{ display: 'flex', alignItems: 'center', gap: 10,
              padding: '8px 0', borderBottom: '1px solid #e5e7eb' }}>
              <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#ede9fe',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 13, fontWeight: 600, color: '#6c63ff' }}>
                {m.name[0].toUpperCase()}
              </div>
              <div>
                <div style={{ fontWeight: 500 }}>{m.name}</div>
                <div style={{ fontSize: 12, color: '#6b7280' }}>{m.email}</div>
              </div>
              {m._id === group.createdBy._id && (
                <span className="badge" style={{ marginLeft: 'auto' }}>Admin</span>
              )}
            </div>
          ))}
        </div>

        {/* Settlements */}
        <div className="card">
          <div className="card-title">Who Owes Whom</div>
          {settlements.length === 0 ? (
            <div className="empty-state" style={{ padding: 20 }}>All settled up! ✅</div>
          ) : (
            settlements.map((s, i) => (
              <div key={i} className="settlement-item">
                <span style={{ fontWeight: 500 }}>{s.from}</span>
                <span style={{ color: '#6b7280' }}>owes</span>
                <span style={{ fontWeight: 500 }}>{s.to}</span>
                <span className="settlement-amount">₹{s.amount}</span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Expenses */}
      <div className="card" style={{ marginTop: 16 }}>
        <div className="card-title">Group Expenses</div>
        {group.expenses.length === 0 ? (
          <div className="empty-state">No expenses yet. Add one above!</div>
        ) : (
          [...group.expenses].reverse().map((e) => (
            <div className="expense-item" key={e._id}>
              <div className="expense-info">
                <h3>{e.title}</h3>
                <p>
                  Paid by <strong>{e.paidBy?.name}</strong> ·
                  Split among {e.splitAmong.length} ·{' '}
                  {new Date(e.date).toLocaleDateString()}
                  {e.note && ` · ${e.note}`}
                </p>
              </div>
              <div className="expense-amount">₹{e.amount}</div>
            </div>
          ))
        )}
      </div>

      {/* Add Member Modal */}
      {showAddMember && (
        <div className="modal-overlay" onClick={() => setShowAddMember(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Add Member</h2>
            {error && <div className="error-msg">{error}</div>}
            <form onSubmit={handleAddMember}>
              <div className="form-group">
                <label>User Email</label>
                <input type="email" value={memberEmail}
                  onChange={(e) => setMemberEmail(e.target.value)}
                  placeholder="friend@example.com" required />
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button type="button" className="btn btn-ghost" onClick={() => setShowAddMember(false)}>Cancel</button>
                <button className="btn btn-primary">Add</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Expense Modal */}
      {showAddExpense && (
        <div className="modal-overlay" onClick={() => setShowAddExpense(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Add Group Expense</h2>
            <p style={{ fontSize: 13, color: '#6b7280', marginBottom: 16 }}>
              You'll be marked as the payer. Amount is split equally among all members.
            </p>
            {error && <div className="error-msg">{error}</div>}
            <form onSubmit={handleAddExpense}>
              <div className="form-group">
                <label>Title</label>
                <input value={expenseForm.title}
                  onChange={(e) => setExpenseForm((f) => ({ ...f, title: e.target.value }))}
                  placeholder="e.g. Hotel booking" required />
              </div>
              <div className="form-group">
                <label>Amount (₹)</label>
                <input type="number" value={expenseForm.amount}
                  onChange={(e) => setExpenseForm((f) => ({ ...f, amount: e.target.value }))}
                  placeholder="0" min="1" required />
              </div>
              <div className="form-group">
                <label>Note (optional)</label>
                <input value={expenseForm.note}
                  onChange={(e) => setExpenseForm((f) => ({ ...f, note: e.target.value }))}
                  placeholder="Optional note" />
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button type="button" className="btn btn-ghost" onClick={() => setShowAddExpense(false)}>Cancel</button>
                <button className="btn btn-primary">Add</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
