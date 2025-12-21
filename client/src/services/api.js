import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Add token to requests if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const movieService = {
  getMovies: (params) => api.get('/movies', { params }),
  getMovie: (id) => api.get(`/movies/${id}`),
  createMovie: (data) => api.post('/movies', data),
  updateMovie: (id, data) => api.put(`/movies/${id}`, data),
  deleteMovie: (id) => api.delete(`/movies/${id}`),
  getSubGenres: () => api.get('/movies/filters/sub-genres'),
};

export const userService = {
  register: (data) => api.post('/users/register', data),
  login: (data) => api.post('/users/login', data),
  getProfile: () => api.get('/users/me'),
};

export const reviewService = {
  getMovieReviews: (movieId) => api.get(`/reviews/movie/${movieId}`),
  getUserReviews: (userId) => api.get(`/reviews/user/${userId}`),
  createReview: (data) => api.post('/reviews', data),
  deleteReview: (id) => api.delete(`/reviews/${id}`),
};

export const watchlistService = {
  getWatchlist: (params) => api.get('/watchlist', { params }),
  addToWatchlist: (movieId) => api.post('/watchlist', { movie_id: movieId }),
  updateWatchStatus: (movieId, watched) => api.put(`/watchlist/${movieId}`, { watched }),
  removeFromWatchlist: (movieId) => api.delete(`/watchlist/${movieId}`),
};

export default api;
