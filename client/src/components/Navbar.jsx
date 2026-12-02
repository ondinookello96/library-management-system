// client/src/components/Navbar.jsx
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useReadingList } from '../context/ReadingListContext';

export default function Navbar() {
  const { user, token, logout } = useAuth();
  const { items } = useReadingList();

  return (
    <header className="navbar">
      <div className="container nav-inner">
        <Link to="/" className="brand">
          Library Catalog
        </Link>

        <nav className="nav-links">
          <Link to="/">Catalog</Link>
          <Link to="/reading-list">
            Reading List <span className="nav-badge">({items.length})</span>
          </Link>
          <Link to="/book-space">Book a Space</Link>
          {user?.role === 'LIBRARIAN' && <Link to="/admin">Admin</Link>}

          {token ? (
            <>
              <span className="nav-user">{user?.name || user?.email}</span>
              <button type="button" onClick={logout} className="clear-btn">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register" className="primary-link">
                Register
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
} 