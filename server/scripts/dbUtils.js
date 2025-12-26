/**
 * Utility script for database management and reporting
 * Usage: npm run db-utils -- [command]
 * Commands:
 *   audit              - Run database audit report
 *   list-genres        - List all unique subgenres in database
 */

const mysql = require('mysql2/promise');
const db = require('../models/database');
require('dotenv').config();

async function auditDatabase() {
  try {
    const conn = await mysql.createConnection({
      host: process.env.MYSQL_HOST || 'localhost',
      user: process.env.MYSQL_USER || 'root',
      password: process.env.MYSQL_PASSWORD,
      database: process.env.MYSQL_DATABASE,
    });

    console.log('\n=== Database Audit Report ===\n');

    // Basic counts
    const [[{ totalMovies }]] = await conn.query('SELECT COUNT(*) AS totalMovies FROM movies');
    const [[{ distinctTmdb }]] = await conn.query('SELECT COUNT(DISTINCT tmdb_id) AS distinctTmdb FROM movies WHERE tmdb_id IS NOT NULL');
    const [[{ nullTmdb }]] = await conn.query('SELECT COUNT(*) AS nullTmdb FROM movies WHERE tmdb_id IS NULL');

    console.log('📊 Basic Stats:');
    console.log(`   Total movies: ${totalMovies}`);
    console.log(`   Distinct TMDB IDs: ${distinctTmdb}`);
    console.log(`   Movies without TMDB ID: ${nullTmdb}`);

    // Duplicate tmdb_id rows
    const [dupTmdbRows] = await conn.query(
      'SELECT tmdb_id, COUNT(*) AS c FROM movies WHERE tmdb_id IS NOT NULL GROUP BY tmdb_id HAVING c > 1 LIMIT 10'
    );
    
    if (dupTmdbRows.length > 0) {
      console.log(`\n⚠️  Duplicate TMDB IDs: ${dupTmdbRows.length} found`);
      dupTmdbRows.slice(0, 5).forEach(row => {
        console.log(`   TMDB ID ${row.tmdb_id}: ${row.c} movies`);
      });
    } else {
      console.log(`\n✅ No duplicate TMDB IDs found`);
    }

    // Possible title-release duplicates
    const [dupTitleRelease] = await conn.query(
      'SELECT title, release_date, COUNT(*) AS c FROM movies GROUP BY title, release_date HAVING c > 1 ORDER BY c DESC LIMIT 10'
    );
    
    if (dupTitleRelease.length > 0) {
      console.log(`\n⚠️  Duplicate Title/Release pairs: ${dupTitleRelease.length} found`);
      dupTitleRelease.slice(0, 5).forEach(row => {
        console.log(`   "${row.title}" (${row.release_date}): ${row.c} movies`);
      });
    } else {
      console.log(`\n✅ No duplicate title/release combinations found`);
    }

    // Movies without actors/producers
    const [[{ moviesNoActors }]] = await conn.query(
      'SELECT COUNT(*) AS moviesNoActors FROM movies m LEFT JOIN movie_actors ma ON ma.movie_id = m.id WHERE ma.movie_id IS NULL'
    );
    const [[{ moviesNoProducers }]] = await conn.query(
      'SELECT COUNT(*) AS moviesNoProducers FROM movies m LEFT JOIN movie_producers mp ON mp.movie_id = m.id WHERE mp.movie_id IS NULL'
    );
    
    console.log(`\n👥 Relationship Completeness:`);
    console.log(`   Movies without actors: ${moviesNoActors}`);
    console.log(`   Movies without producers: ${moviesNoProducers}`);

    // Orphan actors/producers
    const [[{ orphanActors }]] = await conn.query(
      'SELECT COUNT(*) AS orphanActors FROM actors a LEFT JOIN movie_actors ma ON ma.actor_id = a.id WHERE ma.actor_id IS NULL'
    );
    const [[{ orphanProducers }]] = await conn.query(
      'SELECT COUNT(*) AS orphanProducers FROM producers p LEFT JOIN movie_producers mp ON mp.producer_id = p.id WHERE mp.producer_id IS NULL'
    );
    
    console.log(`\n🔍 Orphaned Records:`);
    console.log(`   Orphan actors: ${orphanActors}`);
    console.log(`   Orphan producers: ${orphanProducers}`);

    // Subgenre coverage
    const [[{ subgenreCount }]] = await conn.query(
      'SELECT COUNT(*) AS subgenreCount FROM movies WHERE sub_genre LIKE "%Slasher%" OR sub_genre LIKE "%Zombie%" OR sub_genre LIKE "%Ghost%" OR sub_genre LIKE "%Vampire%" OR sub_genre LIKE "%Psychological Horror%"'
    );
    
    console.log(`\n🎬 Subgenre Classification:`);
    console.log(`   Movies with specific horror subgenres: ${subgenreCount} / ${totalMovies} (${((subgenreCount / totalMovies) * 100).toFixed(1)}%)`);

    console.log('\n');
    await conn.end();
  } catch (error) {
    console.error('❌ Audit failed:', error.message);
    process.exit(1);
  }
}

async function listSubgenres() {
  try {
    const result = await db.query(`
      SELECT DISTINCT sub_genre 
      FROM movies 
      WHERE sub_genre IS NOT NULL AND sub_genre != '' 
      ORDER BY sub_genre
    `);
    
    console.log('\n=== All Unique Subgenres in Database ===\n');
    result.forEach((row, index) => {
      console.log(`${index + 1}. ${row.sub_genre}`);
    });
    console.log(`\nTotal: ${result.length} unique subgenre combinations\n`);
  } catch (error) {
    console.error('❌ Failed to list subgenres:', error.message);
    process.exit(1);
  }
}

async function main() {
  const command = process.argv[2] || 'help';

  switch (command) {
    case 'audit':
      await auditDatabase();
      process.exit(0);
    case 'list-genres':
      await listSubgenres();
      process.exit(0);
    default:
      console.log(`
📚 Database Utility Script

Usage: npm run db-utils -- [command]

Commands:
  audit           Run comprehensive database audit report
  list-genres     List all unique subgenres in database
      `);
      process.exit(0);
  }
}

main();
