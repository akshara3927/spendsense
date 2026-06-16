import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-brand">💸 SpendSense</div>

        <NavLink to="/" end>🏠 Dashboard</NavLink>
        <NavLink to="/expenses">💳 Expenses</NavLink>
        <NavLink to="/groups">👥 Groups</NavLink>
        <NavLink to="/analytics">📊 Analytics</NavLink>

        <div className="sidebar-footer">
          <div className="sidebar-user">Hi, {user?.name}</div>
          <button className="btn btn-ghost" style={{ width: '100%' }} onClick={handleLogout}>
            Logout
          </button>
        </div>
      </aside>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
