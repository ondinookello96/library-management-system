import { useState, useEffect } from 'react';

export default function SearchBar({ onSearch, delay = 350 }) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      onSearch(query.trim());
    }, delay);

    return () => clearTimeout(timer);
  }, [query, delay, onSearch]);

  return (
    <div className="search-bar">
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search by title or author..."
        aria-label="Search books by title or author"
        className="search-input"
      />
      {query && (
        <button
          type="button"
          onClick={() => setQuery('')}
          className="clear-btn"
          aria-label="Clear search"
        >
          Clear
        </button>
      )}
    </div>
  );
}
