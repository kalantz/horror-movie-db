const mysql = require('mysql2/promise');
require('dotenv').config();

const initDatabase = async () => {
  // Create a temporary connection without a database to create the database
  const tempConn = await mysql.createConnection({
    host: process.env.MYSQL_HOST || 'localhost',
    user: process.env.MYSQL_USER || 'root',
    password: process.env.MYSQL_PASSWORD,
    multipleStatements: false,
  });

  const createDbSql = `CREATE DATABASE IF NOT EXISTS horror_moviesDB CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`;
  await tempConn.query(createDbSql);
  await tempConn.query('USE horror_moviesDB');

  // Create tables individually to avoid syntax errors
  const tables = [
    `CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      username VARCHAR(100) UNIQUE NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,

    `CREATE TABLE IF NOT EXISTS movies (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      release_date DATE,
      sub_genre VARCHAR(255),
      director VARCHAR(255),
      plot TEXT,
      poster_url VARCHAR(1024),
      runtime INT,
      country VARCHAR(255),
      language VARCHAR(64),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,

    `CREATE TABLE IF NOT EXISTS actors (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) UNIQUE NOT NULL
    )`,

    `CREATE TABLE IF NOT EXISTS producers (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) UNIQUE NOT NULL,
      type VARCHAR(50) DEFAULT 'company'
    )`,

    `CREATE TABLE IF NOT EXISTS movie_actors (
      movie_id INT NOT NULL,
      actor_id INT NOT NULL,
      character_name VARCHAR(255),
      PRIMARY KEY (movie_id, actor_id),
      CONSTRAINT fk_ma_movie FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE,
      CONSTRAINT fk_ma_actor FOREIGN KEY (actor_id) REFERENCES actors(id) ON DELETE CASCADE
    )`,

    `CREATE TABLE IF NOT EXISTS movie_producers (
      movie_id INT NOT NULL,
      producer_id INT NOT NULL,
      PRIMARY KEY (movie_id, producer_id),
      CONSTRAINT fk_mp_movie FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE,
      CONSTRAINT fk_mp_producer FOREIGN KEY (producer_id) REFERENCES producers(id) ON DELETE CASCADE
    )`,

    `CREATE TABLE IF NOT EXISTS watchlist (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      movie_id INT NOT NULL,
      watched TINYINT(1) DEFAULT 0,
      added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT fk_w_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      CONSTRAINT fk_w_movie FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE,
      UNIQUE KEY uniq_watchlist_user_movie (user_id, movie_id)
    )`,

    `CREATE TABLE IF NOT EXISTS reviews (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      movie_id INT NOT NULL,
      rating TINYINT NOT NULL,
      overall_comment TEXT,
      overall_rating DECIMAL(3,1),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      CONSTRAINT fk_r_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      CONSTRAINT fk_r_movie FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE,
      UNIQUE KEY uniq_review_user_movie (user_id, movie_id)
    )`
  ];

  // Create all tables
  for (const table of tables) {
    await tempConn.query(table);
  }

  // Create indexes
  const indexes = [
    'CREATE INDEX idx_movies_title ON movies(title)',
    'CREATE INDEX idx_movies_release_date ON movies(release_date)',
    'CREATE INDEX idx_movies_sub_genre ON movies(sub_genre)',
    'CREATE INDEX idx_movies_director ON movies(director)',
    'CREATE INDEX idx_actors_name ON actors(name)',
    'CREATE INDEX idx_reviews_movie_id ON reviews(movie_id)',
    'CREATE INDEX idx_watchlist_user_id ON watchlist(user_id)'
  ];

  for (const idx of indexes) {
    try {
      await tempConn.query(idx);
    } catch (err) {
      // Index might already exist, skip
      if (!err.message.includes('Duplicate key name')) {
        throw err;
      }
    }
  }

  console.log('MySQL schema initialized successfully');

  // Add tmdb_id column to movies for deduplication/resume support
  const tempConn2 = await mysql.createConnection({
    host: process.env.MYSQL_HOST || 'localhost',
    user: process.env.MYSQL_USER || 'root',
    password: process.env.MYSQL_PASSWORD,
    database: 'horror_moviesDB',
  });
  try {
    await tempConn2.query('ALTER TABLE movies ADD COLUMN tmdb_id INT UNIQUE');
    await tempConn2.query('CREATE INDEX idx_movies_tmdb_id ON movies(tmdb_id)');
    console.log('Added tmdb_id column to movies');
  } catch (err) {
    // Column may already exist; ignore specific errors
    if (!(`${err.message}`.includes('Duplicate column name') || `${err.message}`.includes('exists'))) {
      console.warn('tmdb_id column not added:', err.message);
    }
  }

  // Ensure detailed review support tables/columns exist
  try {
    await tempConn2.query(`CREATE TABLE IF NOT EXISTS review_details (
      id INT AUTO_INCREMENT PRIMARY KEY,
      review_id INT NOT NULL,
      category VARCHAR(50) NOT NULL,
      rating TINYINT NOT NULL,
      comment TEXT,
      CONSTRAINT fk_rd_review FOREIGN KEY (review_id) REFERENCES reviews(id) ON DELETE CASCADE,
      INDEX idx_rd_review_id (review_id),
      INDEX idx_rd_category (category)
    )`);
    console.log('Ensured review_details table exists');
  } catch (err) {
    console.warn('review_details table creation issue:', err.message);
  }

  try {
    // Add columns if missing
    const [cols] = await tempConn2.query("SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = 'horror_moviesDB' AND TABLE_NAME = 'reviews'");
    const names = new Set(cols.map(c => c.COLUMN_NAME));
    if (!names.has('overall_comment')) {
      await tempConn2.query('ALTER TABLE reviews ADD COLUMN overall_comment TEXT');
      console.log('Added reviews.overall_comment column');
    }
    if (!names.has('overall_rating')) {
      await tempConn2.query('ALTER TABLE reviews ADD COLUMN overall_rating DECIMAL(3,1)');
      console.log('Added reviews.overall_rating column');
    }
  } catch (err) {
    console.warn('reviews columns migration issue:', err.message);
  }
  await tempConn2.end();

  await tempConn.end();
};

module.exports = { initDatabase };
