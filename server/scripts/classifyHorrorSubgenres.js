require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
const db = require('../models/database');

// Comprehensive horror subgenre definitions with keywords
const HORROR_SUBGENRES = {
  'Slasher': {
    keywords: ['slasher', 'slash', 'killer', 'masked killer', 'serial killer', 'knife', 'machete', 'chainsaw', 'massacre', 'scream', 'halloween', 'friday', 'nightmare on elm'],
    titlePatterns: /slasher|massacre|killer|scream|halloween|friday the 13th|nightmare|chainsaw/i
  },
  'Found Footage': {
    keywords: ['found footage', 'documentary style', 'camera found', 'video diary', 'handheld', 'recovered footage', 'blair witch', 'paranormal activity', 'rec'],
    titlePatterns: /blair witch|paranormal activity|rec\b|cloverfield|chronicle|cannibal holocaust/i
  },
  'Zombie': {
    keywords: ['zombie', 'undead', 'living dead', 'infected', 'outbreak', 'apocalypse', 'walking dead', 'reanimated', 'flesh eating'],
    titlePatterns: /zombie|dead|outbreak|infected|apocalypse|dawn of the|shaun of the/i
  },
  'Vampire': {
    keywords: ['vampire', 'vampir', 'dracula', 'nosferatu', 'bloodsucker', 'fang', 'immortal', 'blood drinking', 'stake'],
    titlePatterns: /vampire|dracula|nosferatu|twilight|blade|interview with|let the right one/i
  },
  'Werewolf': {
    keywords: ['werewolf', 'lycanthrope', 'wolf', 'full moon', 'transformation', 'curse', 'beast'],
    titlePatterns: /werewolf|wolf|lycanthrope|howl|american werewolf|ginger snaps/i
  },
  'Ghost': {
    keywords: ['ghost', 'spirit', 'haunted', 'haunting', 'specter', 'phantom', 'apparition', 'poltergeist', 'paranormal'],
    titlePatterns: /ghost|haunted|haunting|poltergeist|conjuring|insidious|sixth sense|ring|grudge/i
  },
  'Possession': {
    keywords: ['possession', 'possessed', 'demon', 'demonic', 'exorcism', 'exorcist', 'devil', 'satan', 'lucifer'],
    titlePatterns: /exorcist|possession|possessed|demon|omen|rosemary|hereditary/i
  },
  'Psychological Horror': {
    keywords: ['psychological', 'mind', 'insanity', 'madness', 'paranoia', 'disturbing', 'twisted', 'psycho'],
    titlePatterns: /psycho|shining|black swan|requiem|shutter island|get out|us\b/i
  },
  'Body Horror': {
    keywords: ['body horror', 'mutation', 'transformation', 'flesh', 'parasite', 'infection', 'disease', 'grotesque', 'visceral'],
    titlePatterns: /fly|thing|cronenberg|tusk|human centipede|teeth|society/i
  },
  'Survival Horror': {
    keywords: ['survival', 'trapped', 'isolated', 'stranded', 'escape', 'hunt', 'prey', 'cabin'],
    titlePatterns: /cabin|descent|green room|panic room|saw|escape room|hostel|turistas/i
  },
  'Monster': {
    keywords: ['monster', 'creature', 'beast', 'alien', 'kaiju', 'giant', 'mutant', 'predator'],
    titlePatterns: /alien|predator|creature|monster|cloverfield|godzilla|tremors|jaws|anaconda/i
  },
  'Gothic Horror': {
    keywords: ['gothic', 'victorian', 'castle', 'manor', 'mansion', 'curse', 'family curse', 'ancestral'],
    titlePatterns: /gothic|crimson peak|woman in black|frankenstein|jekyll|dorian gray/i
  },
  'Cosmic Horror': {
    keywords: ['cosmic', 'lovecraft', 'cthulhu', 'elder', 'ancient', 'unknowable', 'void', 'madness'],
    titlePatterns: /lovecraft|cthulhu|necronomicon|call of cthulhu|color out of space|annihilation/i
  },
  'Folk Horror': {
    keywords: ['folk', 'pagan', 'ritual', 'cult', 'folklore', 'rural', 'village', 'tradition', 'sacrifice'],
    titlePatterns: /wicker man|midsommar|apostle|witch|hereditary|kill list/i
  },
  'Splatter': {
    keywords: ['gore', 'blood', 'splatter', 'extreme', 'graphic', 'brutal', 'violent', 'torture'],
    titlePatterns: /hostel|saw|terrifier|evil dead|guinea pig|martyrs|salo/i
  },
  'Giallo': {
    keywords: ['giallo', 'italian', 'mystery', 'thriller', 'detective', 'murder mystery', 'whodunit'],
    titlePatterns: /suspiria|deep red|tenebrae|argento|bava|bird with the crystal/i
  },
  'J-Horror': {
    keywords: ['japanese', 'j-horror', 'curse', 'vengeful', 'long hair', 'pale'],
    titlePatterns: /ringu|ju-on|grudge|dark water|pulse|audition|noroi|marebito/i
  },
  'K-Horror': {
    keywords: ['korean', 'k-horror'],
    titlePatterns: /tale of two sisters|phone|whispering corridors|train to busan|host/i
  },
  'Anthology': {
    keywords: ['anthology', 'stories', 'tales', 'segments', 'episodes', 'vignettes'],
    titlePatterns: /tales|stories|v\/h\/s|creepshow|trick 'r treat|twilight zone|tales from the/i
  },
  'Eco-Horror': {
    keywords: ['nature', 'environmental', 'ecology', 'pollution', 'toxic', 'earth', 'animals attack', 'plants'],
    titlePatterns: /happening|birds|piranha|day of the animals|prophecy|long weekend/i
  },
  'Religious Horror': {
    keywords: ['religious', 'religion', 'church', 'priest', 'nun', 'monastery', 'convent', 'faith', 'biblical'],
    titlePatterns: /nun|immaculate|first reformed|frailty|devils|magdalene/i
  },
  'Home Invasion': {
    keywords: ['home invasion', 'break in', 'intruder', 'strangers', 'burglar', 'trespass'],
    titlePatterns: /strangers|you're next|hush|don't breathe|funny games|purge|home|vacant/i
  },
  'Torture Porn': {
    keywords: ['torture', 'sadistic', 'captive', 'bound', 'torment', 'suffering'],
    titlePatterns: /hostel|saw|turistas|captivity|collector|martyrs|i spit on your/i
  },
  'Killer Animal': {
    keywords: ['shark', 'bear', 'crocodile', 'snake', 'spider', 'killer animal', 'beast', 'attack'],
    titlePatterns: /jaws|grizzly|alligator|anaconda|arachnophobia|cujo|birds|meg|crawl/i
  },
  'Haunted House': {
    keywords: ['haunted house', 'haunted mansion', 'haunted hotel', 'house on', 'manor', 'estate'],
    titlePatterns: /amityville|hill house|winchester|house on haunted hill|13 ghosts|others/i
  },
  'Witchcraft': {
    keywords: ['witch', 'witches', 'coven', 'warlock', 'spell', 'hex', 'wicca', 'witchcraft'],
    titlePatterns: /witch|witches|craft|suspiria|lords of salem|blair witch|season of the witch/i
  },
  'Cannibal': {
    keywords: ['cannibal', 'cannibalism', 'eat', 'flesh eating', 'hannibal', 'human meat'],
    titlePatterns: /cannibal|hannibal|green inferno|raw|silence of the lambs|texas chain|bone tomahawk/i
  },
  'Medical Horror': {
    keywords: ['hospital', 'doctor', 'surgery', 'medical', 'experiment', 'patient', 'asylum', 'clinic'],
    titlePatterns: /autopsy|flatliners|coma|autopsy of jane doe|human centipede|ex machina|ward/i
  },
  'Prison Horror': {
    keywords: ['prison', 'jail', 'cell', 'inmates', 'death row', 'penitentiary', 'correctional'],
    titlePatterns: /green mile|no escape|beyond re-animator|alien 3|ghosts of georgia/i
  },
  'Apocalyptic': {
    keywords: ['apocalypse', 'end of world', 'doomsday', 'extinction', 'last survivors', 'post-apocalyptic'],
    titlePatterns: /apocalypse|end of|last|28 days|carriers|road|quiet place|birdbox/i
  },
  'Holiday Horror': {
    keywords: ['christmas', 'halloween', 'thanksgiving', 'valentine', 'holiday', 'new year', 'easter'],
    titlePatterns: /christmas|halloween|black christmas|krampus|thanksgiving|valentine|new year|leprechaun/i
  },
  'Clown Horror': {
    keywords: ['clown', 'circus', 'jester', 'harlequin', 'pennywise'],
    titlePatterns: /clown|it\b|terrifier|killer klowns|stitches|circus/i
  },
  'Doll Horror': {
    keywords: ['doll', 'puppet', 'dummy', 'toy', 'mannequin', 'ventriloquist'],
    titlePatterns: /doll|chucky|annabelle|puppet master|dead silence|dolls|toy|brahms/i
  },
  'Space Horror': {
    keywords: ['space', 'spacecraft', 'station', 'astronaut', 'orbit', 'mars', 'moon'],
    titlePatterns: /alien|event horizon|life|pandorum|europa|cargo|sunshine|moon/i
  },
  'Underwater Horror': {
    keywords: ['underwater', 'ocean', 'sea', 'submarine', 'deep', 'diving', 'aquatic'],
    titlePatterns: /deep|sphere|leviathan|underwater|47 meters|open water|below/i
  },
  'Techno-Horror': {
    keywords: ['technology', 'computer', 'ai', 'artificial intelligence', 'robot', 'machine', 'digital', 'virtual'],
    titlePatterns: /lawnmower man|ghost in the machine|pulse|fear dot com|unfriended|cam|upgrade/i
  },
  'Occult': {
    keywords: ['occult', 'satanic', 'ritual', 'sacrifice', 'summoning', 'dark arts', 'black magic'],
    titlePatterns: /rosemary|omen|ninth gate|hereditary|angel heart|satanic|devil's advocate/i
  },
  'Nazi Horror': {
    keywords: ['nazi', 'concentration camp', 'world war', 'fascist', 'ss', 'holocaust'],
    titlePatterns: /dead snow|outpost|overlord|shock waves|nazi|reich/i
  },
  'Rape Revenge': {
    keywords: ['revenge', 'rape', 'assault', 'vengeance', 'retaliation'],
    titlePatterns: /i spit on your grave|last house on the left|hills have eyes|death wish|promising young/i
  },
  'Dark Fantasy': {
    keywords: ['dark fantasy', 'fairy tale', 'fable', 'magical', 'enchanted', 'fairy'],
    titlePatterns: /pan's labyrinth|tale of tales|brothers grimm|gretel|hansel|snow white|tale of two/i
  },
  'Mockumentary': {
    keywords: ['mockumentary', 'documentary', 'interview', 'investigation', 'report'],
    titlePatterns: /behind the mask|lake mungo|man bites dog|incident|exhibit|willow creek/i
  },
  'Creature Feature': {
    keywords: ['creature', 'monster movie', 'kaiju', 'giant creature', 'prehistoric'],
    titlePatterns: /creature|godzilla|cloverfield|host|tremors|mimic|eight legged/i
  },
  'Backwoods Horror': {
    keywords: ['backwoods', 'redneck', 'hillbilly', 'rural', 'woods', 'forest', 'camping'],
    titlePatterns: /deliverance|wrong turn|cabin fever|hills have eyes|tucker and dale|eden lake/i
  },
  'Evil Child': {
    keywords: ['evil child', 'killer kid', 'demonic child', 'creepy kid', 'children of the corn', 'possessed child'],
    titlePatterns: /omen|children of the corn|orphan|good son|bad seed|village of the damned|who can kill/i
  },
  'Lovecraftian': {
    keywords: ['lovecraftian', 'lovecraft', 'elder gods', 'great old ones', 'cyclopean', 'non-euclidean', 'madness'],
    titlePatterns: /lovecraft|re-animator|from beyond|dagon|mouth of madness|color out of space/i
  },
  'Exploitation': {
    keywords: ['exploitation', 'grindhouse', 'sleaze', 'video nasty', 'extreme', 'shocking'],
    titlePatterns: /grindhouse|exploitation|cannibal ferox|zombie holocaust|zombie flesh eaters/i
  },
  'Voodoo': {
    keywords: ['voodoo', 'hoodoo', 'zombie', 'haiti', 'caribbean', 'curse', 'spell'],
    titlePatterns: /voodoo|serpent and the rainbow|angel heart|skeleton key|believers/i
  },
  'Small Town Horror': {
    keywords: ['small town', 'town secret', 'isolated town', 'village', 'community'],
    titlePatterns: /needful things|salem's lot|children of the corn|fog|silver bullet/i
  },
  'Alien Invasion': {
    keywords: ['alien invasion', 'ufo', 'extraterrestrial', 'alien', 'invasion', 'abduction'],
    titlePatterns: /invasion of the body snatchers|war of the worlds|signs|fourth kind|fire in the sky/i
  },
  'Cryptid': {
    keywords: ['cryptid', 'bigfoot', 'sasquatch', 'yeti', 'mothman', 'chupacabra', 'wendigo', 'creature'],
    titlePatterns: /bigfoot|sasquatch|mothman|wendigo|prophecies|willow creek|exists/i
  },
  'Sea Monster': {
    keywords: ['sea monster', 'kraken', 'leviathan', 'megalodon', 'ocean creature', 'deep sea'],
    titlePatterns: /deep rising|leviathan|meg|deep blue sea|piranha|orca/i
  },
  'Ancient Evil': {
    keywords: ['ancient evil', 'mummy', 'curse', 'tomb', 'archaeological', 'artifact', 'relic'],
    titlePatterns: /mummy|pyramid|tomb|relic|archaeologist|dig|excavation/i
  },
  'Plague Horror': {
    keywords: ['plague', 'pandemic', 'epidemic', 'contagion', 'virus', 'disease', 'outbreak', 'infection'],
    titlePatterns: /contagion|outbreak|carriers|cabin fever|pandemic|infection|virus/i
  },
  'Mad Scientist': {
    keywords: ['mad scientist', 'experiment', 'laboratory', 'research', 'invention', 'creation'],
    titlePatterns: /frankenstein|re-animator|island of dr|fly|invisible man|jekyll|weird science/i
  },
  'Period Horror': {
    keywords: ['victorian', 'medieval', 'historical', 'period', '18th century', '19th century', 'colonial'],
    titlePatterns: /sleepy hollow|brotherhood of the wolf|ravenous|witch|haunt|historical/i
  },
  'French Extremity': {
    keywords: ['french extremity', 'new french extremity', 'extreme', 'transgressive', 'brutal'],
    titlePatterns: /martyrs|inside|haute tension|frontier|irreversible|calvaire/i
  },
  'Slow Burn': {
    keywords: ['slow burn', 'atmospheric', 'creeping dread', 'tension', 'subtle', 'building'],
    titlePatterns: /babadook|witch|lighthouse|relic|lake mungo|innkeepers/i
  },
  'Elevated Horror': {
    keywords: ['elevated horror', 'art horror', 'arthouse', 'prestige horror', 'artistic', 'cerebral'],
    titlePatterns: /hereditary|midsommar|get out|us|witch|lighthouse|under the skin/i
  },
  'Meta Horror': {
    keywords: ['meta', 'self-aware', 'fourth wall', 'horror movie', 'references', 'deconstruction'],
    titlePatterns: /scream|cabin in the woods|behind the mask|new nightmare|funny games/i
  },
  'Erotic Horror': {
    keywords: ['erotic', 'sexual', 'seduction', 'lust', 'desire', 'sensual', 'sexuality'],
    titlePatterns: /species|ginger snaps|raw|trouble every day|duke of burgundy|spring/i
  },
  'Dream Horror': {
    keywords: ['dream', 'nightmare', 'sleep', 'dreaming', 'night terror', 'sleepwalking'],
    titlePatterns: /nightmare on elm street|dreamscape|dead awake|before i wake|before i fall/i
  },
  'Stalker': {
    keywords: ['stalker', 'stalking', 'obsession', 'following', 'watching', 'surveillance'],
    titlePatterns: /cape fear|fear|obsessed|stalker|following|maniac|creep/i
  },
  'Southern Gothic': {
    keywords: ['southern gothic', 'south', 'plantation', 'bayou', 'louisiana', 'texas'],
    titlePatterns: /texas chainsaw|hush hush sweet charlotte|skeleton key|midnight in the garden/i
  },
  'Western Horror': {
    keywords: ['western', 'cowboy', 'frontier', 'wild west', 'old west', 'outlaw'],
    titlePatterns: /bone tomahawk|brimstone|ravenous|dead birds|valley of gwangi|devil's/i
  },
  'War Horror': {
    keywords: ['war', 'combat', 'battle', 'military', 'soldier', 'battlefield', 'trench'],
    titlePatterns: /deathwatch|outpost|overlord|below|ghosts of war|dog soldiers/i
  },
  'Asian Horror': {
    keywords: ['asian horror', 'asian', 'thailand', 'chinese', 'hong kong', 'taiwan', 'singapore'],
    titlePatterns: /shutter|eye|coming soon|silk|dumplings|three extremes|rigor mortis/i
  },
  'British Horror': {
    keywords: ['british horror', 'hammer', 'british', 'england', 'london', 'uk'],
    titlePatterns: /hammer|dog soldiers|descent|28 days|shaun of the dead|hellraiser|wicker man/i
  },
  'Queer Horror': {
    keywords: ['queer', 'lgbt', 'gay', 'lesbian', 'transgender', 'sexuality', 'gender'],
    titlePatterns: /hellbent|knife\+heart|spiral|bit|hello mary lou|ginger snaps/i
  },
  'Social Horror': {
    keywords: ['social commentary', 'social', 'political', 'society', 'class', 'race', 'inequality'],
    titlePatterns: /get out|us|purge|they live|candyman|platform|parasite/i
  },
  'Satire Horror': {
    keywords: ['satire', 'satirical', 'parody', 'comedy', 'spoof', 'mockery'],
    titlePatterns: /american psycho|heathers|jennifer's body|cabin in the woods|tucker and dale/i
  },
  'School Horror': {
    keywords: ['school', 'high school', 'college', 'university', 'campus', 'student', 'prom'],
    titlePatterns: /carrie|faculty|scream|urban legend|final exam|sorority|prom night/i
  },
  'Hotel Horror': {
    keywords: ['hotel', 'motel', 'inn', 'resort', 'lodge', 'bed and breakfast'],
    titlePatterns: /shining|psycho|identity|vacancy|1408|hotel|bates motel/i
  }
};

