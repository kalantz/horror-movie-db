import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { movieService, reviewService, watchlistService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';

const MovieDetails = () => {
  const { id } = useParams();
  const { isAuthenticated, user } = useAuth();
  const { showNotification } = useNotification();
  const [movie, setMovie] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [inWatchlist, setInWatchlist] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 5, review_text: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchMovieDetails();
    fetchReviews();
    if (isAuthenticated) {
      checkWatchlist();
    }
  }, [id, isAuthenticated]);

  const fetchMovieDetails = async () => {
    try {
      const response = await movieService.getMovie(id);
      setMovie(response.data);
    } catch (error) {
      console.error('Error fetching movie:', error);
      showNotification('Failed to load movie details', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchReviews = async () => {
    try {
      const response = await reviewService.getMovieReviews(id);
      setReviews(response.data.reviews || []);
    } catch (error) {
      console.error('Error fetching reviews:', error);
    }
  };

  const checkWatchlist = async () => {
    try {
      const response = await watchlistService.getWatchlist();
      const watchlist = response.data.watchlist || [];
      setInWatchlist(watchlist.some(item => item.movie_id === parseInt(id)));
    } catch (error) {
      console.error('Error checking watchlist:', error);
    }
  };

  const handleAddToWatchlist = async () => {
    try {
      await watchlistService.addToWatchlist(id);
      setInWatchlist(true);
      showNotification('Added to watchlist!', 'success');
    } catch (error) {
      console.error('Error adding to watchlist:', error);
      showNotification(error.response?.data?.error || 'Failed to add to watchlist', 'error');
    }
  };

  const handleRemoveFromWatchlist = async () => {
    try {
      await watchlistService.removeFromWatchlist(id);
      setInWatchlist(false);
      showNotification('Removed from watchlist!', 'info');
    } catch (error) {
      console.error('Error removing from watchlist:', error);
      showNotification('Failed to remove from watchlist', 'error');
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      showNotification('Please login to submit a review', 'error');
      return;
    }

    setSubmitting(true);
    try {
      await reviewService.createReview({
        movie_id: id,
        rating: reviewForm.rating,
        review_text: reviewForm.review_text
      });
      setReviewForm({ rating: 5, review_text: '' });
      fetchReviews();
      showNotification('Review submitted successfully!', 'success');
    } catch (error) {
      console.error('Error submitting review:', error);
      showNotification(error.response?.data?.error || 'Failed to submit review', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading movie details...</div>;
  }

  if (!movie) {
    return <div className="empty-state"><h3>Movie not found</h3></div>;
  }

  return (
    <div className="movie-details">
      <div className="movie-header">
        <div className="movie-poster-large">
          {movie.poster_url ? (
            <img src={movie.poster_url} alt={movie.title} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '10px' }} />
          ) : (
            '🎬'
          )}
        </div>

        <div className="movie-details-info">
          <h1>{movie.title}</h1>
          
          <div className="detail-row">
            <span className="detail-label">Release Date:</span>
            {movie.release_date ? new Date(movie.release_date).toLocaleDateString() : 'N/A'}
          </div>

          <div className="detail-row">
            <span className="detail-label">Director:</span>
            {movie.director || 'Unknown'}
          </div>

          <div className="detail-row">
            <span className="detail-label">Sub-Genre:</span>
            {movie.sub_genre || 'Horror'}
          </div>

          <div className="detail-row">
            <span className="detail-label">Runtime:</span>
            {movie.runtime ? `${movie.runtime} minutes` : 'N/A'}
          </div>

          <div className="detail-row">
            <span className="detail-label">Country:</span>
            {movie.country || 'N/A'}
          </div>

          <div className="detail-row">
            <span className="detail-label">Language:</span>
            {movie.language || 'N/A'}
          </div>

          {movie.avg_rating && (
            <div className="detail-row">
              <span className="detail-label">Average Rating:</span>
              <span style={{ color: '#ff0000', fontWeight: 'bold' }}>
                {movie.avg_rating}/10
              </span>
              {' '}({movie.review_count} reviews)
            </div>
          )}

          {movie.actors && movie.actors.length > 0 && (
            <div className="detail-row">
              <span className="detail-label">Cast:</span>
              <div style={{ marginTop: '0.5rem' }}>
                {movie.actors.map(actor => (
                  <div key={actor.id} style={{ marginBottom: '0.25rem' }}>
                    {actor.name} {actor.character_name && `as ${actor.character_name}`}
                  </div>
                ))}
              </div>
            </div>
          )}

          {movie.producers && movie.producers.length > 0 && (
            <div className="detail-row">
              <span className="detail-label">Production:</span>
              {movie.producers.map(p => p.name).join(', ')}
            </div>
          )}

          {movie.plot && (
            <div className="detail-row" style={{ marginTop: '1rem' }}>
              <span className="detail-label">Plot:</span>
              <p style={{ marginTop: '0.5rem', lineHeight: '1.6' }}>{movie.plot}</p>
            </div>
          )}

          {isAuthenticated && (
            <div style={{ marginTop: '2rem' }}>
              {inWatchlist ? (
                <button onClick={handleRemoveFromWatchlist} className="btn btn-secondary">
                  Remove from Watchlist
                </button>
              ) : (
                <button onClick={handleAddToWatchlist} className="btn btn-primary">
                  Add to Watchlist
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="reviews-section">
        <h2>Reviews</h2>

        {isAuthenticated && (
          <form onSubmit={handleSubmitReview} className="review-form">
            <div className="form-group">
              <label>Rating (1-10)</label>
              <input
                type="number"
                min="1"
                max="10"
                value={reviewForm.rating}
                onChange={(e) => setReviewForm({ ...reviewForm, rating: e.target.value })}
                className="form-input"
                required
              />
            </div>
            <div className="form-group">
              <label>Your Review</label>
              <textarea
                value={reviewForm.review_text}
                onChange={(e) => setReviewForm({ ...reviewForm, review_text: e.target.value })}
                className="form-textarea"
                placeholder="Share your thoughts about this movie..."
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        )}

        {reviews.length === 0 ? (
          <p style={{ color: '#999' }}>No reviews yet. Be the first to review!</p>
        ) : (
          <div className="review-list">
            {reviews.map(review => (
              <div key={review.id} className="review-card">
                <div className="review-header">
                  <span className="review-author">{review.username}</span>
                  <span className="review-rating">{review.rating}/10</span>
                </div>
                {review.review_text && (
                  <p className="review-text">{review.review_text}</p>
                )}
                <div style={{ fontSize: '0.85rem', color: '#666', marginTop: '0.5rem' }}>
                  {new Date(review.created_at).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MovieDetails;
