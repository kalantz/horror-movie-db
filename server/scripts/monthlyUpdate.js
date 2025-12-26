const axios = require('axios');
const fs = require('fs');
const path = require('path');
const { getPool } = require('../models/database');
require('dotenv').config();

// Import horror subgenre classification logic
const HORROR_SUBGENRES = {
  'Slasher': {
    keywords: ['slasher', 'masked killer', 'knife', 'blade', 'killer on the loose'],
    titlePatterns: [/slasher/i, /killer/i, /victim/i]
  },
  'Found Footage': {
    keywords: ['found footage', 'hand-held', 'shaky cam', 'recorded footage', 'surveillance'],
    titlePatterns: [/footage/i, /video/i, /tape/i, /recorded/i]
  },
  'Zombie': {
    keywords: ['zombie', 'undead', 'reanimated', 'walking dead', 'corpse'],
    titlePatterns: [/zombie/i, /undead/i, /dead rising/i]
  },
  'Vampire': {
    keywords: ['vampire', 'bloodsucker', 'nosferatu', 'dracula', 'fangs'],
    titlePatterns: [/vampire/i, /dracula/i, /nosferatu/i]
  },
  'Werewolf': {
    keywords: ['werewolf', 'lycanthrope', 'wolf man', 'transformation'],
    titlePatterns: [/werewolf/i, /wolf/i, /lycanthrope/i]
  },
  'Ghost': {
    keywords: ['ghost', 'spirit', 'haunting', 'phantom', 'specter', 'apparition'],
    titlePatterns: [/ghost/i, /spirit/i, /haunted/i, /phantasm/i]
  },
  'Possession': {
    keywords: ['possession', 'demon', 'possessed', 'exorcism', 'demonic'],
    titlePatterns: [/possession/i, /demon/i, /exorcism/i, /possessed/i]
  },
  'Psychological Horror': {
    keywords: ['psychological', 'mind', 'sanity', 'mental', 'paranoia', 'psychotic'],
    titlePatterns: [/psycho/i, /mind/i, /sanity/i]
  },
  'Body Horror': {
    keywords: ['body horror', 'mutation', 'deformed', 'flesh', 'grotesque'],
    titlePatterns: [/mutant/i, /mutation/i, /body/i]
  },
  'Survival Horror': {
    keywords: ['survival', 'trap', 'isolated', 'escape', 'trapped'],
    titlePatterns: [/survival/i, /escape/i, /trapped/i]
  },
  'Monster': {
    keywords: ['monster', 'creature', 'beast', 'entity', 'abomination'],
    titlePatterns: [/monster/i, /creature/i, /beast/i]
  },
  'Gothic Horror': {
    keywords: ['gothic', 'castle', 'victorian', 'dark romance', 'period'],
    titlePatterns: [/gothic/i, /castle/i, /victorian/i]
  },
  'Cosmic Horror': {
    keywords: ['cosmic', 'eldritch', 'lovecraftian', 'alien', 'unknown'],
    titlePatterns: [/cosmic/i, /eldritch/i, /ancient/i]
  },
  'Folk Horror': {
    keywords: ['folk horror', 'ritual', 'witchcraft', 'cult', 'folklore', 'ancient evil'],
    titlePatterns: [/folk/i, /ritual/i, /witch/i, /cult/i]
  },
  'Splatter': {
    keywords: ['splatter', 'gore', 'bloodbath', 'gory', 'brutal violence'],
    titlePatterns: [/splatter/i, /gore/i, /blood/i]
  },
  'Giallo': {
    keywords: ['giallo', 'italian horror', 'mystery', 'thriller'],
    titlePatterns: [/giallo/i, /mystery/i]
  },
  'J-Horror': {
    keywords: ['j-horror', 'japanese horror', 'sadako', 'ring', 'ringu'],
    titlePatterns: [/ring/i, /ringu/i, /japanese/i]
  },
  'K-Horror': {
    keywords: ['k-horror', 'korean horror', 'seoul', 'korean'],
    titlePatterns: [/korean/i]
  },
  'Anthology': {
    keywords: ['anthology', 'collection', 'stories'],
    titlePatterns: [/anthology/i, /tales/i, /stories/i]
  },
  'Eco-Horror': {
    keywords: ['eco-horror', 'nature', 'animal', 'environmental', 'creature'],
    titlePatterns: [/eco/i, /nature/i, /animal/i]
  },
  'Religious Horror': {
    keywords: ['religious', 'demonic', 'satan', 'devil', 'hell', 'god'],
    titlePatterns: [/religious/i, /demon/i, /satan/i, /hell/i]
  },
  'Home Invasion': {
    keywords: ['home invasion', 'intruder', 'break-in', 'intrusion'],
    titlePatterns: [/invasion/i, /intruder/i, /home/i]
  },
  'Torture Porn': {
    keywords: ['torture', 'torture porn', 'sadistic', 'suffering'],
    titlePatterns: [/torture/i, /pain/i]
  },
  'Killer Animal': {
    keywords: ['killer animal', 'animal horror', 'animal attack', 'predator'],
    titlePatterns: [/shark/i, /snake/i, /spider/i, /animal/i, /predator/i]
  },
  'Haunted House': {
    keywords: ['haunted house', 'house', 'manor', 'mansion', 'dwelling'],
    titlePatterns: [/house/i, /mansion/i, /manor/i]
  },
  'Witchcraft': {
    keywords: ['witchcraft', 'witch', 'magical', 'spells', 'hexes'],
    titlePatterns: [/witch/i, /witchcraft/i, /spell/i]
  },
  'Cannibal': {
    keywords: ['cannibal', 'cannibalism', 'eating', 'consumed'],
    titlePatterns: [/cannibal/i, /eating/i]
  },
  'Medical Horror': {
    keywords: ['medical', 'doctor', 'surgery', 'disease', 'virus', 'infection'],
    titlePatterns: [/medical/i, /surgery/i, /virus/i, /disease/i]
  },
  'Prison Horror': {
    keywords: ['prison', 'jail', 'incarceration', 'locked up'],
    titlePatterns: [/prison/i, /jail/i]
  },
  'Apocalyptic': {
    keywords: ['apocalyptic', 'apocalypse', 'end of world', 'post-apocalyptic'],
    titlePatterns: [/apocalypse/i, /apocalyptic/i, /post/i]
  },
  'Holiday Horror': {
    keywords: ['holiday', 'christmas', 'halloween', 'festive'],
    titlePatterns: [/halloween/i, /christmas/i, /holiday/i]
  },
  'Clown Horror': {
    keywords: ['clown', 'it', 'jester', 'carnival'],
    titlePatterns: [/clown/i, /carnival/i]
  },
  'Doll Horror': {
    keywords: ['doll', 'puppet', 'doll', 'marionette', 'living doll'],
    titlePatterns: [/doll/i, /puppet/i]
  },
  'Space Horror': {
    keywords: ['space', 'alien', 'spacecraft', 'isolation', 'void'],
    titlePatterns: [/space/i, /alien/i, /spacecraft/i]
  },
  'Underwater Horror': {
    keywords: ['underwater', 'deep sea', 'ocean', 'water', 'drowning'],
    titlePatterns: [/underwater/i, /sea/i, /ocean/i, /deep/i]
  },
  'Techno-Horror': {
    keywords: ['technology', 'cyber', 'digital', 'ai', 'robot', 'virtual'],
    titlePatterns: [/cyber/i, /tech/i, /digital/i, /ai/i]
  },
  'Occult': {
    keywords: ['occult', 'mystical', 'supernatural', 'esoteric', 'ritual'],
    titlePatterns: [/occult/i, /ritual/i, /mystical/i]
  },
  'Nazi Horror': {
    keywords: ['nazi', 'wwii', 'world war', 'fascist', 'kriegers'],
    titlePatterns: [/nazi/i, /wwii/i]
  },
  'Rape Revenge': {
    keywords: ['rape revenge', 'revenge', 'vengeance'],
    titlePatterns: [/revenge/i, /vengeance/i]
  },
  'Dark Fantasy': {
    keywords: ['dark fantasy', 'fantasy', 'magical', 'sorcery'],
    titlePatterns: [/dark/i, /fantasy/i]
  },
  'Mockumentary': {
    keywords: ['mockumentary', 'mock', 'documentary', 'found footage'],
    titlePatterns: [/mock/i, /documentary/i]
  },
  'Creature Feature': {
    keywords: ['creature', 'monster', 'beast', 'thing'],
    titlePatterns: [/creature/i, /thing/i]
  },
  'Backwoods Horror': {
    keywords: ['backwoods', 'redneck', 'rural', 'hillbilly', 'woods'],
    titlePatterns: [/backwoods/i, /woods/i, /rural/i]
  },
  'Evil Child': {
    keywords: ['evil child', 'creepy child', 'demonic child', 'possessed child'],
    titlePatterns: [/child/i, /children/i, /kid/i]
  },
  'Lovecraftian': {
    keywords: ['lovecraftian', 'cosmic', 'eldritch', 'lovecraft'],
    titlePatterns: [/lovecraft/i, /eldritch/i]
  },
  'Exploitation': {
    keywords: ['exploitation', 'grindhouse', 'sleaze'],
    titlePatterns: [/exploitation/i, /grindhouse/i]
  },
  'Voodoo': {
    keywords: ['voodoo', 'hoodoo', 'zombie', 'curse'],
    titlePatterns: [/voodoo/i, /hoodoo/i]
  },
  'Small Town Horror': {
    keywords: ['small town', 'town', 'village', 'isolated community'],
    titlePatterns: [/town/i, /village/i]
  },
  'Alien Invasion': {
    keywords: ['alien', 'aliens', 'invasion', 'extraterrestrial'],
    titlePatterns: [/alien/i, /invasion/i]
  },
  'Cryptid': {
    keywords: ['cryptid', 'bigfoot', 'sasquatch', 'unknown creature'],
    titlePatterns: [/cryptid/i, /bigfoot/i]
  },
  'Sea Monster': {
    keywords: ['sea monster', 'kraken', 'leviathan', 'lake creature'],
    titlePatterns: [/monster/i, /kraken/i, /leviathan/i]
  },
  'Ancient Evil': {
    keywords: ['ancient evil', 'awakened', 'ancient curse', 'mummy'],
    titlePatterns: [/ancient/i, /curse/i, /mummy/i]
  },
  'Plague Horror': {
    keywords: ['plague', 'disease', 'pandemic', 'infection', 'virus'],
    titlePatterns: [/plague/i, /virus/i, /pandemic/i]
  },
  'Mad Scientist': {
    keywords: ['scientist', 'experiment', 'laboratory', 'creation'],
    titlePatterns: [/scientist/i, /experiment/i]
  },
  'Period Horror': {
    keywords: ['period', 'historical', 'victorian', 'medieval'],
    titlePatterns: [/period/i, /historical/i]
  },
  'French Extremity': {
    keywords: ['french extremity', 'extreme', 'transgressive'],
    titlePatterns: [/extreme/i, /transgressive/i]
  },
  'Slow Burn': {
    keywords: ['slow', 'atmospheric', 'dread', 'tension'],
    titlePatterns: [/slow/i, /atmospheric/i]
  },
  'Elevated Horror': {
    keywords: ['elevated', 'art', 'artistic', 'metaphor'],
    titlePatterns: [/elevated/i, /art/i]
  },
  'Meta Horror': {
    keywords: ['meta', 'self-aware', 'self-referential'],
    titlePatterns: [/meta/i, /self/i]
  },
  'Erotic Horror': {
    keywords: ['erotic', 'sexual', 'sensual', 'seduction'],
    titlePatterns: [/erotic/i, /seduction/i]
  },
  'Dream Horror': {
    keywords: ['dream', 'nightmare', 'surreal', 'surrealism'],
    titlePatterns: [/dream/i, /nightmare/i, /surreal/i]
  },
  'Stalker': {
    keywords: ['stalker', 'obsession', 'obsessive', 'following'],
    titlePatterns: [/stalk/i, /obsess/i]
  },
  'Southern Gothic': {
    keywords: ['southern gothic', 'southern', 'gothic', 'decay'],
    titlePatterns: [/southern/i, /gothic/i]
  },
  'Western Horror': {
    keywords: ['western', 'cowboy', 'frontier'],
    titlePatterns: [/western/i, /cowboy/i]
  },
  'War Horror': {
    keywords: ['war', 'battle', 'military', 'conflict'],
    titlePatterns: [/war/i, /battle/i, /military/i]
  },
  'Asian Horror': {
    keywords: ['asian', 'thai', 'chinese', 'asian horror'],
    titlePatterns: [/asian/i, /thai/i, /chinese/i]
  },
  'British Horror': {
    keywords: ['british', 'uk', 'england', 'bbc'],
    titlePatterns: [/british/i, /english/i]
  },
  'Queer Horror': {
    keywords: ['queer', 'lgbtq', 'gay', 'lesbian', 'transgender'],
    titlePatterns: [/queer/i, /lgbtq/i]
  },
  'Social Horror': {
    keywords: ['social', 'commentary', 'society', 'critique'],
    titlePatterns: [/social/i, /commentary/i]
  },
  'Satire Horror': {
    keywords: ['satire', 'comedy', 'satirical', 'parody'],
    titlePatterns: [/satire/i, /parody/i]
  },
  'School Horror': {
    keywords: ['school', 'student', 'classroom', 'campus'],
    titlePatterns: [/school/i, /student/i, /campus/i]
  },
  'Hotel Horror': {
    keywords: ['hotel', 'motel', 'resort', 'accommodation'],
    titlePatterns: [/hotel/i, /motel/i, /resort/i]
  }
};

