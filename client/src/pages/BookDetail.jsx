import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function BookDetail() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchBookDetail() {
      setLoading(true);
      setError(null);

      try {
        const res = await fetch(`${API_URL}/books/${id}`, {
          signal: controller.signal,
        });
        if (!res.ok) {
          throw new Error(
            res.status === 404
              ? 'Book not found.'
              : `Error loading book details (${res.status})`
          );
        }
        const data = await res.json();
        setBook(data);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Failed to load book details.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchBookDetail();
    return () => controller.abort();
  }, [id]);

  if (loading) {
    return (
      <div className="detail-card skeleton-detail" aria-busy="true">
        <div className="skeleton-line short" />
        <div className="skeleton-line title" />
        <div className="skeleton-line medium" />
        <div className="skeleton-line" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="state-box error-box" role="alert">
        <h2>Unable to load book</h2>
        <p>{error}</p>
        <Link to="/" className="back-btn">
          &larr; Back to Catalog
        </Link>
      </div>
    );
  }

  if (!book) return null;

  return (
    <article className="book-detail">
      <Link to="/" className="back-link">
        &larr; Back to Catalog
      </Link>

      <div className="detail-card">
        {book.genre?.name && (
          <span className="genre-badge">{book.genre.name}</span>
        )}
        <h1>{book.title}</h1>
        <p className="detail-author">By {book.author}</p>

        <dl className="detail-meta">
          <div>
            <dt>ISBN</dt>
            <dd>{book.isbn || 'N/A'}</dd>
          </div>
          <div>
            <dt>Total Copies</dt>
            <dd>{book.totalCopies ?? 1}</dd>
          </div>
          <div>
            <dt>Genre</dt>
            <dd>{book.genre?.name || 'Uncategorized'}</dd>
          </div>
          {book.publicationYear && (
            <div>
              <dt>Publication Year</dt>
              <dd>{book.publicationYear}</dd>
            </div>
          )}
        </dl>

        {book.genre?.description && (
          <div className="genre-about">
            <h3>About this Genre</h3>
            <p>{book.genre.description}</p>
          </div>
        )}
      </div>
    </article>
  );
}
