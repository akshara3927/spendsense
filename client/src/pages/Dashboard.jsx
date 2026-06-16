import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';

export default function Dashboard() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/expenses').then((res) => {
      setExpenses(res.data);
      setLoading(false);
    });
  }, []);

  const now = new Date();
  const thisMonth = expenses.filter((e) => {
    const d = new Date(e.date);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });

  const totalThisMonth = thisMonth.reduce((s, e) => s + e.amount, 0);
  const totalAll = expenses.reduce((s, e) => s + e.amount, 0);
  const recent = expenses.slice(0, 5);

  if (loading) return <div className="loading">Loading…</div>;

  return (
    <div>
      <div className="page-header">
        <h1>Dashboard</h1>
        <Link to="/expenses" className="btn btn-primary">+ Add Expense</Link>
      </div>

      <div className="stat-row">
        <div className="stat-card">
          <div className="stat-label">This Month</div>
          <div className="stat-value">₹{totalThisMonth.toFixed(0)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">All Time</div>
          <div className="stat-value">₹{totalAll.toFixed(0)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Transactions</div>
          <div className="stat-value">{expenses.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">This Month Count</div>
          <div className="stat-value">{thisMonth.length}</div>
        </div>
      </div>

      <div className="card">
        <div className="card-title">Recent Expenses</div>
        {recent.length === 0 ? (
          <div className="empty-state">No expenses yet. Add your first one!</div>
        ) : (
          recent.map((e) => (
            <div className="expense-item" key={e._id}>
              <div className="expense-info">
                <h3>{e.title}</h3>
                <p>
                  <span className="badge">{e.category}</span>{' '}
                  · {new Date(e.date).toLocaleDateString()}
                </p>
              </div>
              <div className="expense-amount">−₹{e.amount}</div>
            </div>
          ))
        )}
        {expenses.length > 5 && (
          <div style={{ marginTop: 16, textAlign: 'center' }}>
            <Link to="/expenses" style={{ color: '#6c63ff', fontSize: 13 }}>
              View all {expenses.length} expenses →
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
