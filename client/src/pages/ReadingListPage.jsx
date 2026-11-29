// client/src/pages/ReadingListPage.jsx
import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';

export default function ReadingListPage() {
  const { items, removeBook, clearList } = useReadingList();

  return (
    <section className="reading-list-page">
      <div className="list-header">
        <div>
          <h1>My Reading List ({items.length})</h1>
          <p className="detail-author">Saved titles persist automatically across refreshes.</p>
        </div>
        {items.length > 0 && (
          <button type="button" onClick={clearList} className="danger-btn">
            Clear All
          </button>
        )}
      </div>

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