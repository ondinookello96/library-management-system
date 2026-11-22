import { Link } from 'react-router-dom';

export default function BookCard({ book }) {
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
        <span className="copies-badge">
          {book.totalCopies ?? 1} {book.totalCopies === 1 ? 'copy' : 'copies'}
        </span>
        <Link to={`/books/${book.id}`} className="details-link">
          View Details &rarr;
        </Link>
      </div>
    </article>
  );
}
