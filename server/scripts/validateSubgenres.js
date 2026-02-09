const axios = require('axios');
const db = require('../models/database');
require('dotenv').config();

const TMDB_API_KEY = process.env.TMDB_API_KEY;
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';

// Enhanced subgenre mapping based on TMDb genres, keywords, and plot analysis
const SUBGENRE_RULES = {
  'Psychological Horror': {
    keywords: ['psychological', 'mental illness', 'paranoia', 'mind games', 'insanity', 'psychiatrist', 'psychologist', 'manipulation'],
    plotPatterns: /psycholog|mental|paranoi|insanit|mind|delusional|hallucination/i,
    tmdbKeywords: [9715, 9748, 9799] // psychological, paranoia, mental illness
  },
  'Slasher': {
    keywords: ['killer', 'murder', 'serial killer', 'massacre', 'knife', 'masked killer', 'slasher', 'final girl'],
    plotPatterns: /serial killer|masked|slasher|kills (one|them|students|teenagers)|body count/i,
    tmdbKeywords: [10714, 186565, 4344] // slasher, serial killer, murder
  },
  'Supernatural': {
    keywords: ['ghost', 'spirit', 'haunting', 'demon', 'possession', 'paranormal', 'supernatural', 'entity', 'poltergeist', 'séance'],
    plotPatterns: /ghost|spirit|haunt|demon|possess|paranormal|supernatural|entity|otherworldly/i,
    tmdbKeywords: [9748, 9826, 10683] // supernatural, ghost, haunting
  },
  'Body Horror': {
    keywords: ['body horror', 'transformation', 'mutation', 'disease', 'infection', 'parasite', 'flesh', 'grotesque'],
    plotPatterns: /body horror|mutate|transform|infection|disease|parasite|flesh|grotesque|visceral/i,
    tmdbKeywords: [3800, 186780] // body horror, transformation
  },
  'Zombie': {
    keywords: ['zombie', 'undead', 'outbreak', 'infection', 'living dead', 'apocalypse', 'walker'],
    plotPatterns: /zombie|undead|walker|living dead|outbreak|infection spreads/i,
    tmdbKeywords: [12377, 170722] // zombie, undead
  },
  'Vampire': {
    keywords: ['vampire', 'bloodsucker', 'nosferatu', 'dracula', 'fang', 'immortal', 'blood'],
    plotPatterns: /vampire|bloodsucker|nosferatu|dracula|fangs|immortal.*blood|drinks blood/i,
    tmdbKeywords: [3133] // vampire
  },
  'Cosmic Horror': {
    keywords: ['lovecraft', 'cosmic', 'eldritch', 'ancient', 'cult', 'ritual', 'dimension', 'void', 'unknowable'],
    plotPatterns: /lovecraft|cosmic|eldritch|ancient (evil|god|one)|cult|ritual|dimension|void|incomprehensible/i,
    tmdbKeywords: [186795, 186567] // cosmic horror, lovecraftian
  },
  'Found Footage': {
    keywords: ['found footage', 'documentary', 'camera', 'recording', 'tape', 'discovered footage'],
    plotPatterns: /found footage|documentary|camera|recording|tape|discovered.*footage|filmed by/i,
    tmdbKeywords: [10683] // found footage
  },
  'Haunted House': {
    keywords: ['haunted house', 'mansion', 'estate', 'old house', 'family home'],
    plotPatterns: /haunted (house|mansion|estate)|moves into.*house|family home|old.*house/i,
    tmdbKeywords: [10683, 9826] // haunted house, ghost
  },
  'Haunted Location': {
    keywords: ['asylum', 'hospital', 'hotel', 'school', 'abandoned', 'haunted place'],
    plotPatterns: /asylum|abandoned (hospital|hotel|building|facility)|haunted (asylum|hospital|hotel)/i,
    tmdbKeywords: [10683] // haunted
  },
  'Possession': {
    keywords: ['possession', 'exorcism', 'demon', 'devil', 'evil spirit', 'priest'],
    plotPatterns: /possess|exorcis|demon.*takes|devil|evil spirit|priest.*demon/i,
    tmdbKeywords: [9715, 186567] // possession, demon
  },
  'Witchcraft': {
    keywords: ['witch', 'coven', 'spell', 'curse', 'magic', 'wicca', 'occult'],
    plotPatterns: /witch|coven|spell|curse|magic|wicca|occult|dark magic/i,
    tmdbKeywords: [163455, 10683] // witch, occult
  },
  'Creature Feature': {
    keywords: ['creature', 'monster', 'beast', 'animal', 'predator', 'giant'],
    plotPatterns: /creature|monster|beast|giant (creature|animal)|predator|stalked by/i,
    tmdbKeywords: [10653] // monster
  },
  'Survival Horror': {
    keywords: ['survival', 'trapped', 'stranded', 'isolated', 'escape', 'cabin'],
    plotPatterns: /survival|trapped|stranded|isolated|must escape|fight to survive|cabin in/i,
    tmdbKeywords: [189823] // survival
  },
  'Gothic Horror': {
    keywords: ['gothic', 'victorian', 'castle', 'period', 'aristocrat', 'dark romance'],
    plotPatterns: /gothic|victorian|castle|period piece|aristocrat|dark romance|19th century/i,
    tmdbKeywords: [10683] // gothic
  },
  'Folk Horror': {
    keywords: ['folk', 'pagan', 'rural', 'village', 'tradition', 'ritual', 'countryside'],
    plotPatterns: /folk|pagan|rural|village|tradition|ritual|countryside|isolated community/i,
    tmdbKeywords: [186795] // folk horror
  },
  'Giallo': {
    keywords: ['giallo', 'italian', 'murder mystery', 'thriller', 'stylized'],
    plotPatterns: /giallo|italian.*horror|murder mystery|stylized|whodunit/i,
    tmdbKeywords: [186795] // giallo
  },
  'Home Invasion': {
    keywords: ['home invasion', 'break-in', 'intruder', 'burglar', 'strangers'],
    plotPatterns: /home invasion|break.*in|intruder|stranger.*house|invaded/i,
    tmdbKeywords: [10714] // home invasion
  },
  'Revenge': {
    keywords: ['revenge', 'vengeance', 'payback', 'retribution'],
    plotPatterns: /revenge|vengeance|payback|retribution|seeks revenge|get even/i,
    tmdbKeywords: [9715] // revenge
  },
  'Torture': {
    keywords: ['torture', 'sadistic', 'captive', 'torment', 'brutality'],
    plotPatterns: /torture|sadistic|captive|torment|brutal|tortured/i,
    tmdbKeywords: [10714] // torture
  }
};

