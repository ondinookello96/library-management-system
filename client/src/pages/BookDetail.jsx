import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useReadingList } from '../context/ReadingListContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';
const EMPTY_REVIEW_DATA = { averageRating: 0, totalReviews: 0, reviews: [] };

export default function BookDetail() {
  const { id } = useParams();
  const { token } = useAuth();
  const { addBook, removeBook, isInReadingList } = useReadingList();

  const [book, setBook] = useState(null);
  const [reviewData, setReviewData] = useState({ bookId: null, ...EMPTY_REVIEW_DATA });
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState('');
  const [reviewLoadError, setReviewLoadError] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchReviews = useCallback(async (signal) => {
    try {
      const res = await fetch(`${API_URL}/books/${id}/reviews`, { signal });
      if (!res.ok) {
        throw new Error(`Error loading reviews (${res.status})`);
      }
      setReviewData({ ...(await res.json()), bookId: id });
      setReviewLoadError(null);
    } catch (err) {
      if (err.name !== 'AbortError') {
        setReviewLoadError({
          bookId: id,
          message: err.message || 'Failed to load reviews.',
        });
      }
    }
  }, [id]);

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
    fetchReviews(controller.signal);
    return () => controller.abort();
  }, [id, fetchReviews]);

  async function handleReviewSubmit(e) {
    e.preventDefault();
    setReviewError('');
    setSubmittingReview(true);
    try {
      const res = await fetch(`${API_URL}/books/${id}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ rating: Number(rating), comment }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to submit review');
      }
      setComment('');
      await fetchReviews();
    } catch (err) {
      setReviewError(err.message || 'Failed to submit review.');
    } finally {
      setSubmittingReview(false);
    }
  }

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
  const saved = isInReadingList(book.id);
  const currentReviewData = reviewData.bookId === id
    ? reviewData
    : EMPTY_REVIEW_DATA;
  const currentReviewLoadError = reviewLoadError?.bookId === id
    ? reviewLoadError.message
    : '';

  return (
    <article className="book-detail">
      <Link to="/" className="back-link">
        &larr; Back to Catalog
      </Link>

      <div className="detail-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
          {book.genre?.name && <span className="genre-badge">{book.genre.name}</span>}
          <span className="copies-badge">
            ★ {currentReviewData.averageRating || 'No ratings'} ({currentReviewData.totalReviews} reviews)
          </span>
        </div>
        <h1>{book.title}</h1>
        <p className="detail-author">By {book.author}</p>

        <div style={{ marginBottom: '1.25rem' }}>
          <button
            type="button"
            onClick={() => (saved ? removeBook(book.id) : addBook(book))}
            className={saved ? 'saved-btn' : 'primary-btn'}
          >
            {saved ? 'Saved in Reading List ✓' : '+ Add to Reading List'}
          </button>
        </div>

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

      <div className="detail-card" style={{ marginTop: '1.5rem' }}>
        <h2>Patron Reviews ({currentReviewData.totalReviews})</h2>

        {token ? (
          <form onSubmit={handleReviewSubmit} className="stacked-form" style={{ marginBottom: '1.5rem' }}>
            {reviewError && <div className="state-box error-box" role="alert">{reviewError}</div>}

            <label className="form-field">
              <span>Your Rating</span>
              <select
                value={rating}
                onChange={(e) => setRating(e.target.value)}
                className="select-control"
              >
                <option value={5}>★★★★★ (5 - Excellent)</option>
                <option value={4}>★★★★☆ (4 - Very Good)</option>
                <option value={3}>★★★☆☆ (3 - Good)</option>
                <option value={2}>★★☆☆☆ (2 - Fair)</option>
                <option value={1}>★☆☆☆☆ (1 - Poor)</option>
              </select>
            </label>

            <label className="form-field">
              <span>Review Comment (Optional)</span>
              <textarea
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your thoughts on this book..."
                className="search-input"
              />
            </label>

            <button type="submit" disabled={submittingReview} className="primary-btn">
              {submittingReview ? 'Saving Review...' : 'Post Review'}
            </button>
          </form>
        ) : (
          <p className="detail-author" style={{ marginTop: '0.5rem' }}>
            <Link to="/login" className="details-link">Sign in</Link> to leave a rating and review.
          </p>
        )}

        {currentReviewLoadError && (
          <div className="state-box error-box" role="alert">{currentReviewLoadError}</div>
        )}
        {!currentReviewLoadError && currentReviewData.reviews.length === 0 ? (
          <p className="copies-badge">No reviews yet. Be the first to review this title!</p>
        ) : (
          !currentReviewLoadError && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {currentReviewData.reviews.map((rev) => (
                <div
                  key={rev.id}
                  style={{
                    paddingTop: '0.85rem',
                    borderTop: '1px solid var(--border)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <strong>{rev.user?.name || rev.user?.email}</strong>
                    <span>{'★'.repeat(rev.rating)}{'☆'.repeat(5 - rev.rating)}</span>
                  </div>
                  {rev.comment && <p style={{ marginTop: '0.35rem' }}>{rev.comment}</p>}
                </div>
              ))}
            </div>
          )
        )}
      </div>
    </article>
  );
}
