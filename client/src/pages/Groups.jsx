import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';

export default function Groups() {
  const [groups, setGroups] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const fetchGroups = () => api.get('/groups').then((r) => setGroups(r.data));

  useEffect(() => { fetchGroups(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/groups', { name });
      setName('');
      setShowModal(false);
      fetchGroups();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed');
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>Groups</h1>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          + New Group
        </button>
      </div>

      {groups.length === 0 ? (
        <div className="card">
          <div className="empty-state">No groups yet. Create one to split expenses with friends!</div>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 12 }}>
          {groups.map((g) => (
            <Link to={`/groups/${g._id}`} key={g._id}
              style={{ textDecoration: 'none' }}>
              <div className="card" style={{ cursor: 'pointer', transition: 'border-color .15s' }}
                onMouseEnter={(e) => e.currentTarget.style.borderColor = '#6c63ff'}
                onMouseLeave={(e) => e.currentTarget.style.borderColor = '#e5e7eb'}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 15 }}>👥 {g.name}</div>
                    <div style={{ color: '#6b7280', fontSize: 13, marginTop: 4 }}>
                      {g.members.length} member{g.members.length !== 1 ? 's' : ''} ·{' '}
                      {g.expenses.length} expense{g.expenses.length !== 1 ? 's' : ''}
                    </div>
                  </div>
                  <div style={{ color: '#6c63ff', fontSize: 13 }}>View →</div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Create Group</h2>
            {error && <div className="error-msg">{error}</div>}
            <form onSubmit={handleCreate}>
              <div className="form-group">
                <label>Group Name</label>
                <input value={name} onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Goa Trip, Flat Mates" required />
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                <button className="btn btn-primary">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
