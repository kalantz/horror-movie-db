import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { watchlistService } from '../services/api';
import { useAuth } from '../context/AuthContext';

const Watchlist = () => {
  const [watchlist, setWatchlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, watched, unwatched
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchWatchlist();
  }, [isAuthenticated, navigate]);

  const fetchWatchlist = async () => {
    setLoading(true);
    try {
      const response = await watchlistService.getWatchlist();
      setWatchlist(response.data.watchlist || []);
    } catch (error) {
      console.error('Error fetching watchlist:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsWatched = async (movieId, watched) => {
    try {
      await watchlistService.updateWatchStatus(movieId, watched);
      fetchWatchlist();
    } catch (error) {
      console.error('Error updating watch status:', error);
    }
  };

  const handleRemove = async (movieId) => {
    try {
      await watchlistService.removeFromWatchlist(movieId);
      fetchWatchlist();
    } catch (error) {
      console.error('Error removing from watchlist:', error);
    }
  };

  const filteredWatchlist = watchlist.filter(item => {
    if (filter === 'watched') return item.watched;
    if (filter === 'unwatched') return !item.watched;
    return true;
  });

  if (loading) {
    return <div className="loading">Loading watchlist...</div>;
  }

  return (
    <div>
      <h1 style={{ textAlign: 'center', color: '#ff0000', marginBottom: '2rem', fontSize: '2.5rem' }}>
        My Watchlist
      </h1>

      <div className="watchlist-filters">
        <button
          className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          All ({watchlist.length})
        </button>
        <button
          className={`filter-btn ${filter === 'unwatched' ? 'active' : ''}`}
          onClick={() => setFilter('unwatched')}
        >
          To Watch ({watchlist.filter(item => !item.watched).length})
        </button>
        <button
          className={`filter-btn ${filter === 'watched' ? 'active' : ''}`}
          onClick={() => setFilter('watched')}
        >
          Watched ({watchlist.filter(item => item.watched).length})
        </button>
      </div>

      {filteredWatchlist.length === 0 ? (
        <div className="empty-state">
          <h3>Your watchlist is empty</h3>
          <p>Start adding movies to keep track of what you want to watch!</p>
          <button onClick={() => navigate('/')} className="btn btn-primary" style={{ marginTop: '1rem' }}>
            Browse Movies
          </button>
        </div>
      ) : (
        <div className="movie-grid">
          {filteredWatchlist.map(item => (
            <div key={item.id} className="movie-card">
              <div onClick={() => navigate(`/movie/${item.movie_id}`)} style={{ cursor: 'pointer' }}>
                <div className="movie-poster">
                  {item.poster_url ? (
                    <img src={item.poster_url} alt={item.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    '🎬'
                  )}
                </div>
                <div className="movie-info">
                  <h3 className="movie-title">{item.title}</h3>
                  <div className="movie-meta">
                    <span>{item.release_date ? new Date(item.release_date).getFullYear() : 'N/A'}</span>
                    <span>{item.director || 'Unknown'}</span>
                  </div>
                  <p className="movie-genre">{item.sub_genre || 'Horror'}</p>
                </div>
              </div>
              <div style={{ padding: '1rem', display: 'flex', gap: '0.5rem', flexDirection: 'column' }}>
                <button
                  onClick={() => handleMarkAsWatched(item.movie_id, !item.watched)}
                  className={item.watched ? 'btn btn-secondary' : 'btn btn-primary'}
                  style={{ width: '100%' }}
                >
                  {item.watched ? 'Mark as Unwatched' : 'Mark as Watched'}
                </button>
                <button
                  onClick={() => handleRemove(item.movie_id)}
                  className="btn btn-secondary"
                  style={{ width: '100%' }}
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Watchlist;