async function fetchTMDbData(title, year) {
  try {
    // Search for movie
    const searchResponse = await axios.get(`${TMDB_BASE_URL}/search/movie`, {
      params: {
        api_key: TMDB_API_KEY,
        query: title,
        year: year,
        include_adult: true
      }
    });

    if (!searchResponse.data.results || searchResponse.data.results.length === 0) {
      return null;
    }

    const movie = searchResponse.data.results[0];
    
    // Get detailed movie info including keywords
    const [detailsResponse, keywordsResponse] = await Promise.all([
      axios.get(`${TMDB_BASE_URL}/movie/${movie.id}`, {
        params: { api_key: TMDB_API_KEY }
      }),
      axios.get(`${TMDB_BASE_URL}/movie/${movie.id}/keywords`, {
        params: { api_key: TMDB_API_KEY }
      })
    ]);

    return {
      overview: detailsResponse.data.overview || '',
      genres: detailsResponse.data.genres || [],
      keywords: keywordsResponse.data.keywords || [],
      tagline: detailsResponse.data.tagline || ''
    };
  } catch (error) {
    console.error(`Error fetching TMDb data for ${title}:`, error.message);
    return null;
  }
}

function classifyFromTMDbData(tmdbData, currentPlot = '') {
  const matches = {};
  const text = `${tmdbData.overview} ${tmdbData.tagline} ${currentPlot}`.toLowerCase();
  const keywordNames = tmdbData.keywords.map(k => k.name.toLowerCase());

  for (const [subgenre, rules] of Object.entries(SUBGENRE_RULES)) {
    let score = 0;

    // Check keywords in text
    for (const keyword of rules.keywords) {
      if (text.includes(keyword.toLowerCase())) {
        score += 2;
      }
    }

    // Check TMDb keywords
    for (const keyword of keywordNames) {
      for (const ruleKeyword of rules.keywords) {
        if (keyword.includes(ruleKeyword.toLowerCase())) {
          score += 3;
        }
      }
    }

    // Check plot patterns
    if (rules.plotPatterns && rules.plotPatterns.test(text)) {
      score += 3;
    }

    if (score > 0) {
      matches[subgenre] = score;
    }
  }

  // Sort by score and return top 3
  const sorted = Object.entries(matches)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([genre]) => genre);

  return sorted.length > 0 ? sorted.join(', ') : 'Horror';
}

