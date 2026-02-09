const express = require('express');
const router = express.Router();
const db = require('../models/database');
const { authenticateToken } = require('../middleware/auth');
const { writeLimiter } = require('../middleware/rateLimiter');

// Get reviews for a movie, including detailed category ratings
router.get('/movie/:movieId', (req, res) => {
  const movieId = req.params.movieId;

  db.all(`
    SELECT r.id, r.user_id, r.movie_id, r.rating, r.overall_rating, r.overall_comment, r.created_at, r.updated_at, u.username 
    FROM reviews r
    JOIN users u ON r.user_id = u.id
    WHERE r.movie_id = ?
    ORDER BY r.created_at DESC
  `, [movieId], (err, reviews) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (!reviews || reviews.length === 0) {
      return res.json({ reviews: [] });
    }

    const reviewIds = reviews.map(r => r.id);
    const placeholders = reviewIds.map(() => '?').join(',');
    db.all(`
      SELECT rd.review_id, rd.category, rd.rating, rd.comment
      FROM review_details rd
      WHERE rd.review_id IN (${placeholders})
      ORDER BY rd.review_id ASC
    `, reviewIds, (err2, details) => {
      if (err2) {
        return res.status(500).json({ error: err2.message });
      }
      const byReview = {};
      details.forEach(d => {
        if (!byReview[d.review_id]) byReview[d.review_id] = [];
        byReview[d.review_id].push({ category: d.category, rating: d.rating, comment: d.comment });
      });

      const result = reviews.map(r => ({
        ...r,
        details: byReview[r.id] || []
      }));

      res.json({ reviews: result });
    });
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
  const { movie_id, categories, overall_comment } = req.body;
  const user_id = req.user.id;

  const allowed = new Set([
    // Core filmmaking
    'acting','writing','plot','music','cinematography','mood',
    'direction','pacing','editing','lighting','sound_design','production_design',
    // Horror-specific
    'tension','scares','gore','originality','character_development','creature_design','ending'
  ]);

  if (!movie_id) {
    return res.status(400).json({ error: 'Movie ID is required' });
  }

  if (!Array.isArray(categories) || categories.length === 0) {
    return res.status(400).json({ error: 'At least one category rating is required' });
  }

  // Validate categories
  for (const c of categories) {
    if (!c || !allowed.has(String(c.name))) {
      return res.status(400).json({ error: `Invalid category name: ${c?.name}` });
    }
    const r = Number(c.rating);
    if (!Number.isFinite(r) || r < 1 || r > 5) {
      return res.status(400).json({ error: 'Category rating must be between 1 and 5' });
    }
  }

  // Compute overall avg on 1-5 scale and legacy 1-10
  const avg = (categories.reduce((sum, c) => sum + Number(c.rating), 0) / categories.length);
  const overall_rating = Number(avg.toFixed(1));
  const legacy_rating = Math.round(overall_rating * 2);

  // Check if review already exists
  db.get('SELECT id FROM reviews WHERE user_id = ? AND movie_id = ?', 
    [user_id, movie_id], 
    (err, existing) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      const upsertDetails = (reviewId, done) => {
        // Delete existing details then insert current set
        db.run('DELETE FROM review_details WHERE review_id = ?', [reviewId], function(delErr) {
          if (delErr) return done(delErr);
          let inserted = 0;
          let failed = false;
          categories.forEach(c => {
            if (failed) return;
            db.run(
              'INSERT INTO review_details (review_id, category, rating, comment) VALUES (?, ?, ?, ?)',
              [reviewId, c.name, Number(c.rating), c.comment || null],
              function(insErr) {
                if (insErr) { failed = true; return done(insErr); }
                inserted++;
                if (inserted === categories.length) done();
              }
            );
          });
        });
      };

      if (existing) {
        // Update existing review
        db.run(
          'UPDATE reviews SET rating = ?, overall_rating = ?, overall_comment = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
          [legacy_rating, overall_rating, overall_comment || null, existing.id],
          function(upErr) {
            if (upErr) return res.status(500).json({ error: upErr.message });
            upsertDetails(existing.id, (detErr) => {
              if (detErr) return res.status(500).json({ error: detErr.message });
              res.json({ message: 'Review updated successfully', id: existing.id, overall_rating });
            });
          }
        );
      } else {
        // Create new review
        db.run(
          'INSERT INTO reviews (user_id, movie_id, rating, overall_rating, overall_comment) VALUES (?, ?, ?, ?, ?)',
          [user_id, movie_id, legacy_rating, overall_rating, overall_comment || null],
          function(insErr) {
            if (insErr) return res.status(500).json({ error: insErr.message });
            const reviewId = this.lastID;
            upsertDetails(reviewId, (detErr) => {
              if (detErr) return res.status(500).json({ error: detErr.message });
              res.status(201).json({ message: 'Review created successfully', id: reviewId, overall_rating });
            });
          }
        );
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