function classifyMovie(movie) {
  const title = (movie.title || '').toLowerCase();
  const plot = (movie.plot || '').toLowerCase();
  const genres = (movie.sub_genre || '').toLowerCase();
  const combined = `${title} ${plot} ${genres}`;
  
  const scores = {};
  
  for (const [subgenre, patterns] of Object.entries(HORROR_SUBGENRES)) {
    let score = 0;
    
    // Check title patterns (higher weight)
    if (patterns.titlePatterns) {
      for (const pattern of patterns.titlePatterns) {
        if (pattern.test(title)) {
          score += 3;
          break;
        }
      }
    }
    
    // Check keywords (lower weight)
    if (patterns.keywords) {
      for (const keyword of patterns.keywords) {
        if (combined.includes(keyword.toLowerCase())) {
          score += 1;
          break;
        }
      }
    }
    
    if (score > 0) {
      scores[subgenre] = score;
    }
  }
  
  // Return top 3 subgenres sorted by score
  return Object.entries(scores)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([subgenre]) => subgenre);
}

function buildUpdatedGenreString(existingGenres, newSubgenres) {
  if (!existingGenres) {
    return newSubgenres.join(', ');
  }
  
  const existingList = existingGenres.split(',').map(g => g.trim());
  const combined = [...newSubgenres, ...existingList];
  
  // Remove duplicates while preserving order
  const unique = [...new Set(combined)];
  return unique.join(', ');
}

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
    
    // Classify movie with specific horror subgenres
    const horrorSubgenres = classifyMovie(nm);
    const updatedGenres = horrorSubgenres.length > 0 
      ? buildUpdatedGenreString(nm.sub_genre, horrorSubgenres)
      : nm.sub_genre;
    
    const sql = `INSERT IGNORE INTO movies (title, release_date, sub_genre, director, plot, poster_url, runtime, country, language, tmdb_id)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const [res] = await pool.execute(sql, [
      nm.title, nm.release_date, updatedGenres, nm.director, nm.plot,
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
