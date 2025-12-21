const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const { generalLimiter } = require('./middleware/rateLimiter');
const moviesRouter = require('./routes/movies');
const usersRouter = require('./routes/users');
const reviewsRouter = require('./routes/reviews');
const watchlistRouter = require('./routes/watchlist');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Apply rate limiting to all API routes
app.use('/api/', generalLimiter);

// API Routes
app.use('/api/movies', moviesRouter);
app.use('/api/users', usersRouter);
app.use('/api/reviews', reviewsRouter);
app.use('/api/watchlist', watchlistRouter);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Horror Movie DB API is running' });
});

// Serve static files from React app in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../client/build')));
  
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../client/build', 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
