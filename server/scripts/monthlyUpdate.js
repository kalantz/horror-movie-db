const axios = require('axios');
const fs = require('fs');
const path = require('path');
const { getPool } = require('../models/database');
require('dotenv').config();

const TMDB_API_KEY = process.env.TMDB_API_KEY;
if (!TMDB_API_KEY) {
  console.error('Missing TMDB_API_KEY in environment.');
  process.exit(1);
}

const TMDB = axios.create({
  baseURL: 'https://api.themoviedb.org/3',
  params: { api_key: TMDB_API_KEY },
});

const LOG_FILE = path.join(__dirname, '.monthly_update_log.json');

function delay(ms) { return new Promise(res => setTimeout(res, ms)); }

function sanitizeField(value, maxLen) {
  if (value === undefined || value === null) return null;
  const s = String(value).trim();
  if (!s) return null;
  if (maxLen && s.length > maxLen) return s.slice(0, maxLen);
  return s;
}

function normalizeMovie(m) {
  return {
    title: sanitizeField(m.title, 255),
    release_date: /^\d{4}-\d{2}-\d{2}$/.test(m.release_date || '') ? m.release_date : null,
    sub_genre: sanitizeField(m.sub_genre, 255),
    director: sanitizeField(m.director, 255),
    plot: m.plot || null,
    poster_url: sanitizeField(m.poster_url, 1024),
    runtime: Number.isFinite(Number(m.runtime)) ? Number(m.runtime) : null,
    country: sanitizeField(m.country, 255),
    language: sanitizeField(m.language, 64),
    tmdb_id: Number(m.tmdb_id) || null,
    actors: Array.isArray(m.actors) ? m.actors : [],
    producers: Array.isArray(m.producers) ? m.producers : [],
  };
}

async function upsertActor(pool, name) {
  try {
    await pool.execute('INSERT IGNORE INTO actors (name) VALUES (?)', [name]);
    const [rows] = await pool.execute('SELECT id FROM actors WHERE name = ?', [name]);
    return rows[0]?.id;
  } catch {
    return null;
  }
}

async function upsertProducer(pool, name, type = 'company') {
  try {
    await pool.execute('INSERT IGNORE INTO producers (name, type) VALUES (?, ?)', [name, type]);
    const [rows] = await pool.execute('SELECT id FROM producers WHERE name = ?', [name]);
    return rows[0]?.id;
  } catch {
    return null;
  }
}

async function insertMovie(pool, m) {
  try {
    const nm = normalizeMovie(m);
    const sql = `INSERT IGNORE INTO movies (title, release_date, sub_genre, director, plot, poster_url, runtime, country, language, tmdb_id)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const [res] = await pool.execute(sql, [
      nm.title, nm.release_date, nm.sub_genre, nm.director, nm.plot,
      nm.poster_url, nm.runtime, nm.country, nm.language, nm.tmdb_id,
    ]);
    return res.insertId;
  } catch {
    return null;
  }
}

async function enrichMovie(tmdbId) {
  try {
    const [details, credits] = await Promise.all([
      TMDB.get(`/movie/${tmdbId}`, { params: { language: 'en-US' } }).catch(() => ({ data: {} })),
      TMDB.get(`/movie/${tmdbId}/credits`, { params: { language: 'en-US' } }).catch(() => ({ data: {} })),
    ]);

    const d = details.data || {};
    const c = credits.data || {};

    const genresArr = d.genres || [];
    const isHorror = genresArr.some(g => String(g.id) === '27' || (g.name || '').toLowerCase() === 'horror');
    if (!isHorror) return null;

    const poster_url = d.poster_path ? `https://image.tmdb.org/t/p/w500${d.poster_path}` : null;
    const director = (c.crew || []).find(p => (p.job || '').toLowerCase() === 'director')?.name || null;
    const producers = (c.crew || [])
      .filter(p => ['producer', 'production manager'].includes((p.job || '').toLowerCase()))
      .slice(0, 3)
      .map(p => ({ name: p.name, type: 'person' }));
    const companies = (d.production_companies || []).slice(0, 2).map(pc => ({ name: pc.name, type: 'company' }));
    const actors = (c.cast || []).slice(0, 5).map(a => ({ name: a.name, character_name: a.character || null }));

    return {
      title: d.title,
      release_date: d.release_date,
      sub_genre: (d.genres || []).map(g => g.name).join(', '),
      director,
      plot: d.overview,
      poster_url,
      runtime: d.runtime,
      country: (d.production_countries || []).map(pc => pc.iso_3166_1).join(', '),
      language: (d.spoken_languages || []).map(sl => sl.iso_639_1).join(', '),
      tmdb_id: tmdbId,
      actors,
      producers: [...producers, ...companies],
    };
  } catch {
    return null;
  }
}

