import { NavLink, useNavigate } from 'react-router-dom';
import { api } from '../services/api';

const LINKS = [
  { to: '/dashboard', label: 'Dashboard', icon: 'bi-grid-1x2' },
  { to: '/rooms', label: 'Rooms', icon: 'bi-door-open' },
  { to: '/customers', label: 'Customers', icon: 'bi-people' },
  { to: '/reservations', label: 'Reservations', icon: 'bi-calendar-check' },
  { to: '/checkin', label: 'Check-in / Check-out', icon: 'bi-key' },
  { to: '/payments', label: 'Payments', icon: 'bi-credit-card' },
  { to: '/staff', label: 'Staff', icon: 'bi-person-badge' }
];

export default function Sidebar({ open, onClose }) {
  const navigate = useNavigate();
  const admin = JSON.parse(localStorage.getItem('admin') || '{}');

  async function handleLogout() {
    try {
      await api.post('/auth/logout');
    } catch (err) {
      console.error(err);
    }
    localStorage.removeItem('token');
    localStorage.removeItem('admin');
    navigate('/login');
  }

  return (
    <>
      {open && <div className="sidebar-overlay" onClick={onClose}></div>}
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="brand">
          <span className="brand-mark">
            <i className="bi bi-building"></i>
          </span>
          <div>
            <h1>Grand Stay</h1>
            <p>Hotel Management</p>
          </div>
        </div>

        <nav className="sidebar-nav">
          {LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={onClose}
              className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}
            >
              <i className={`bi ${link.icon}`}></i>
              <span>{link.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="admin-chip">
            <i className="bi bi-person-circle"></i>
            <div>
              <strong>{admin.full_name || 'Administrator'}</strong>
              <small>{admin.username || 'admin'}</small>
            </div>
          </div>
          <button className="btn btn-outline-secondary btn-sm w-100" onClick={handleLogout}>
            <i className="bi bi-box-arrow-right me-1"></i> Logout
          </button>
        </div>
      </aside>
    </>
  );
}
