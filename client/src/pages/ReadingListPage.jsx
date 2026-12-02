// client/src/pages/ReadingListPage.jsx
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useReadingList } from '../context/ReadingListContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function ReadingListPage() {
  const { items, removeBook, clearList } = useReadingList();
  const { token } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function handleBorrowSubmit() {
    setError('');
    setSuccess('');
    setSubmitting(true);

    try {
      const res = await fetch(`${API_URL}/borrow-requests`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ bookIds: items.map((b) => b.id) }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to submit borrow request');
      }

      clearList();
      setSuccess('Borrow request submitted successfully!');
    } catch (err) {
      setError(err.message || 'Unable to submit borrow request.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="reading-list-page">
      <div className="list-header">
        <div>
          <h1>My Reading List ({items.length})</h1>
          <p className="detail-author">Saved titles persist automatically across refreshes.</p>
        </div>
        {items.length > 0 && (
          <div className="filter-group">
            <button
              type="button"
              onClick={handleBorrowSubmit}
              disabled={submitting}
              className="primary-btn"
            >
              {submitting ? 'Submitting...' : 'Submit Borrow Request'}
            </button>
            <button type="button" onClick={clearList} className="danger-btn">
              Clear All
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="state-box error-box" role="alert">
          {Array.isArray(error) ? error.join(', ') : error}
        </div>
      )}

      {success && (
        <div className="state-box success-box" role="status">
          {success}
        </div>
      )}

      {items.length === 0 ? (
        <div className="state-box empty-box">
          <h3>Your reading list is empty</h3>
          <p>Browse the catalog to bookmark books you want to read next.</p>
          <Link to="/" className="details-link">
            Browse Catalog &rarr;
          </Link>
        </div>
      ) : (
        <div className="book-grid">
          {items.map((book) => (
            <article key={book.id} className="book-card">
              <div>
                {book.genre?.name && (
                  <span className="genre-badge">{book.genre.name}</span>
                )}
                <h3 className="book-title">
                  <Link to={`/books/${book.id}`}>{book.title}</Link>
                </h3>
                <p className="book-author">by {book.author}</p>
              </div>
              <div className="book-card-footer">
                <Link to={`/books/${book.id}`} className="details-link">
                  Details
                </Link>
                <button
                  type="button"
                  onClick={() => removeBook(book.id)}
                  className="remove-btn"
                >
                  Remove
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
} 