// Additional patterns for genre combinations
const GENRE_MAPPINGS = {
  'Comedy Horror': ['comedy', 'horror'],
  'Sci-Fi Horror': ['science fiction', 'horror'],
  'Action Horror': ['action', 'horror']
};

function classifyMovie(movie) {
  const title = (movie.title || '').toLowerCase();
  const plot = (movie.plot || '').toLowerCase();
  const existingGenres = (movie.sub_genre || '').toLowerCase();
  const fullText = `${title} ${plot} ${existingGenres}`;
  
  const matchedSubgenres = [];
  
  // Check each horror subgenre
  for (const [subgenre, definition] of Object.entries(HORROR_SUBGENRES)) {
    let score = 0;
    
    // Check title pattern (high weight)
    if (definition.titlePatterns && definition.titlePatterns.test(title)) {
      score += 3;
    }
    
    // Check keywords in full text
    const keywordMatches = definition.keywords.filter(keyword => 
      fullText.includes(keyword.toLowerCase())
    );
    score += keywordMatches.length;
    
    // If score is high enough, add subgenre
    if (score >= 1) {
      matchedSubgenres.push({ subgenre, score });
    }
  }
  
  // Sort by score and take top matches
  matchedSubgenres.sort((a, b) => b.score - a.score);
  return matchedSubgenres.slice(0, 3).map(m => m.subgenre);
}

