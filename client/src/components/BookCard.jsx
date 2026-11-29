// client/src/components/BookCard.jsx
import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';

export default function BookCard({ book }) {
  const { addBook, removeBook, isInReadingList } = useReadingList();
  const saved = isInReadingList(book.id);

  return (
    <article className="book-card">
      <div className="book-card-body">
        {book.genre?.name && (
          <span className="genre-badge">{book.genre.name}</span>
        )}
        <h3 className="book-title">
          <Link to={`/books/${book.id}`}>{book.title}</Link>
        </h3>
        <p className="book-author">by {book.author}</p>
      </div>

      <div className="book-card-footer">
        <button
          type="button"
          onClick={() => (saved ? removeBook(book.id) : addBook(book))}
          className={saved ? 'saved-btn' : 'bookmark-btn'}
        >
          {saved ? 'Saved ✓' : '+ Reading List'}
        </button>
        <Link to={`/books/${book.id}`} className="details-link">
          Details &rarr;
        </Link>
      </div>
    </article>
  );
} 