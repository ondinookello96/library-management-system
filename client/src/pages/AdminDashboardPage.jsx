// client/src/pages/AdminDashboardPage.jsx
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function AdminDashboardPage() {
  const { user, token } = useAuth();
  const [requests, setRequests] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadAdminData() {
      setLoading(true);
      setError('');
      try {
        const headers = { Authorization: `Bearer ${token}` };
        const [reqRes, bookRes] = await Promise.all([
          fetch(`${API_URL}/borrow-requests`, { headers }),
          fetch(`${API_URL}/bookings`, { headers }),
        ]);

        if (!reqRes.ok || !bookRes.ok) {
          throw new Error('Failed to load admin records (Librarian role required).');
        }

        setRequests(await reqRes.json());
        setBookings(await bookRes.json());
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    if (token) loadAdminData();
  }, [token]);

  async function updateRequestStatus(id, status) {
    try {
      const res = await fetch(`${API_URL}/borrow-requests/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      const updated = await res.json();
      if (!res.ok) throw new Error(updated.message || 'Update failed');
      setRequests((prev) => prev.map((r) => (r.id === id ? updated : r)));
    } catch (err) {
      setError(err.message);
    }
  }

  async function cancelBooking(id) {
    try {
      const res = await fetch(`${API_URL}/bookings/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: 'CANCELLED' }),
      });
      const updated = await res.json();
      if (!res.ok) throw new Error(updated.message || 'Cancel failed');
      setBookings((prev) => prev.map((b) => (b.id === id ? updated : b)));
    } catch (err) {
      setError(err.message);
    }
  }

  if (user && user.role !== 'LIBRARIAN') {
    return (
      <div className="state-box error-box" role="alert">
        <h2>Access Denied</h2>
        <p>Librarian privileges are required to view this page.</p>
      </div>
    );
  }

  if (loading) return <div className="state-box">Loading admin dashboard...</div>;

  return (
    <section className="admin-page">
      <h1>Librarian Admin Dashboard</h1>
      {error && <div className="state-box error-box">{error}</div>}

      <h2 style={{ margin: '1.5rem 0 0.75rem' }}>Borrow Requests ({requests.length})</h2>
      <div className="book-grid">
        {requests.map((req) => (
          <article key={req.id} className="book-card">
            <div>
              <span className="genre-badge">{req.status}</span>
              <h3 className="book-title">{req.book?.title}</h3>
              <p className="book-author">Patron: {req.user?.email}</p>
              {req.dueDate && (
                <p className="copies-badge">
                  Due: {new Date(req.dueDate).toLocaleDateString()}
                </p>
              )}
              {req.fineAmount > 0 && (
                <p style={{ color: '#b91c1c', fontWeight: 600 }}>
                  Late Fine: ${req.fineAmount.toFixed(2)}
                </p>
              )}
            </div>
            <div className="book-card-footer" style={{ gap: '0.4rem', flexWrap: 'wrap' }}>
              {req.status === 'PENDING' && (
                <>
                  <button
                    type="button"
                    onClick={() => updateRequestStatus(req.id, 'APPROVED')}
                    className="saved-btn"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => updateRequestStatus(req.id, 'REJECTED')}
                    className="remove-btn"
                  >
                    Reject
                  </button>
                </>
              )}
              {req.status === 'APPROVED' && (
                <button
                  type="button"
                  onClick={() => updateRequestStatus(req.id, 'RETURNED')}
                  className="primary-btn"
                >
                  Mark Returned
                </button>
              )}
            </div>
          </article>
        ))}
      </div>

      <h2 style={{ margin: '2rem 0 0.75rem' }}>Space Bookings ({bookings.length})</h2>
      <div className="book-grid">
        {bookings.map((b) => (
          <article key={b.id} className="book-card">
            <div>
              <span className="genre-badge">{b.status}</span>
              <h3 className="book-title">{b.space?.name}</h3>
              <p className="book-author">Patron: {b.user?.email}</p>
              <p className="copies-badge">
                {new Date(b.startTime).toLocaleString()} –{' '}
                {new Date(b.endTime).toLocaleTimeString()}
              </p>
            </div>
            {b.status !== 'CANCELLED' && (
              <div className="book-card-footer">
                <button
                  type="button"
                  onClick={() => cancelBooking(b.id)}
                  className="remove-btn"
                >
                  Cancel Booking
                </button>
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  );
} 