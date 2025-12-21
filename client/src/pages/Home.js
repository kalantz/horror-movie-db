import React, { useState, useEffect } from 'react';
import { movieService } from '../services/api';
import MovieCard from '../components/MovieCard';

const Home = () => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({
    sub_genre: '',
    director: '',
    year_from: '',
    year_to: '',
    sort_by: 'title',
    order: 'ASC'
  });

  useEffect(() => {
    fetchMovies();
  }, [filters]);

  const fetchMovies = async () => {
    setLoading(true);
    try {
      const params = { ...filters };
      if (search) params.search = search;
      
      const response = await movieService.getMovies(params);
      setMovies(response.data.movies || []);
    } catch (error) {
      console.error('Error fetching movies:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchMovies();
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div>
      <h1 style={{ textAlign: 'center', color: '#ff0000', marginBottom: '2rem', fontSize: '2.5rem' }}>
        Horror Movie Database
      </h1>

      <div className="search-filters">
        <form onSubmit={handleSearch} className="search-bar">
          <input
            type="text"
            placeholder="Search movies by title or plot..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-input"
          />
          <button type="submit" className="btn btn-primary">Search</button>
        </form>

        <div className="filters">
          <div className="filter-group">
            <label>Sub-Genre</label>
            <input
              type="text"
              placeholder="e.g., Slasher, Supernatural"
              value={filters.sub_genre}
              onChange={(e) => handleFilterChange('sub_genre', e.target.value)}
              className="search-input"
            />
          </div>

          <div className="filter-group">
            <label>Director</label>
            <input
              type="text"
              placeholder="Director name"
              value={filters.director}
              onChange={(e) => handleFilterChange('director', e.target.value)}
              className="search-input"
            />
          </div>

          <div className="filter-group">
            <label>Year From</label>
            <input
              type="number"
              placeholder="1960"
              value={filters.year_from}
              onChange={(e) => handleFilterChange('year_from', e.target.value)}
              className="search-input"
            />
          </div>

          <div className="filter-group">
            <label>Year To</label>
            <input
              type="number"
              placeholder="2024"
              value={filters.year_to}
              onChange={(e) => handleFilterChange('year_to', e.target.value)}
              className="search-input"
            />
          </div>

          <div className="filter-group">
            <label>Sort By</label>
            <select
              value={filters.sort_by}
              onChange={(e) => handleFilterChange('sort_by', e.target.value)}
              className="filter-select"
            >
              <option value="title">Title</option>
              <option value="release_date">Release Date</option>
              <option value="director">Director</option>
            </select>
          </div>

          <div className="filter-group">
            <label>Order</label>
            <select
              value={filters.order}
              onChange={(e) => handleFilterChange('order', e.target.value)}
              className="filter-select"
            >
              <option value="ASC">Ascending</option>
              <option value="DESC">Descending</option>
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="loading">Loading movies...</div>
      ) : movies.length === 0 ? (
        <div className="empty-state">
          <h3>No movies found</h3>
          <p>Try adjusting your search or filters</p>
        </div>
      ) : (
        <>
          <p style={{ color: '#ccc', marginBottom: '1rem' }}>
            Found {movies.length} movies
          </p>
          <div className="movie-grid">
            {movies.map(movie => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default Home;
