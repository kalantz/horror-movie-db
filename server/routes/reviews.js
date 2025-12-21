const express = require('express');
const router = express.Router();
const db = require('../models/database');
const { authenticateToken } = require('../middleware/auth');
const { writeLimiter } = require('../middleware/rateLimiter');

// Get reviews for a movie
router.get('/movie/:movieId', (req, res) => {
  const movieId = req.params.movieId;

  db.all(`
    SELECT r.*, u.username 
    FROM reviews r
    JOIN users u ON r.user_id = u.id
    WHERE r.movie_id = ?
    ORDER BY r.created_at DESC
  `, [movieId], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ reviews: rows });
  });
});

// Get reviews by a user
router.get('/user/:userId', (req, res) => {
  const userId = req.params.userId;

  db.all(`
    SELECT r.*, m.title, m.poster_url 
    FROM reviews r
    JOIN movies m ON r.movie_id = m.id
    WHERE r.user_id = ?
    ORDER BY r.created_at DESC
  `, [userId], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ reviews: rows });
  });
});

// Create or update a review
router.post('/', authenticateToken, writeLimiter, (req, res) => {
  const { movie_id, rating, review_text } = req.body;
  const user_id = req.user.id;

  if (!movie_id || !rating) {
    return res.status(400).json({ error: 'Movie ID and rating are required' });
  }

  if (rating < 1 || rating > 10) {
    return res.status(400).json({ error: 'Rating must be between 1 and 10' });
  }

  // Check if review already exists
  db.get('SELECT id FROM reviews WHERE user_id = ? AND movie_id = ?', 
    [user_id, movie_id], 
    (err, existingReview) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      if (existingReview) {
        // Update existing review
        db.run(`
          UPDATE reviews 
          SET rating = ?, review_text = ?, updated_at = CURRENT_TIMESTAMP
          WHERE id = ?
        `, [rating, review_text, existingReview.id], function(err) {
          if (err) {
            return res.status(500).json({ error: err.message });
          }
          res.json({ message: 'Review updated successfully', id: existingReview.id });
        });
      } else {
        // Create new review
        db.run(`
          INSERT INTO reviews (user_id, movie_id, rating, review_text)
          VALUES (?, ?, ?, ?)
        `, [user_id, movie_id, rating, review_text], function(err) {
          if (err) {
            return res.status(500).json({ error: err.message });
          }
          res.status(201).json({ message: 'Review created successfully', id: this.lastID });
        });
      }
    }
  );
});

// Delete a review
router.delete('/:id', authenticateToken, (req, res) => {
  const reviewId = req.params.id;
  const userId = req.user.id;

  db.run('DELETE FROM reviews WHERE id = ? AND user_id = ?', 
    [reviewId, userId], 
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Review not found or unauthorized' });
      }
      res.json({ message: 'Review deleted successfully' });
    }
  );
});

module.exports = router;