async function validateAllSubgenres(testMode = false, limit = null) {
  console.log('Starting subgenre validation...\n');
  
  const query = testMode 
    ? `SELECT id, title, release_date, plot, sub_genre FROM movies ORDER BY created_at DESC LIMIT ${limit || 100}`
    : 'SELECT id, title, release_date, plot, sub_genre FROM movies';

  db.all(query, [], async (err, movies) => {
    if (err) {
      console.error('Database error:', err.message);
      process.exit(1);
    }

    console.log(`Processing ${movies.length} movies...\n`);
    let updated = 0;
    let skipped = 0;
    let errors = 0;

    for (let i = 0; i < movies.length; i++) {
      const movie = movies[i];
      const year = movie.release_date ? new Date(movie.release_date).getFullYear() : null;
      
      process.stdout.write(`\r[${i + 1}/${movies.length}] ${movie.title} (${year || 'N/A'})`);

      try {
        const tmdbData = await fetchTMDbData(movie.title, year);
        
        if (!tmdbData) {
          skipped++;
          continue;
        }

        const newSubGenres = classifyFromTMDbData(tmdbData, movie.plot);
        
        if (newSubGenres !== movie.sub_genre) {
          await new Promise((resolve, reject) => {
            db.run(
              'UPDATE movies SET sub_genre = ? WHERE id = ?',
              [newSubGenres, movie.id],
              function(updateErr) {
                if (updateErr) {
                  reject(updateErr);
                } else {
                  updated++;
                  console.log(`\n  ✓ "${movie.title}": ${movie.sub_genre || 'none'} → ${newSubGenres}`);
                  resolve();
                }
              }
            );
          });
        }

        // Rate limiting
        await new Promise(resolve => setTimeout(resolve, 250));

      } catch (error) {
        errors++;
        console.error(`\n  ✗ Error processing "${movie.title}":`, error.message);
      }
    }

    console.log(`\n\n=== Validation Complete ===`);
    console.log(`Total movies: ${movies.length}`);
    console.log(`Updated: ${updated}`);
    console.log(`Skipped: ${skipped}`);
    console.log(`Errors: ${errors}`);
    
    process.exit(0);
  });
}

// CLI
const args = process.argv.slice(2);
const testMode = args.includes('--test');
const limitIndex = args.indexOf('--limit');
const limit = limitIndex >= 0 ? parseInt(args[limitIndex + 1]) : null;

if (!TMDB_API_KEY) {
  console.error('Error: TMDB_API_KEY not found in environment variables');
  process.exit(1);
}

validateAllSubgenres(testMode, limit);
