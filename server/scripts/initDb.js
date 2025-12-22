const { initDatabase } = require('../models/schema');

async function initializeDatabase() {
  console.log('Initializing MySQL schema...');
  try {
    await initDatabase();
    console.log('MySQL schema created successfully');
    console.log('Run "npm run import-tmdb" to populate movies from TMDb.');
  } catch (error) {
    console.error('Error initializing MySQL schema:', error);
    process.exitCode = 1;
  }
}

initializeDatabase();
