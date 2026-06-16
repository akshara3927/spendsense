import { useEffect, useState } from 'react';
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from 'recharts';
import api from '../utils/api';

const COLORS = ['#6c63ff','#f59e0b','#22c55e','#ef4444','#3b82f6','#ec4899','#14b8a6','#8b5cf6'];

export default function Analytics() {
  const [data, setData] = useState({ byCategory: [], byMonth: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/expenses/analytics').then((r) => {
      setData(r.data);
      setLoading(false);
    });
  }, []);

  if (loading) return <div className="loading">Loading…</div>;

  const pieData = data.byCategory.map((c) => ({
    name: c._id,
    value: c.total,
  }));

  const totalSpend = pieData.reduce((s, c) => s + c.value, 0);

  return (
    <div>
      <div className="page-header">
        <h1>Analytics</h1>
      </div>

      <div className="stat-row" style={{ marginBottom: 24 }}>
        <div className="stat-card">
          <div className="stat-label">Total Spend (All Time)</div>
          <div className="stat-value">₹{totalSpend.toFixed(0)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Top Category</div>
          <div className="stat-value" style={{ fontSize: 18 }}>
            {pieData[0]?.name || '—'}
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* Pie Chart */}
        <div className="card">
          <div className="card-title">Spend by Category</div>
          {pieData.length === 0 ? (
            <div className="empty-state">No data yet.</div>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  dataKey="value"
                  label={({ name, percent }) =>
                    `${name} (${(percent * 100).toFixed(0)}%)`
                  }
                  labelLine={false}
                >
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => `₹${v.toFixed(0)}`} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Bar Chart */}
        <div className="card">
          <div className="card-title">Monthly Spending ({new Date().getFullYear()})</div>
          {data.byMonth.length === 0 ? (
            <div className="empty-state">No data yet.</div>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={data.byMonth}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `₹${v}`} />
                <Tooltip formatter={(v) => `₹${v.toFixed(0)}`} />
                <Bar dataKey="total" fill="#6c63ff" radius={[4, 4, 0, 0]} name="Spent" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Category table */}
      {pieData.length > 0 && (
        <div className="card" style={{ marginTop: 16 }}>
          <div className="card-title">Category Breakdown</div>
          {pieData.map((c, i) => (
            <div key={c.name} style={{ display: 'flex', alignItems: 'center', gap: 12,
              padding: '10px 0', borderBottom: '1px solid #e5e7eb' }}>
              <div style={{ width: 12, height: 12, borderRadius: '50%',
                background: COLORS[i % COLORS.length], flexShrink: 0 }} />
              <div style={{ flex: 1, fontWeight: 500 }}>{c.name}</div>
              <div style={{ color: '#6b7280', fontSize: 13 }}>
                {((c.value / totalSpend) * 100).toFixed(1)}%
              </div>
              <div style={{ fontWeight: 600 }}>₹{c.value.toFixed(0)}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
