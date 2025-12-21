# Horror Movie DB - API Documentation

Base URL: `http://localhost:5000/api`

## Authentication

Most endpoints require authentication via JWT token. Include the token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

## Endpoints

### Health Check

#### GET /health
Check if the API is running.

**Response:**
```json
{
  "status": "ok",
  "message": "Horror Movie DB API is running"
}
```

---

## Movies

### GET /movies
Get all movies with optional filters.

**Query Parameters:**
- `search` (string): Search by title or plot
- `sub_genre` (string): Filter by sub-genre
- `director` (string): Filter by director name
- `actor` (string): Filter by actor name
- `producer` (string): Filter by producer/production company
- `year_from` (number): Filter movies from this year
- `year_to` (number): Filter movies up to this year
- `sort_by` (string): Sort field (title, release_date, director, created_at)
- `order` (string): Sort order (ASC, DESC)
- `limit` (number): Number of results (default: 50)
- `offset` (number): Pagination offset (default: 0)

**Example Request:**
```bash
curl "http://localhost:5000/api/movies?sub_genre=Slasher&limit=10"
```

**Response:**
```json
{
  "movies": [
    {
      "id": 1,
      "title": "Halloween",
      "release_date": "1978-10-25",
      "sub_genre": "Slasher",
      "director": "John Carpenter",
      "plot": "...",
      "runtime": 91,
      "country": "USA",
      "language": "English"
    }
  ],
  "count": 1
}
```

---

### GET /movies/:id
Get detailed information about a specific movie.

**Response:**
```json
{
  "id": 1,
  "title": "The Exorcist",
  "release_date": "1973-12-26",
  "sub_genre": "Supernatural, Possession",
  "director": "William Friedkin",
  "plot": "...",
  "runtime": 122,
  "country": "USA",
  "language": "English",
  "actors": [
    {
      "id": 1,
      "name": "Ellen Burstyn",
      "character_name": "Chris MacNeil"
    }
  ],
  "producers": [
    {
      "id": 1,
      "name": "Warner Bros.",
      "type": "company"
    }
  ],
  "avg_rating": "8.5",
  "review_count": 42
}
```

---

### POST /movies
Create a new movie.

**Request Body:**
```json
{
  "title": "Movie Title",
  "release_date": "YYYY-MM-DD",
  "sub_genre": "Genre1, Genre2",
  "director": "Director Name",
  "plot": "Movie plot",
  "runtime": 120,
  "country": "USA",
  "language": "English",
  "actors": [
    {
      "name": "Actor Name",
      "character_name": "Character Name"
    }
  ],
  "producers": [
    {
      "name": "Studio Name",
      "type": "company"
    }
  ]
}
```

**Response:**
```json
{
  "id": 11,
  "message": "Movie created successfully"
}
```

---

### PUT /movies/:id
Update an existing movie.

**Request Body:** (All fields optional)
```json
{
  "title": "Updated Title",
  "director": "Updated Director"
}
```

**Response:**
```json
{
  "message": "Movie updated successfully"
}
```

---

### DELETE /movies/:id
Delete a movie.

**Response:**
```json
{
  "message": "Movie deleted successfully"
}
```

---

### GET /movies/filters/sub-genres
Get list of all unique sub-genres.

**Response:**
```json
{
  "sub_genres": ["Slasher", "Supernatural", "Psychological Horror", ...]
}
```

---

## Users

### POST /users/register
Register a new user.

**Request Body:**
```json
{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "secure_password"
}
```

**Response:**
```json
{
  "message": "User registered successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "username": "johndoe",
    "email": "john@example.com"
  }
}
```

---

### POST /users/login
Login with existing credentials.

**Request Body:**
```json
{
  "username": "johndoe",
  "password": "secure_password"
}
```

