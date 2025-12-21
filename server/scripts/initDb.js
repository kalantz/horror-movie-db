const { initDatabase } = require('../models/schema');
const db = require('../models/database');

// Sample horror movies data
const sampleMovies = [
  {
    title: 'The Exorcist',
    release_date: '1973-12-26',
    sub_genre: 'Supernatural, Possession',
    director: 'William Friedkin',
    plot: 'When a young girl is possessed by a mysterious entity, her mother seeks the help of two priests to save her.',
    runtime: 122,
    country: 'USA',
    language: 'English',
    actors: [
      { name: 'Ellen Burstyn', character_name: 'Chris MacNeil' },
      { name: 'Max von Sydow', character_name: 'Father Merrin' },
      { name: 'Linda Blair', character_name: 'Regan MacNeil' }
    ],
    producers: [
      { name: 'Warner Bros.', type: 'company' }
    ]
  },
  {
    title: 'Halloween',
    release_date: '1978-10-25',
    sub_genre: 'Slasher',
    director: 'John Carpenter',
    plot: 'Fifteen years after murdering his sister on Halloween night, Michael Myers escapes from a mental hospital and returns to the small town to kill again.',
    runtime: 91,
    country: 'USA',
    language: 'English',
    actors: [
      { name: 'Jamie Lee Curtis', character_name: 'Laurie Strode' },
      { name: 'Donald Pleasence', character_name: 'Dr. Sam Loomis' }
    ],
    producers: [
      { name: 'Compass International Pictures', type: 'company' }
    ]
  },
  {
    title: 'The Shining',
    release_date: '1980-05-23',
    sub_genre: 'Psychological Horror',
    director: 'Stanley Kubrick',
    plot: 'A family heads to an isolated hotel for the winter where a sinister presence influences the father into violence.',
    runtime: 146,
    country: 'USA',
    language: 'English',
    actors: [
      { name: 'Jack Nicholson', character_name: 'Jack Torrance' },
      { name: 'Shelley Duvall', character_name: 'Wendy Torrance' },
      { name: 'Danny Lloyd', character_name: 'Danny Torrance' }
    ],
    producers: [
      { name: 'Warner Bros.', type: 'company' }
    ]
  },
  {
    title: 'A Nightmare on Elm Street',
    release_date: '1984-11-09',
    sub_genre: 'Slasher, Supernatural',
    director: 'Wes Craven',
    plot: 'Teenagers are terrorized in their dreams by Freddy Krueger, a disfigured killer with a bladed glove.',
    runtime: 91,
    country: 'USA',
    language: 'English',
    actors: [
      { name: 'Robert Englund', character_name: 'Freddy Krueger' },
      { name: 'Heather Langenkamp', character_name: 'Nancy Thompson' },
      { name: 'Johnny Depp', character_name: 'Glen Lantz' }
    ],
    producers: [
      { name: 'New Line Cinema', type: 'company' }
    ]
  },
  {
    title: 'The Texas Chain Saw Massacre',
    release_date: '1974-10-01',
    sub_genre: 'Slasher',
    director: 'Tobe Hooper',
    plot: 'Five friends visiting their grandfather\'s house encounter a family of cannibalistic psychopaths.',
    runtime: 83,
    country: 'USA',
    language: 'English',
    actors: [
      { name: 'Marilyn Burns', character_name: 'Sally Hardesty' },
      { name: 'Gunnar Hansen', character_name: 'Leatherface' }
    ],
    producers: [
      { name: 'Vortex', type: 'company' }
    ]
  },
  {
    title: 'Psycho',
    release_date: '1960-09-08',
    sub_genre: 'Psychological Horror, Thriller',
    director: 'Alfred Hitchcock',
    plot: 'A Phoenix secretary embezzles money and runs into a shy motel proprietor who is dominated by his mother.',
    runtime: 109,
    country: 'USA',
    language: 'English',
    actors: [
      { name: 'Anthony Perkins', character_name: 'Norman Bates' },
      { name: 'Janet Leigh', character_name: 'Marion Crane' }
    ],
    producers: [
      { name: 'Paramount Pictures', type: 'company' }
    ]
  },
  {
    title: 'The Ring',
    release_date: '2002-10-18',
    sub_genre: 'Supernatural, Mystery',
    director: 'Gore Verbinski',
    plot: 'A journalist investigates a mysterious videotape that seems to cause the death of anyone who watches it within seven days.',
    runtime: 115,
    country: 'USA',
    language: 'English',
    actors: [
      { name: 'Naomi Watts', character_name: 'Rachel Keller' },
      { name: 'Martin Henderson', character_name: 'Noah Clay' }
    ],
    producers: [
      { name: 'DreamWorks Pictures', type: 'company' }
    ]
  },
  {
    title: 'Get Out',
    release_date: '2017-02-24',
    sub_genre: 'Psychological Horror, Thriller',
    director: 'Jordan Peele',
    plot: 'A young African-American visits his white girlfriend\'s family estate and becomes ensnared in a disturbing mystery.',
    runtime: 104,
    country: 'USA',
    language: 'English',
    actors: [
      { name: 'Daniel Kaluuya', character_name: 'Chris Washington' },
      { name: 'Allison Williams', character_name: 'Rose Armitage' }
    ],
    producers: [
      { name: 'Blumhouse Productions', type: 'company' },
      { name: 'Universal Pictures', type: 'company' }
    ]
  },
  {
    title: 'Hereditary',
    release_date: '2018-06-08',
    sub_genre: 'Supernatural, Psychological Horror',
    director: 'Ari Aster',
    plot: 'After the family matriarch passes away, a grieving family is haunted by tragic and disturbing occurrences.',
    runtime: 127,
    country: 'USA',
    language: 'English',
    actors: [
      { name: 'Toni Collette', character_name: 'Annie Graham' },
      { name: 'Alex Wolff', character_name: 'Peter Graham' },
      { name: 'Milly Shapiro', character_name: 'Charlie Graham' }
    ],
    producers: [
      { name: 'A24', type: 'company' }
    ]
  },
  {
    title: 'The Conjuring',
    release_date: '2013-07-19',
    sub_genre: 'Supernatural, Haunted House',
    director: 'James Wan',
    plot: 'Paranormal investigators Ed and Lorraine Warren work to help a family terrorized by a dark presence in their farmhouse.',
    runtime: 112,
    country: 'USA',
    language: 'English',
    actors: [
      { name: 'Patrick Wilson', character_name: 'Ed Warren' },
      { name: 'Vera Farmiga', character_name: 'Lorraine Warren' },
      { name: 'Lili Taylor', character_name: 'Carolyn Perron' }
    ],
    producers: [
      { name: 'New Line Cinema', type: 'company' },
      { name: 'Warner Bros.', type: 'company' }
    ]
  }
];

