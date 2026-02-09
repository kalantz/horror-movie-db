const db = require('../models/database');

/**
 * Reclassify specific movies with manually curated subgenres
 * Usage: node server/scripts/reclassifyMovie.js "Session 9" "Psychological Horror, Supernatural"
 */

const movieTitle = process.argv[2];
const newSubGenres = process.argv[3];

if (!movieTitle || !newSubGenres) {
  console.error('Usage: node reclassifyMovie.js "Movie Title" "Subgenre1, Subgenre2, Subgenre3"');
  process.exit(1);
}

db.run(
  'UPDATE movies SET sub_genre = ? WHERE title = ?',
  [newSubGenres, movieTitle],
  function(err) {
    if (err) {
      console.error('Error updating movie:', err.message);
      process.exit(1);
    }
    
    if (this.changes === 0) {
      console.warn(`No movie found with title: "${movieTitle}"`);
    } else {
      console.log(`✓ Updated "${movieTitle}" with subgenres: ${newSubGenres}`);
      console.log(`  Rows updated: ${this.changes}`);
    }
    
    process.exit(0);
  }
);
