import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Layout.css';

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getNavLinks = () => {
    if (!user) return [];

    switch (user.role) {
      case 'ADMIN':
        return [
          { to: '/admin', label: 'Dashboard' },
          { to: '/admin/users', label: 'Users' },
          { to: '/admin/stores', label: 'Stores' },
        ];
      case 'NORMAL_USER':
        return [{ to: '/stores', label: 'Stores' }];
      case 'STORE_OWNER':
        return [{ to: '/owner', label: 'Dashboard' }];
      default:
        return [];
    }
  };

  return (
    <div className="layout">
      <header className="navbar">
        <div className="container navbar-inner">
          <Link to="/" className="navbar-brand">
            Store Rating
          </Link>
          {user && (
            <nav className="navbar-nav">
              {getNavLinks().map((link) => (
                <Link key={link.to} to={link.to} className="nav-link">
                  {link.label}
                </Link>
              ))}
              <Link to="/password" className="nav-link">Change Password</Link>
              <button className="btn btn-secondary btn-sm" onClick={handleLogout}>
                Logout
              </button>
            </nav>
          )}
        </div>
      </header>
      <main className="main-content">
        <div className="container">{children}</div>
      </main>
    </div>
  );
}
