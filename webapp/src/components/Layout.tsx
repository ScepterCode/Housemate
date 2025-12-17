import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Layout.css';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="layout">
      <nav className="navbar">
        <div className="nav-container">
          <Link to="/" className="nav-brand">🏠 Housemate</Link>
          
          <div className="nav-links">
            <Link to="/">Home</Link>
            <Link to="/roommates">Find Roommates</Link>
            <Link to="/listings">Find Listings</Link>
            <Link to="/create-listing">Post Listing</Link>
            <Link to="/messages">Messages</Link>
            <Link to="/profile">Profile</Link>
          </div>

          <div className="nav-user">
            <span>Hi, {user?.name}</span>
            <button onClick={handleLogout} className="btn-logout">Logout</button>
          </div>
        </div>
      </nav>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
