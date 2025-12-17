import React from 'react';
import { Link, useLocation, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Layout.css';

const Layout: React.FC = () => {
  const { admin, logout } = useAuth();
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="layout">
      <nav className="sidebar">
        <div className="sidebar-header">
          <h1>Housemate Admin</h1>
          <p className="admin-info">{admin?.name}</p>
          <p className="admin-role">{admin?.role}</p>
        </div>

        <ul className="nav-menu">
          <li>
            <Link
              to="/dashboard"
              className={isActive('/dashboard') ? 'active' : ''}
            >
              📊 Dashboard
            </Link>
          </li>
          <li>
            <Link
              to="/users"
              className={isActive('/users') ? 'active' : ''}
            >
              👥 Users
            </Link>
          </li>
          <li>
            <Link
              to="/all-listings"
              className={isActive('/all-listings') ? 'active' : ''}
            >
              🏘️ All Listings
            </Link>
          </li>
          <li>
            <Link
              to="/flagged-listings"
              className={isActive('/flagged-listings') ? 'active' : ''}
            >
              🚩 Flagged Listings
            </Link>
          </li>
          <li>
            <Link
              to="/verifications"
              className={isActive('/verifications') ? 'active' : ''}
            >
              ✅ ID Verifications
            </Link>
          </li>
          <li>
            <Link
              to="/reports"
              className={isActive('/reports') ? 'active' : ''}
            >
              📝 Reports
            </Link>
          </li>
        </ul>

        <button className="logout-btn" onClick={logout}>
          🚪 Logout
        </button>
      </nav>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
