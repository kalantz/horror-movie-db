const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

(async () => {
  try {
    const conn = await mysql.createConnection({
      host: process.env.MYSQL_HOST || 'localhost',
      user: process.env.MYSQL_USER || 'root',
      password: process.env.MYSQL_PASSWORD,
      database: process.env.MYSQL_DATABASE,
    });

    const report = {};

    // Basic counts
    const [[{ totalMovies }]] = await conn.query('SELECT COUNT(*) AS totalMovies FROM movies');
    const [[{ distinctTmdb }]] = await conn.query('SELECT COUNT(DISTINCT tmdb_id) AS distinctTmdb FROM movies WHERE tmdb_id IS NOT NULL');
    const [[{ nullTmdb }]] = await conn.query('SELECT COUNT(*) AS nullTmdb FROM movies WHERE tmdb_id IS NULL');

    report.basic = { totalMovies, distinctTmdb, nullTmdb };

    // Duplicate tmdb_id rows (should be 0 given UNIQUE, but check anyway in case of legacy)
    const [dupTmdbRows] = await conn.query(
      'SELECT tmdb_id, COUNT(*) AS c FROM movies WHERE tmdb_id IS NOT NULL GROUP BY tmdb_id HAVING c > 1 LIMIT 100'
    );
    report.duplicateTmdb = dupTmdbRows;

    // Possible title-release duplicates
    const [dupTitleRelease] = await conn.query(
      'SELECT title, release_date, COUNT(*) AS c FROM movies GROUP BY title, release_date HAVING c > 1 ORDER BY c DESC LIMIT 100'
    );
    report.duplicateTitleRelease = dupTitleRelease;

    // Movies without actors/producers
    const [[{ moviesNoActors }]] = await conn.query(
      'SELECT COUNT(*) AS moviesNoActors FROM movies m LEFT JOIN movie_actors ma ON ma.movie_id = m.id WHERE ma.movie_id IS NULL'
    );
    const [[{ moviesNoProducers }]] = await conn.query(
      'SELECT COUNT(*) AS moviesNoProducers FROM movies m LEFT JOIN movie_producers mp ON mp.movie_id = m.id WHERE mp.movie_id IS NULL'
    );
    report.linkCompleteness = { moviesNoActors, moviesNoProducers };

    // Orphan actors/producers
    const [[{ orphanActors }]] = await conn.query(
      'SELECT COUNT(*) AS orphanActors FROM actors a LEFT JOIN movie_actors ma ON ma.actor_id = a.id WHERE ma.actor_id IS NULL'
    );
    const [[{ orphanProducers }]] = await conn.query(
      'SELECT COUNT(*) AS orphanProducers FROM producers p LEFT JOIN movie_producers mp ON mp.producer_id = p.id WHERE mp.producer_id IS NULL'
    );
    report.orphans = { orphanActors, orphanProducers };

    // Sample duplicate clusters
    const [dupTitleSamples] = await conn.query(
      'SELECT title, release_date FROM movies GROUP BY title, release_date HAVING COUNT(*) > 1 LIMIT 10'
    );
    report.sampleDuplicateTitleRelease = dupTitleSamples;

    // Persist report
    const outPath = path.join(__dirname, '.db_audit_report.json');
    fs.writeFileSync(outPath, JSON.stringify(report, null, 2));
    await conn.end();

    // Console summary
    console.log('DB Audit Summary');
    console.log('- Total movies:', totalMovies);
    console.log('- Distinct tmdb_id:', distinctTmdb);
    console.log('- Null tmdb_id:', nullTmdb);
    console.log('- Duplicate tmdb_id rows:', dupTmdbRows.length);
    console.log('- Duplicate title+release clusters:', dupTitleRelease.length);
    console.log('- Movies without actors:', moviesNoActors);
    console.log('- Movies without producers:', moviesNoProducers);
    console.log('- Orphan actors:', orphanActors);
    console.log('- Orphan producers:', orphanProducers);
    console.log('Report saved to', outPath);
  } catch (e) {
    console.error('Audit failed:', e.message);
    process.exit(1);
  }
})();
