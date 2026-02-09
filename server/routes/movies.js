const express = require('express');
const router = express.Router();
const db = require('../models/database');
const { writeLimiter } = require('../middleware/rateLimiter');

// Get all movies with optional filters
router.get('/', (req, res) => {
  const { 
    search, 
    sub_genre, 
    director, 
    actor, 
    producer, 
    year_from, 
    year_to,
    sort_by = 'created_at',
    order = 'DESC',
    limit = 100,
    offset = 0
  } = req.query;

  let query = `
    SELECT DISTINCT m.* 
    FROM movies m
    LEFT JOIN movie_actors ma ON m.id = ma.movie_id
    LEFT JOIN actors a ON ma.actor_id = a.id
    LEFT JOIN movie_producers mp ON m.id = mp.movie_id
    LEFT JOIN producers p ON mp.producer_id = p.id
    WHERE 1=1
  `;
  
  const params = [];

  if (search) {
    query += ` AND (m.title LIKE ? OR m.plot LIKE ?)`;
    params.push(`%${search}%`, `%${search}%`);
  }

  if (sub_genre) {
    query += ` AND m.sub_genre LIKE ?`;
    params.push(`%${sub_genre}%`);
  }

  if (director) {
    query += ` AND m.director LIKE ?`;
    params.push(`%${director}%`);
  }

  if (actor) {
    query += ` AND a.name LIKE ?`;
    params.push(`%${actor}%`);
  }

  if (producer) {
    query += ` AND p.name LIKE ?`;
    params.push(`%${producer}%`);
  }

  if (year_from) {
    query += ` AND m.release_date >= ?`;
    params.push(`${year_from}-01-01`);
  }

  if (year_to) {
    query += ` AND m.release_date <= ?`;
    params.push(`${year_to}-12-31`);
  }

  // Validate sort_by to prevent SQL injection
  const validSortColumns = ['title', 'release_date', 'director', 'created_at'];
  const sortColumn = validSortColumns.includes(sort_by) ? sort_by : 'title';
  const sortOrder = order.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

  query += ` ORDER BY m.${sortColumn} ${sortOrder}`;
  query += ` LIMIT ? OFFSET ?`;
  params.push(parseInt(limit), parseInt(offset));

  db.all(query, params, (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ movies: rows, count: rows.length });
  });
});

// Get a single movie by ID with full details
router.get('/:id', (req, res) => {
  const movieId = req.params.id;

  db.get('SELECT * FROM movies WHERE id = ?', [movieId], (err, movie) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!movie) {
      return res.status(404).json({ error: 'Movie not found' });
    }

    // Get actors
    db.all(`
      SELECT a.id, a.name, ma.character_name 
      FROM actors a
      JOIN movie_actors ma ON a.id = ma.actor_id
      WHERE ma.movie_id = ?
    `, [movieId], (err, actors) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      // Get producers
      db.all(`
        SELECT p.id, p.name, p.type 
        FROM producers p
        JOIN movie_producers mp ON p.id = mp.producer_id
        WHERE mp.movie_id = ?
      `, [movieId], (err, producers) => {
        if (err) {
          return res.status(500).json({ error: err.message });
        }

        // Get average ratings (overall 1-5 and legacy 1-10)
        db.get(`
          SELECT 
            AVG(overall_rating) AS avg_overall_rating,
            AVG(rating) AS avg_legacy_rating,
            COUNT(*) AS review_count
          FROM reviews
          WHERE movie_id = ?
        `, [movieId], (err, ratingInfo) => {
          if (err) {
            return res.status(500).json({ error: err.message });
          }

          res.json({
            ...movie,
            actors,
            producers,
            avg_overall_rating: ratingInfo.avg_overall_rating ? parseFloat(ratingInfo.avg_overall_rating).toFixed(1) : null,
            avg_legacy_rating: ratingInfo.avg_legacy_rating ? parseFloat(ratingInfo.avg_legacy_rating).toFixed(1) : null,
            review_count: ratingInfo.review_count
          });
        });
      });
    });
  });
});

