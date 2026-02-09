import React, { useState, useEffect, useRef, useCallback } from 'react';
import { movieService } from '../services/api';
import MovieCard from '../components/MovieCard';

const Home = () => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [offset, setOffset] = useState(0);
  const [search, setSearch] = useState('');
<<<<<<< Updated upstream
<<<<<<< Updated upstream
<<<<<<< Updated upstream
  const [genres, setGenres] = useState([]);
=======
  const [searchTerm, setSearchTerm] = useState('');
>>>>>>> Stashed changes
=======
  const [searchTerm, setSearchTerm] = useState('');
>>>>>>> Stashed changes
=======
  const [searchTerm, setSearchTerm] = useState('');
>>>>>>> Stashed changes
  const [filters, setFilters] = useState({
    sub_genre: '',
    director: '',
    year_from: '',
    year_to: '',
    sort_by: 'created_at',
    order: 'DESC'
  });
  const observer = useRef();
  const searchDebounceRef = useRef();

  const MOVIES_PER_PAGE = 50;

  // Fetch available genres on mount
  useEffect(() => {
    const fetchGenres = async () => {
      try {
        const response = await movieService.getGenres();
        setGenres(response.data.genres || []);
      } catch (error) {
        console.error('Error fetching genres:', error);
      }
    };
    fetchGenres();
  }, []);

  const fetchMovies = useCallback(async (currentOffset = 0) => {
    setLoading(true);
    try {
      const params = { 
        ...filters, 
        limit: MOVIES_PER_PAGE, 
        offset: currentOffset 
      };
      if (searchTerm) params.search = searchTerm;
      
      const response = await movieService.getMovies(params);
      const newMovies = response.data.movies || [];
      
      setMovies(newMovies);
      setOffset(MOVIES_PER_PAGE);
      setHasMore(newMovies.length === MOVIES_PER_PAGE);
    } catch (error) {
      console.error('Error fetching movies:', error);
    } finally {
      setLoading(false);
    }
  }, [filters, search]);

  const loadMoreMovies = useCallback(async () => {
    if (loadingMore || !hasMore) return;
    
    setLoadingMore(true);
    try {
      const params = { 
        ...filters, 
        limit: MOVIES_PER_PAGE, 
        offset: offset 
      };
      if (searchTerm) params.search = searchTerm;
      
      const response = await movieService.getMovies(params);
      const newMovies = response.data.movies || [];
      
      setMovies(prev => [...prev, ...newMovies]);
      setOffset(prev => prev + MOVIES_PER_PAGE);
      setHasMore(newMovies.length === MOVIES_PER_PAGE);
    } catch (error) {
      console.error('Error loading more movies:', error);
    } finally {
      setLoadingMore(false);
    }
  }, [filters, searchTerm, offset, loadingMore, hasMore]);

  const lastMovieElementRef = useCallback(node => {
    if (loading || loadingMore) return;
    if (observer.current) observer.current.disconnect();
    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore) {
        loadMoreMovies();
      }
    });
    if (node) observer.current.observe(node);
  }, [loading, loadingMore, hasMore, loadMoreMovies]);

  useEffect(() => {
    // Reset and fetch new movies when filters or search term change
    setMovies([]);
    setOffset(0);
    setHasMore(true);
    fetchMovies(0);
  }, [filters, searchTerm, fetchMovies]);

  const handleSearch = (e) => {
    e.preventDefault();
    setSearchTerm(search);
    setMovies([]);
    setOffset(0);
    setHasMore(true);
  };

  // Debounced search effect
  useEffect(() => {
    if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    searchDebounceRef.current = setTimeout(() => {
      if (search !== searchTerm) {
        setSearchTerm(search);
      }
    }, 500);
    return () => clearTimeout(searchDebounceRef.current);
  }, [search, searchTerm]);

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
            <label>Genre / Sub-Genre</label>
            <select
              value={filters.sub_genre}
              onChange={(e) => handleFilterChange('sub_genre', e.target.value)}
              className="filter-select"
            >
              <option value="">All Genres</option>
              {genres.map(genre => (
                <option key={genre} value={genre}>{genre}</option>
              ))}
            </select>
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
            Showing {movies.length} movies {hasMore ? '(scroll for more)' : ''}
          </p>
          <div className="movie-grid">
            {movies.map((movie, index) => {
              if (movies.length === index + 1) {
                return (
                  <div ref={lastMovieElementRef} key={movie.id}>
                    <MovieCard movie={movie} />
                  </div>
                );
              } else {
                return <MovieCard key={movie.id} movie={movie} />;
              }
            })}
          </div>
          {loadingMore && (
            <div className="loading" style={{ marginTop: '2rem' }}>
              Loading more movies...
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Home;
