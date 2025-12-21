const db = require('./database');

const initDatabase = () => {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      // Users table
      db.run(`
        CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          username TEXT UNIQUE NOT NULL,
          email TEXT UNIQUE NOT NULL,
          password TEXT NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // Movies table
      db.run(`
        CREATE TABLE IF NOT EXISTS movies (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          title TEXT NOT NULL,
          release_date TEXT,
          sub_genre TEXT,
          director TEXT,
          plot TEXT,
          poster_url TEXT,
          runtime INTEGER,
          country TEXT,
          language TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // Actors table
      db.run(`
        CREATE TABLE IF NOT EXISTS actors (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT UNIQUE NOT NULL
        )
      `);

      // Producers/Production Companies table
      db.run(`
        CREATE TABLE IF NOT EXISTS producers (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT UNIQUE NOT NULL,
          type TEXT DEFAULT 'company'
        )
      `);

      // Movie-Actor relationship (many-to-many)
      db.run(`
        CREATE TABLE IF NOT EXISTS movie_actors (
          movie_id INTEGER,
          actor_id INTEGER,
          character_name TEXT,
          FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE,
          FOREIGN KEY (actor_id) REFERENCES actors(id) ON DELETE CASCADE,
          PRIMARY KEY (movie_id, actor_id)
        )
      `);

      // Movie-Producer relationship (many-to-many)
      db.run(`
        CREATE TABLE IF NOT EXISTS movie_producers (
          movie_id INTEGER,
          producer_id INTEGER,
          FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE,
          FOREIGN KEY (producer_id) REFERENCES producers(id) ON DELETE CASCADE,
          PRIMARY KEY (movie_id, producer_id)
        )
      `);

      // Watchlist table
      db.run(`
        CREATE TABLE IF NOT EXISTS watchlist (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          movie_id INTEGER NOT NULL,
          watched BOOLEAN DEFAULT 0,
          added_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
          FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE,
          UNIQUE(user_id, movie_id)
        )
      `);

      // Reviews table
      db.run(`
        CREATE TABLE IF NOT EXISTS reviews (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          movie_id INTEGER NOT NULL,
          rating INTEGER CHECK(rating >= 1 AND rating <= 10),
          review_text TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
          FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE,
          UNIQUE(user_id, movie_id)
        )
      `, (err) => {
        if (err) {
          reject(err);
        } else {
          console.log('Database schema initialized successfully');
          resolve();
        }
      });

      // Create indexes for better search performance
      db.run('CREATE INDEX IF NOT EXISTS idx_movies_title ON movies(title)');
      db.run('CREATE INDEX IF NOT EXISTS idx_movies_release_date ON movies(release_date)');
      db.run('CREATE INDEX IF NOT EXISTS idx_movies_sub_genre ON movies(sub_genre)');
      db.run('CREATE INDEX IF NOT EXISTS idx_movies_director ON movies(director)');
      db.run('CREATE INDEX IF NOT EXISTS idx_actors_name ON actors(name)');
      db.run('CREATE INDEX IF NOT EXISTS idx_reviews_movie_id ON reviews(movie_id)');
      db.run('CREATE INDEX IF NOT EXISTS idx_watchlist_user_id ON watchlist(user_id)');
    });
  });
};

module.exports = { initDatabase };