async function initializeDatabase() {
  console.log('Initializing database schema...');
  
  try {
    await initDatabase();
    console.log('Database schema created successfully');

    // Insert sample movies
    console.log('Inserting sample movie data...');
    
    for (const movie of sampleMovies) {
      const movieId = await insertMovie(movie);
      console.log(`Inserted: ${movie.title} (ID: ${movieId})`);

      // Insert actors sequentially
      for (const actor of movie.actors) {
        await insertActor(movieId, actor);
      }

      // Insert producers sequentially
      for (const producer of movie.producers) {
        await insertProducer(movieId, producer);
      }
    }

    console.log('\nDatabase initialization complete!');
    console.log(`Total movies inserted: ${sampleMovies.length}`);
    
  } catch (error) {
    console.error('Error initializing database:', error);
  } finally {
    db.close((err) => {
      if (err) {
        console.error('Error closing database:', err.message);
      } else {
        console.log('Database connection closed');
      }
    });
  }
}

function insertMovie(movie) {
  return new Promise((resolve, reject) => {
    db.run(
      `INSERT INTO movies (title, release_date, sub_genre, director, plot, runtime, country, language)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [movie.title, movie.release_date, movie.sub_genre, movie.director, movie.plot, movie.runtime, movie.country, movie.language],
      function(err) {
        if (err) {
          console.error(`Error inserting movie ${movie.title}:`, err.message);
          reject(err);
        } else {
          resolve(this.lastID);
        }
      }
    );
  });
}

function insertActor(movieId, actor) {
  return new Promise((resolve, reject) => {
    db.run('INSERT OR IGNORE INTO actors (name) VALUES (?)', [actor.name], function(err) {
      if (err) {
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

function insertProducer(movieId, producer) {
  return new Promise((resolve, reject) => {
    db.run('INSERT OR IGNORE INTO producers (name, type) VALUES (?, ?)', 
      [producer.name, producer.type], function(err) {
      if (err) {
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

initializeDatabase();
