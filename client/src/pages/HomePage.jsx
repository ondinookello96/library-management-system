import { useState, useEffect, useCallback } from 'react';
import SearchBar from '../components/SearchBar';
import BookGrid from '../components/BookGrid';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function HomePage() {
  const [genres, setGenres] = useState([]);
  const [genreId, setGenreId] = useState('');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('title');

  useEffect(() => {
    const controller = new AbortController();

    async function loadGenres() {
      try {
        const res = await fetch(`${API_URL}/genres`, {
          signal: controller.signal,
        });
        if (!res.ok) return;
        const data = await res.json();
        setGenres(Array.isArray(data) ? data : data.data || []);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setGenres([]);
        }
      }
    }

    loadGenres();
    return () => controller.abort();
  }, []);

  const handleSearch = useCallback((value) => {
    setSearch(value);
  }, []);

  return (
    <section className="home-page">
      <div className="catalog-header">
        <h1>Explore the Collection</h1>
        <p>Browse available titles, filter by genre, or search by title and author.</p>
      </div>

      <div className="controls-bar">
        <SearchBar onSearch={handleSearch} />

        <div className="filter-group">
          <label htmlFor="genre-select" className="sr-only">
            Filter by Genre
          </label>
          <select
            id="genre-select"
            value={genreId}
            onChange={(e) => setGenreId(e.target.value)}
            className="select-control"
          >
            <option value="">All Genres</option>
            {genres.map((genre) => (
              <option key={genre.id} value={genre.id}>
                {genre.name}
              </option>
            ))}
          </select>

          <label htmlFor="sort-select" className="sr-only">
            Sort Books
          </label>
          <select
            id="sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="select-control"
          >
            <option value="title">Sort: Title (A-Z)</option>
            <option value="author">Sort: Author (A-Z)</option>
          </select>
        </div>
      </div>

      <BookGrid genreId={genreId} search={search} sortBy={sortBy} />
    </section>
  );
}