**Response:**
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "username": "johndoe",
    "email": "john@example.com"
  }
}
```

---

### GET /users/me
Get current user profile. **Requires authentication.**

**Response:**
```json
{
  "user": {
    "id": 1,
    "username": "johndoe",
    "email": "john@example.com",
    "created_at": "2024-01-01 00:00:00"
  }
}
```

---

## Reviews

### GET /reviews/movie/:movieId
Get all reviews for a specific movie.

**Response:**
```json
{
  "reviews": [
    {
      "id": 1,
      "user_id": 1,
      "movie_id": 1,
      "rating": 9,
      "review_text": "Absolutely terrifying!",
      "username": "johndoe",
      "created_at": "2024-01-01 00:00:00",
      "updated_at": "2024-01-01 00:00:00"
    }
  ]
}
```

---

### GET /reviews/user/:userId
Get all reviews by a specific user.

**Response:**
```json
{
  "reviews": [
    {
      "id": 1,
      "user_id": 1,
      "movie_id": 1,
      "rating": 9,
      "review_text": "Absolutely terrifying!",
      "title": "The Exorcist",
      "poster_url": null,
      "created_at": "2024-01-01 00:00:00",
      "updated_at": "2024-01-01 00:00:00"
    }
  ]
}
```

---

### POST /reviews
Create or update a review. **Requires authentication.**

**Request Body:**
```json
{
  "movie_id": 1,
  "rating": 9,
  "review_text": "Absolutely terrifying!"
}
```

**Response:**
```json
{
  "message": "Review created successfully",
  "id": 1
}
```

---

### DELETE /reviews/:id
Delete a review. **Requires authentication.**

**Response:**
```json
{
  "message": "Review deleted successfully"
}
```

---

## Watchlist

### GET /watchlist
Get current user's watchlist. **Requires authentication.**

**Query Parameters:**
- `watched` (boolean): Filter by watched status (true/false)

**Response:**
```json
{
  "watchlist": [
    {
      "id": 1,
      "user_id": 1,
      "movie_id": 1,
      "watched": 0,
      "added_at": "2024-01-01 00:00:00",
      "title": "The Exorcist",
      "poster_url": null,
      "release_date": "1973-12-26",
      "sub_genre": "Supernatural, Possession",
      "director": "William Friedkin"
    }
  ]
}
```

---

### POST /watchlist
Add a movie to watchlist. **Requires authentication.**

**Request Body:**
```json
{
  "movie_id": 1
}
```

**Response:**
```json
{
  "message": "Movie added to watchlist",
  "id": 1
}
```

---

### PUT /watchlist/:movieId
Update watch status for a movie. **Requires authentication.**

**Request Body:**
```json
{
  "watched": true
}
```

**Response:**
```json
{
  "message": "Watchlist updated successfully"
}
```

---

### DELETE /watchlist/:movieId
Remove a movie from watchlist. **Requires authentication.**

**Response:**
```json
{
  "message": "Movie removed from watchlist"
}
```

---

## Error Responses

All endpoints may return error responses in the following format:

```json
{
  "error": "Error message describing what went wrong"
}
```

Common HTTP status codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict
- `500` - Internal Server Error

---

## Example Usage with curl

### Register and Login
```bash
# Register
curl -X POST http://localhost:5000/api/users/register \
  -H "Content-Type: application/json" \
  -d '{"username":"johndoe","email":"john@example.com","password":"password123"}'

# Login
curl -X POST http://localhost:5000/api/users/login \
  -H "Content-Type: application/json" \
  -d '{"username":"johndoe","password":"password123"}'
```

### Search and Filter Movies
```bash
# Search movies
curl "http://localhost:5000/api/movies?search=halloween"

# Filter by genre
curl "http://localhost:5000/api/movies?sub_genre=Slasher"

# Filter by year range
curl "http://localhost:5000/api/movies?year_from=1970&year_to=1980"

# Combine filters
curl "http://localhost:5000/api/movies?sub_genre=Supernatural&director=Friedkin"
```

### Manage Watchlist
```bash
# Add to watchlist (requires token)
curl -X POST http://localhost:5000/api/watchlist \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"movie_id":1}'

# Get watchlist
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:5000/api/watchlist

# Mark as watched
curl -X PUT http://localhost:5000/api/watchlist/1 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"watched":true}'
```

### Reviews
```bash
# Create a review (requires token)
curl -X POST http://localhost:5000/api/reviews \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"movie_id":1,"rating":9,"review_text":"Amazing horror film!"}'

# Get movie reviews
curl http://localhost:5000/api/reviews/movie/1
```
