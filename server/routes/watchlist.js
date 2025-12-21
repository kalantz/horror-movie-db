const express = require('express');
const router = express.Router();
const db = require('../models/database');
const { authenticateToken } = require('../middleware/auth');
const { writeLimiter } = require('../middleware/rateLimiter');

// Get user's watchlist
router.get('/', authenticateToken, (req, res) => {
  const userId = req.user.id;
  const { watched } = req.query;

  let query = `
    SELECT w.*, m.title, m.poster_url, m.release_date, m.sub_genre, m.director
    FROM watchlist w
    JOIN movies m ON w.movie_id = m.id
    WHERE w.user_id = ?
  `;

  const params = [userId];

  if (watched !== undefined) {
    query += ` AND w.watched = ?`;
    params.push(watched === 'true' ? 1 : 0);
  }

  query += ` ORDER BY w.added_at DESC`;

  db.all(query, params, (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ watchlist: rows });
  });
});

// Add movie to watchlist
router.post('/', authenticateToken, writeLimiter, (req, res) => {
  const { movie_id } = req.body;
  const user_id = req.user.id;

  if (!movie_id) {
    return res.status(400).json({ error: 'Movie ID is required' });
  }

  db.run(
    'INSERT OR IGNORE INTO watchlist (user_id, movie_id) VALUES (?, ?)',
    [user_id, movie_id],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      if (this.changes === 0) {
        return res.status(409).json({ error: 'Movie already in watchlist' });
      }
      res.status(201).json({ message: 'Movie added to watchlist', id: this.lastID });
    }
  );
});

// Mark movie as watched/unwatched
router.put('/:movieId', authenticateToken, writeLimiter, (req, res) => {
  const movieId = req.params.movieId;
  const userId = req.user.id;
  const { watched } = req.body;

  if (watched === undefined) {
    return res.status(400).json({ error: 'Watched status is required' });
  }

  db.run(
    'UPDATE watchlist SET watched = ? WHERE user_id = ? AND movie_id = ?',
    [watched ? 1 : 0, userId, movieId],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Movie not found in watchlist' });
      }
      res.json({ message: 'Watchlist updated successfully' });
    }
  );
});

// Remove movie from watchlist
router.delete('/:movieId', authenticateToken, writeLimiter, (req, res) => {
  const movieId = req.params.movieId;
  const userId = req.user.id;

  db.run(
    'DELETE FROM watchlist WHERE user_id = ? AND movie_id = ?',
    [userId, movieId],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Movie not found in watchlist' });
      }
      res.json({ message: 'Movie removed from watchlist' });
    }
  );
});

module.exports = router;
