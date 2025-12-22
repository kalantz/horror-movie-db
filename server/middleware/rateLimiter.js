const rateLimit = require('express-rate-limit');

// General rate limiter for all API requests
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: { error: 'Too many requests, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req, res) => {
    // Skip rate limiting for localhost
    return req.ip === '::1' || req.ip === '127.0.0.1' || req.ip === 'localhost';
  }
});

// Stricter rate limiter for authentication endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each IP to 5 requests per windowMs
  message: { error: 'Too many authentication attempts, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true, // Don't count successful requests
  skip: (req, res) => {
    // Skip rate limiting for localhost
    return req.ip === '::1' || req.ip === '127.0.0.1' || req.ip === 'localhost';
  }
});

// Rate limiter for write operations
const writeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 30, // Limit each IP to 30 write requests per windowMs
  message: { error: 'Too many requests, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req, res) => {
    // Skip rate limiting for localhost
    return req.ip === '::1' || req.ip === '127.0.0.1' || req.ip === 'localhost';
  }
});

module.exports = {
  generalLimiter,
  authLimiter,
  writeLimiter,
};
