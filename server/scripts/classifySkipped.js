require('dotenv').config();
const db = require('../models/database');

// List of all specific horror subgenres to check for
const SPECIFIC_SUBGENRES = [
  'Slasher', 'Zombie', 'Vampire', 'Werewolf', 'Ghost', 'Found Footage',
  'Possession', 'Psychological Horror', 'Body Horror', 'Survival Horror',
  'Monster', 'Gothic Horror', 'Cosmic Horror', 'Folk Horror', 'Splatter',
  'Giallo', 'J-Horror', 'K-Horror', 'Anthology', 'Eco-Horror',
  'Religious Horror', 'Home Invasion', 'Torture Porn', 'Killer Animal',
  'Haunted House', 'Witchcraft', 'Cannibal', 'Medical Horror',
  'Prison Horror', 'Apocalyptic', 'Holiday Horror', 'Clown Horror',
  'Doll Horror', 'Space Horror', 'Underwater Horror', 'Techno-Horror',
  'Occult', 'Nazi Horror', 'Rape Revenge', 'Dark Fantasy', 'Mockumentary',
  'Creature Feature', 'Backwoods Horror', 'Evil Child', 'Lovecraftian',
  'Exploitation', 'Voodoo', 'Small Town Horror', 'Alien Invasion',
  'Cryptid', 'Sea Monster', 'Ancient Evil', 'Plague Horror',
  'Mad Scientist', 'Period Horror', 'French Extremity', 'Slow Burn',
  'Elevated Horror', 'Meta Horror', 'Erotic Horror', 'Dream Horror',
  'Stalker', 'Southern Gothic', 'Western Horror', 'War Horror',
  'Asian Horror', 'British Horror', 'Queer Horror', 'Social Horror',
  'Satire Horror', 'School Horror', 'Hotel Horror'
];