function buildUpdatedGenreString(existingGenres, newSubgenres) {
  if (!existingGenres) return newSubgenres.join(', ');
  
  const existingList = existingGenres.split(',').map(g => g.trim());
  const combined = [...newSubgenres, ...existingList];
  
  // Remove duplicates while preserving order
  const unique = [...new Set(combined)];
  return unique.join(', ');
}

async function classifyAllMovies() {
  try {
    console.log('Starting horror subgenre classification...\n');
    
    // Check if test mode (limit to 1000 movies)
    const isTestMode = process.argv.includes('--test');
    const limit = isTestMode ? 1000 : null;
    
    // Get all movies
    const query = limit 
      ? `SELECT id, title, plot, sub_genre FROM movies ORDER BY created_at DESC LIMIT ${limit}`
      : 'SELECT id, title, plot, sub_genre FROM movies';
    
    const movies = await db.query(query);
    console.log(`${isTestMode ? '[TEST MODE] ' : ''}Found ${movies.length} movies to classify\n`);
    
    let processed = 0;
    let updated = 0;
    let skipped = 0;
    const examples = [];
    
    for (const movie of movies) {
      processed++;
      
      // Classify movie
      const horrorSubgenres = classifyMovie(movie);
      
      if (horrorSubgenres.length > 0) {
        // Build new genre string
        const updatedGenres = buildUpdatedGenreString(movie.sub_genre, horrorSubgenres);
        
        // Update database
        await db.query(
          'UPDATE movies SET sub_genre = ? WHERE id = ?',
          [updatedGenres, movie.id]
        );
        
        updated++;
        
        // Save first 20 examples for display
        if (examples.length < 20) {
          examples.push({
            title: movie.title,
            before: movie.sub_genre || 'N/A',
            added: horrorSubgenres.join(', '),
            after: updatedGenres
          });
        }
        
        console.log(`[${processed}/${movies.length}] Updated: ${movie.title}`);
        console.log(`  Added: ${horrorSubgenres.join(', ')}`);
      } else {
        skipped++;
      }
      
      // Progress update every 100 movies in test mode, 1000 in full mode
      const progressInterval = isTestMode ? 100 : 1000;
      if (processed % progressInterval === 0) {
        console.log(`\n--- Progress: ${processed}/${movies.length} (${((processed/movies.length)*100).toFixed(1)}%) ---`);
        console.log(`Updated: ${updated}, Skipped: ${skipped}\n`);
      }
    }
    
    console.log('\n=== Classification Complete ===');
    console.log(`Total processed: ${processed}`);
    console.log(`Movies updated: ${updated}`);
    console.log(`Movies skipped: ${skipped}`);
    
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
    
    // Show some statistics
    const subgenreStats = await db.query(`
      SELECT sub_genre, COUNT(*) as count 
      FROM movies 
      WHERE sub_genre LIKE '%Slasher%' 
         OR sub_genre LIKE '%Zombie%' 
         OR sub_genre LIKE '%Vampire%'
         OR sub_genre LIKE '%Found Footage%'
         OR sub_genre LIKE '%Ghost%'
         OR sub_genre LIKE '%Possession%'
         OR sub_genre LIKE '%Psychological Horror%'
      GROUP BY sub_genre 
      ORDER BY count DESC
      LIMIT 30
    `);
    
    console.log('\n=== Subgenre Distribution (Sample) ===');
    subgenreStats.forEach(stat => {
      console.log(`${stat.count} movies: ${stat.sub_genre.substring(0, 100)}${stat.sub_genre.length > 100 ? '...' : ''}`);
    });
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

// Run classification
classifyAllMovies();