async function fetchRecentHorrorMovies(startDate, endDate) {
  const movies = [];
  let page = 1;
  const maxPages = 20; // Limit to first 20 pages (~400 movies)
  
  console.log(`Fetching horror movies released between ${startDate} and ${endDate}...`);
  
  while (page <= maxPages) {
    try {
      const { data } = await TMDB.get('/discover/movie', {
        params: {
          with_genres: 27,
          sort_by: 'release_date.desc',
          'primary_release_date.gte': startDate,
          'primary_release_date.lte': endDate,
          include_adult: false,
          language: 'en-US',
          page,
        },
      });

      if (!data.results || data.results.length === 0) break;
      
      movies.push(...data.results);
      console.log(`✓ Page ${page} - fetched ${data.results.length} movies (total: ${movies.length})`);
      
      if (page >= (data.total_pages || 0)) break;
      page++;
      await delay(250);
    } catch (err) {
      console.error(`✗ Error on page ${page}:`, err.message);
      break;
    }
  }

  return movies;
}

(async () => {
  const startTime = new Date();
  console.log(`\n🎬 Monthly Horror Movie Update - ${startTime.toISOString()}\n`);

  try {
    const pool = await getPool();
    await pool.query('USE horror_moviesDB');

    // Fetch movies from last 60 days to catch delayed releases
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 60);

    const startDateStr = startDate.toISOString().split('T')[0];
    const endDateStr = endDate.toISOString().split('T')[0];

    const movies = await fetchRecentHorrorMovies(startDateStr, endDateStr);
    console.log(`\n📥 Found ${movies.length} recent horror movies\n`);

    let imported = 0;
    let skipped = 0;
    const skipReasons = [];

    for (let i = 0; i < movies.length; i++) {
      const item = movies[i];
      process.stdout.write(`\r[${i + 1}/${movies.length}] ${item.title.substring(0, 40).padEnd(40)}`);

      // Check if already exists
      try {
        const [exists] = await pool.execute('SELECT id FROM movies WHERE tmdb_id = ?', [item.id]);
        if (exists && exists.length > 0) {
          skipped++;
          continue;
        }
      } catch {}

      const m = await enrichMovie(item.id);
      if (!m) {
        skipped++;
        skipReasons.push({ tmdb_id: item.id, title: item.title, reason: 'enrich failed or not horror' });
        continue;
      }

      const movieId = await insertMovie(pool, m);
      if (!movieId) {
        skipped++;
        skipReasons.push({ tmdb_id: item.id, title: item.title, reason: 'insert failed' });
        continue;
      }

      // Insert actors
      for (const actor of m.actors) {
        const actorId = await upsertActor(pool, actor.name);
        if (actorId) {
          try {
            await pool.execute('INSERT IGNORE INTO movie_actors (movie_id, actor_id, character_name) VALUES (?, ?, ?)', 
              [movieId, actorId, actor.character_name]);
          } catch {}
        }
      }

      // Insert producers
      for (const prod of m.producers) {
        const producerId = await upsertProducer(pool, prod.name, prod.type);
        if (producerId) {
          try {
            await pool.execute('INSERT IGNORE INTO movie_producers (movie_id, producer_id) VALUES (?, ?)', 
              [movieId, producerId]);
          } catch {}
        }
      }

      imported++;
      if (i % 5 === 0) await delay(300);
    }

    const endTime = new Date();
    const duration = Math.round((endTime - startTime) / 1000);

    console.log(`\n\n✅ Monthly update complete!`);
    console.log(`   📊 Imported: ${imported} movies`);
    console.log(`   ⏭️  Skipped: ${skipped} movies`);
    console.log(`   ⏱️  Duration: ${duration}s`);

    // Log results
    const logEntry = {
      timestamp: startTime.toISOString(),
      dateRange: { start: startDateStr, end: endDateStr },
      found: movies.length,
      imported,
      skipped,
      duration,
      skipReasons: skipReasons.slice(0, 10), // Save first 10
    };

    let logs = [];
    try { logs = JSON.parse(fs.readFileSync(LOG_FILE, 'utf-8')); } catch {}
    logs.unshift(logEntry);
    logs = logs.slice(0, 12); // Keep last 12 months
    fs.writeFileSync(LOG_FILE, JSON.stringify(logs, null, 2));

    console.log(`   📝 Log saved to ${LOG_FILE}`);
    process.exit(0);
  } catch (e) {
    console.error('\n❌ Monthly update failed:', e.message);
    process.exit(1);
  }
})();