// Fallback classification based on broader patterns for movies that didn't match specific keywords
function classifySkippedMovie(movie) {
  const title = (movie.title || '').toLowerCase();
  const plot = (movie.plot || '').toLowerCase();
  const genres = (movie.sub_genre || '').toLowerCase();
  const combined = `${title} ${plot} ${genres}`;
  
  const matched = [];
  
  // More lenient matching for skipped movies
  // Look for general horror indicators and assign appropriate subgenres
  
  // Psychological/Thriller patterns
  if (combined.match(/psycho|mind|mental|insane|paranoia|fear|anxiety|trauma|disturb/i)) {
    matched.push({ subgenre: 'Psychological Horror', score: 1 });
  }
  
  // Supernatural patterns
  if (combined.match(/spirit|paranormal|supernatural|apparition|spectral|ethereal/i)) {
    matched.push({ subgenre: 'Ghost', score: 1 });
  }
  
  // Creature/Monster patterns
  if (combined.match(/creature|beast|entity|thing|mutant|abomination/i)) {
    matched.push({ subgenre: 'Monster', score: 1 });
  }
  
  // Mystery/Suspense patterns (often Giallo style)
  if (combined.match(/mystery|detective|investigation|whodunit|suspense|thriller/i)) {
    matched.push({ subgenre: 'Giallo', score: 1 });
  }
  
  // Isolation/Survival patterns
  if (combined.match(/alone|isolate|trap|escape|survive|strand/i)) {
    matched.push({ subgenre: 'Survival Horror', score: 1 });
  }
  
  // Social commentary patterns
  if (combined.match(/society|social|commentary|allegory|metaphor/i) && 
      (genres.includes('drama') || genres.includes('thriller'))) {
    matched.push({ subgenre: 'Elevated Horror', score: 1 });
    matched.push({ subgenre: 'Social Horror', score: 1 });
  }
  
  // Atmospheric/Slow burn patterns
  if (combined.match(/atmospheric|moody|slow|quiet|subtle|dread/i)) {
    matched.push({ subgenre: 'Slow Burn', score: 1 });
  }
  
  // Technology patterns
  if (combined.match(/tech|computer|digital|cyber|virtual|ai|robot|machine/i)) {
    matched.push({ subgenre: 'Techno-Horror', score: 1 });
  }
  
  // Family/Domestic patterns
  if (combined.match(/family|mother|father|child|parent|home|domestic/i) && 
      !combined.match(/invasion/i)) {
    matched.push({ subgenre: 'Psychological Horror', score: 1 });
  }
  
  // Art/Experimental patterns
  if (combined.match(/experiment|art|abstract|surreal|avant|meta/i)) {
    matched.push({ subgenre: 'Meta Horror', score: 1 });
    matched.push({ subgenre: 'Elevated Horror', score: 1 });
  }
  
  // If no specific matches, check genre field for hints
  if (matched.length === 0) {
    if (genres.includes('thriller')) {
      matched.push({ subgenre: 'Psychological Horror', score: 1 });
    }
    if (genres.includes('mystery')) {
      matched.push({ subgenre: 'Giallo', score: 1 });
    }
    if (genres.includes('sci-fi') || genres.includes('science fiction')) {
      matched.push({ subgenre: 'Techno-Horror', score: 1 });
    }
    if (genres.includes('drama')) {
      matched.push({ subgenre: 'Elevated Horror', score: 1 });
      matched.push({ subgenre: 'Social Horror', score: 1 });
    }
    if (genres.includes('fantasy')) {
      matched.push({ subgenre: 'Dark Fantasy', score: 1 });
    }
    if (genres.includes('comedy')) {
      matched.push({ subgenre: 'Satire Horror', score: 1 });
    }
    if (genres.includes('action')) {
      matched.push({ subgenre: 'Survival Horror', score: 1 });
    }
  }
  
  // If STILL no matches, assign default based on what we can infer
  if (matched.length === 0) {
    // Check title for any hints
    if (title.match(/^[^\w\s]+$/) || title.length < 10) {
      // Very short or symbolic title - likely experimental
      matched.push({ subgenre: 'Meta Horror', score: 1 });
    } else if (title.match(/\d{4}/) || title.match(/vol|episode|part|chapter/i)) {
      // Numbered or episodic - likely anthology or found footage
      matched.push({ subgenre: 'Anthology', score: 1 });
    } else {
      // Default fallback - assign Psychological Horror as it's the broadest
      matched.push({ subgenre: 'Psychological Horror', score: 1 });
    }
  }
  
  // Remove duplicates and sort by score
  const uniqueMatches = [];
  const seen = new Set();
  
  for (const match of matched) {
    if (!seen.has(match.subgenre)) {
      seen.add(match.subgenre);
      uniqueMatches.push(match);
    }
  }
  
  uniqueMatches.sort((a, b) => b.score - a.score);
  
  // Return top 3 matches
  return uniqueMatches.slice(0, 3).map(m => m.subgenre);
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

async function classifySkippedMovies() {
  try {
    console.log('Analyzing skipped movies (those without specific horror subgenres)...\n');
    
    // Build WHERE clause to find movies without specific subgenres
    const conditions = SPECIFIC_SUBGENRES.map(s => `sub_genre NOT LIKE '%${s}%'`).join(' AND ');
    
    const query = `SELECT id, title, plot, sub_genre FROM movies WHERE ${conditions}`;
    const movies = await db.query(query);
    
    console.log(`Found ${movies.length} skipped movies to reclassify\n`);
    
    if (movies.length === 0) {
      console.log('No skipped movies found!');
      process.exit(0);
    }
    
    // Show some examples before processing
    console.log('=== Sample of Skipped Movies ===');
    for (let i = 0; i < Math.min(10, movies.length); i++) {
      console.log(`\n${i + 1}. ${movies[i].title}`);
      console.log(`   Current: ${movies[i].sub_genre || 'N/A'}`);
      console.log(`   Plot: ${(movies[i].plot || 'No plot available').substring(0, 100)}...`);
    }
    
    console.log('\n\n=== Starting Classification ===\n');
    
    let processed = 0;
    let updated = 0;
    let stillSkipped = 0;
    const examples = [];
    
    for (const movie of movies) {
      processed++;
      
      // Try to classify
      const subgenres = classifySkippedMovie(movie);
      
      if (subgenres.length > 0) {
        // Build new genre string
        const updatedGenres = buildUpdatedGenreString(movie.sub_genre, subgenres);
        
        // Update database
        await db.query(
          'UPDATE movies SET sub_genre = ? WHERE id = ?',
          [updatedGenres, movie.id]
        );
        
        updated++;
        
        // Save first 20 examples
        if (examples.length < 20) {
          examples.push({
            title: movie.title,
            before: movie.sub_genre || 'N/A',
            added: subgenres.join(', '),
            after: updatedGenres
          });
        }
        
        if (updated % 100 === 0) {
          console.log(`[${processed}/${movies.length}] Progress: ${updated} updated, ${stillSkipped} still skipped`);
        }
      } else {
        stillSkipped++;
      }
    }
    
    console.log('\n=== Classification Complete ===');
    console.log(`Total processed: ${processed}`);
    console.log(`Movies updated: ${updated}`);
    console.log(`Still skipped: ${stillSkipped}`);
    console.log(`Success rate: ${((updated / processed) * 100).toFixed(1)}%`);
    
    // Show examples
    if (examples.length > 0) {
      console.log('\n=== Sample Classifications ===');
      examples.forEach((ex, i) => {
        console.log(`\n${i + 1}. ${ex.title}`);
        console.log(`   Before: ${ex.before}`);
        console.log(`   Added:  ${ex.added}`);
        console.log(`   After:  ${ex.after}`);
      });
    }
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

// Run classification
classifySkippedMovies();