// Create a new movie
router.post('/', writeLimiter, async (req, res) => {
  const { 
    title, 
    release_date, 
    sub_genre, 
    director, 
    plot, 
    poster_url, 
    runtime, 
    country, 
    language,
    actors = [],
    producers = []
  } = req.body;

  if (!title) {
    return res.status(400).json({ error: 'Title is required' });
  }

  const query = `
    INSERT INTO movies (title, release_date, sub_genre, director, plot, poster_url, runtime, country, language)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  db.run(query, [title, release_date, sub_genre, director, plot, poster_url, runtime, country, language], async function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    const movieId = this.lastID;

    try {
      // Insert actors sequentially
      for (const actor of actors) {
        await new Promise((resolve, reject) => {
          db.run('INSERT OR IGNORE INTO actors (name) VALUES (?)', [actor.name], function(err) {
            if (err) {
              console.error('Error inserting actor:', err.message);
              reject(err);
              return;
            }
            
            db.get('SELECT id FROM actors WHERE name = ?', [actor.name], (err, row) => {
              if (err) {
                reject(err);
                return;
              }
              if (row) {
                db.run('INSERT INTO movie_actors (movie_id, actor_id, character_name) VALUES (?, ?, ?)', 
                  [movieId, row.id, actor.character_name], (err) => {
                    if (err) reject(err);
                    else resolve();
                  });
              } else {
                resolve();
              }
            });
          });
        });
      }

      // Insert producers sequentially
      for (const producer of producers) {
        await new Promise((resolve, reject) => {
          db.run('INSERT OR IGNORE INTO producers (name, type) VALUES (?, ?)', 
            [producer.name, producer.type || 'company'], function(err) {
            if (err) {
              console.error('Error inserting producer:', err.message);
              reject(err);
              return;
            }
            
            db.get('SELECT id FROM producers WHERE name = ?', [producer.name], (err, row) => {
              if (err) {
                reject(err);
                return;
              }
              if (row) {
                db.run('INSERT INTO movie_producers (movie_id, producer_id) VALUES (?, ?)', 
                  [movieId, row.id], (err) => {
                    if (err) reject(err);
                    else resolve();
                  });
              } else {
                resolve();
              }
            });
          });
        });
      }

      res.status(201).json({ id: movieId, message: 'Movie created successfully' });
    } catch (error) {
      console.error('Error inserting actors/producers:', error);
      res.status(201).json({ 
        id: movieId, 
        message: 'Movie created successfully, but some actors/producers may not have been added',
        warning: error.message 
      });
    }
  });
});

// Update a movie
router.put('/:id', writeLimiter, (req, res) => {
  const movieId = req.params.id;
  const { 
    title, 
    release_date, 
    sub_genre, 
    director, 
    plot, 
    poster_url, 
    runtime, 
    country, 
    language 
  } = req.body;

  const query = `
    UPDATE movies 
    SET title = COALESCE(?, title),
        release_date = COALESCE(?, release_date),
        sub_genre = COALESCE(?, sub_genre),
        director = COALESCE(?, director),
        plot = COALESCE(?, plot),
        poster_url = COALESCE(?, poster_url),
        runtime = COALESCE(?, runtime),
        country = COALESCE(?, country),
        language = COALESCE(?, language)
    WHERE id = ?
  `;

  db.run(query, [title, release_date, sub_genre, director, plot, poster_url, runtime, country, language, movieId], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Movie not found' });
    }
    res.json({ message: 'Movie updated successfully' });
  });
});

// Get unique sub-genres (placed before /:id to avoid route conflicts)
router.get('/filters/sub-genres', (req, res) => {
  db.all(`
    SELECT DISTINCT sub_genre 
    FROM movies 
    WHERE sub_genre IS NOT NULL AND sub_genre != ''
    ORDER BY sub_genre
  `, [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ sub_genres: rows.map(r => r.sub_genre) });
  });
});

// Get unique genres for filtering
router.get('/filters/genres', async (req, res) => {
  try {
    const rows = await db.query(`
      SELECT DISTINCT sub_genre 
      FROM movies 
      WHERE sub_genre IS NOT NULL AND sub_genre != ''
    `);
    
    // Extract individual genres from comma-separated lists
    const genresSet = new Set();
    rows.forEach(row => {
      const genres = row.sub_genre.split(',').map(g => g.trim());
      genres.forEach(genre => {
        if (genre && genre !== 'Horror') { // Exclude 'Horror' since all movies are horror
          genresSet.add(genre);
        }
      });
    });
    
    // Convert to sorted array
    const uniqueGenres = Array.from(genresSet).sort();
    
    res.json({ genres: uniqueGenres });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete a movie
router.delete('/:id', writeLimiter, (req, res) => {
  const movieId = req.params.id;

  db.run('DELETE FROM movies WHERE id = ?', [movieId], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Movie not found' });
    }
    res.json({ message: 'Movie deleted successfully' });
  });
});

module.exports = router;
