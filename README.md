# Horror Movie Database 🎬

A comprehensive full-stack application for horror movie enthusiasts to discover, search, filter, and review horror movies. Built with Node.js, Express, MySQL, and React.

## Features

### 🔍 Search & Filter
- Search movies by title or plot
- Filter by sub-genre (Slasher, Supernatural, Psychological Horror, etc.)
- Filter by director, actors, producers, and production companies
- Filter by release date range
- Sort results by title, release date, or director

### 👤 User Features
- User authentication (register/login) with JWT tokens
- Personal watchlist management
- Mark movies as watched/unwatched
- Rate movies (1-10 scale)
- Write and read movie reviews

### 🔒 Security Features
- Password hashing with bcrypt
- JWT-based authentication
- Rate limiting to prevent abuse:
  - General API: 100 requests per 15 minutes
  - Authentication: 5 attempts per 15 minutes
  - Write operations: 30 requests per 15 minutes

### 🎥 Movie Information
- Comprehensive movie details including:
  - Title, release date, runtime
  - Director, cast, and production companies
  - Plot synopsis
  - Sub-genres
  - User ratings and reviews

### 📱 Responsive Design
- Mobile-friendly web interface
- Works seamlessly across all devices

## Tech Stack

### Backend
- **Node.js** with Express.js
- **MySQL** database (via `mysql2`)
- **JWT** for authentication
- **bcryptjs** for password hashing

### Frontend
- **React** 18
- **React Router** for navigation
- **Axios** for API calls
- **Context API** for state management

## Installation

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Setup Instructions (MySQL)

1. **Clone the repository**
   ```bash
   git clone https://github.com/kalantz/horror-movie-db.git
   cd horror-movie-db
   ```

2. **Install backend dependencies**
   ```bash
   npm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd client
   npm install
   cd ..
   ```

4. **Set up environment variables**
   Create a `.env` file in the project root:
   ```
   PORT=5000
   JWT_SECRET=your_secure_secret_key_here
   MYSQL_HOST=localhost
   MYSQL_USER=root
   MYSQL_PASSWORD=your_mysql_password
   MYSQL_DATABASE=horror_movieDB
   TMDB_API_KEY=your_tmdb_api_key
   ```

5. **Initialize the database schema**
   ```bash
   npm run init-db
   ```
   This will create the MySQL schema `horror_movieDB` and tables.

6. **Import movies (TMDb discovery)**
   IMDb does not provide a free bulk import API. This project uses TMDb to discover horror movies and import details.
   ```bash
   npm run import-imdb
   ```
   This will populate movies, actors, and producers.

6. **Start the application**
   
   For development (runs both backend and frontend):
   ```bash
   npm run dev
   ```
   
   Or run separately:
   ```bash
   # Terminal 1 - Backend
   npm run server
   
   # Terminal 2 - Frontend
   npm run client
   ```

7. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## API Endpoints

### Movies
- `GET /api/movies` - Get all movies (with optional filters)
- `GET /api/movies/:id` - Get movie details
- `POST /api/movies` - Create a new movie
- `PUT /api/movies/:id` - Update a movie
- `DELETE /api/movies/:id` - Delete a movie
- `GET /api/movies/filters/sub-genres` - Get all sub-genres

### Users
- `POST /api/users/register` - Register a new user
- `POST /api/users/login` - Login
- `GET /api/users/me` - Get current user profile (requires auth)

### Reviews
- `GET /api/reviews/movie/:movieId` - Get reviews for a movie
- `GET /api/reviews/user/:userId` - Get reviews by a user
- `POST /api/reviews` - Create/update a review (requires auth)
- `DELETE /api/reviews/:id` - Delete a review (requires auth)

### Watchlist
- `GET /api/watchlist` - Get user's watchlist (requires auth)
- `POST /api/watchlist` - Add movie to watchlist (requires auth)
- `PUT /api/watchlist/:movieId` - Update watch status (requires auth)
- `DELETE /api/watchlist/:movieId` - Remove from watchlist (requires auth)

## Database Schema

The application uses MySQL with the following main tables:
- **users** - User accounts
- **movies** - Movie information
- **actors** - Actor names
- **producers** - Production companies and producers
- **movie_actors** - Many-to-many relationship between movies and actors
- **movie_producers** - Many-to-many relationship between movies and producers
- **watchlist** - User watchlists with watch status
- **reviews** - User reviews and ratings

## Sample Data

The database comes pre-populated with 10 classic and modern horror films:
- The Exorcist (1973)
- Halloween (1978)
- The Shining (1980)
- A Nightmare on Elm Street (1984)
- And more...

## Usage

1. **Browse Movies**: Visit the homepage to see all available horror movies
2. **Search & Filter**: Use the search bar and filters to find specific movies
3. **View Details**: Click on any movie to see full details, cast, and reviews
4. **Register/Login**: Create an account to unlock user features
5. **Add to Watchlist**: Save movies you want to watch
6. **Mark as Watched**: Keep track of movies you've seen
7. **Rate & Review**: Share your thoughts on movies you've watched

## Development

### Project Structure
```
horror-movie-db/
├── server/                 # Backend code
│   ├── routes/            # API routes
│   ├── models/            # Database models
│   ├── middleware/        # Express middleware
│   ├── scripts/           # Utility scripts
│   └── index.js           # Server entry point
├── client/                # Frontend code
│   ├── public/            # Static files
│   └── src/
│       ├── components/    # React components
│       ├── pages/         # Page components
│       ├── context/       # Context providers
│       ├── services/      # API services
│       └── App.js         # Main app component
├── server/models/         # MySQL connector & schema
├── package.json           # Backend dependencies
└── README.md
```

### Adding New Movies

You can add movies through the API or directly via the database. Use the POST `/api/movies` endpoint with the following format:

```json
{
  "title": "Movie Title",
  "release_date": "YYYY-MM-DD",
  "sub_genre": "Genre1, Genre2",
  "director": "Director Name",
  "plot": "Movie plot description",
  "runtime": 120,
  "country": "USA",
  "language": "English",
  "actors": [
    { "name": "Actor Name", "character_name": "Character" }
  ],
  "producers": [
    { "name": "Studio Name", "type": "company" }
  ]
}
```

## Production Deployment

To build for production:

1. Build the React frontend:
   ```bash
   cd client
   npm run build
   cd ..
   ```

2. Set `NODE_ENV=production` in your environment

3. Start the server:
   ```bash
   npm start
   ```

The Express server will serve the built React app.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - feel free to use this project for your own purposes.

## Future Enhancements

- Integration with external movie APIs (TMDB, OMDB) for automatic movie data
- Advanced search with full-text search capabilities
- User profiles with favorite genres and statistics
- Social features (follow users, share reviews)
- Movie recommendations based on user preferences
- Export watchlist functionality
- Dark/light theme toggle
- Multi-language support

## Support

For issues or questions, please open an issue on GitHub.
