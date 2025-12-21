# Deployment Guide - Horror Movie DB

This guide covers different deployment options for the Horror Movie DB application.

## Prerequisites

- Node.js 14+ installed
- Git installed
- Database file or ability to initialize database

## Local Development Deployment

### 1. Clone and Setup

```bash
git clone https://github.com/kalantz/horror-movie-db.git
cd horror-movie-db

# Install backend dependencies
npm install

# Install frontend dependencies
cd client
npm install
cd ..

# Setup environment variables
cp .env.example .env
# Edit .env with your values
```

### 2. Initialize Database

```bash
npm run init-db
```

This creates the SQLite database and populates it with sample horror movies.

### 3. Run in Development Mode

```bash
# Option 1: Run both backend and frontend concurrently
npm run dev

# Option 2: Run separately
# Terminal 1 - Backend
npm run server

# Terminal 2 - Frontend
cd client
npm start
```

Access the application at `http://localhost:3000`

---

## Production Deployment

### Option 1: Traditional Server Deployment

#### 1. Prepare the Application

```bash
# Build frontend
cd client
npm run build
cd ..

# Set production environment
export NODE_ENV=production
export PORT=5000
export JWT_SECRET=your_very_secure_secret_key
```

#### 2. Start the Server

```bash
npm start
```

The server will serve the built React app and API endpoints on port 5000.

#### 3. Use Process Manager (Recommended)

Install PM2 for production process management:

```bash
npm install -g pm2

# Start the application
pm2 start server/index.js --name horror-movie-db

# Save the PM2 process list
pm2 save

# Setup PM2 to start on system boot
pm2 startup
```

Common PM2 commands:
```bash
pm2 status           # View status
pm2 logs             # View logs
pm2 restart horror-movie-db
pm2 stop horror-movie-db
```

---

### Option 2: Docker Deployment

#### 1. Create Dockerfile

```dockerfile
# Dockerfile
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY client/package*.json ./client/

# Install dependencies
RUN npm install
RUN cd client && npm install

# Copy application files
COPY . .

# Build frontend
RUN cd client && npm run build

# Initialize database
RUN npm run init-db

# Expose port
EXPOSE 5000

# Set environment to production
ENV NODE_ENV=production

# Start application
CMD ["npm", "start"]
```

#### 2. Build and Run Docker Container

```bash
# Build image
docker build -t horror-movie-db .

# Run container
docker run -d \
  --name horror-movie-db \
  -p 5000:5000 \
  -e JWT_SECRET=your_secret_key \
  -v $(pwd)/database:/app/database \
  horror-movie-db
```

#### 3. Using Docker Compose

Create `docker-compose.yml`:

```yaml
version: '3.8'
services:
  app:
    build: .
    ports:
      - "5000:5000"
    environment:
      - NODE_ENV=production
      - JWT_SECRET=your_secret_key
      - DATABASE_PATH=/app/database/horror_movies.db
    volumes:
      - ./database:/app/database
    restart: unless-stopped
```

Run with:
```bash
docker-compose up -d
```

---

### Option 3: Cloud Platform Deployment

#### Heroku

1. Create a `Procfile`:
```
web: npm start
```

2. Add build scripts to root `package.json`:
```json
{
  "scripts": {
    "heroku-postbuild": "cd client && npm install && npm run build"
  }
}
```

3. Deploy:
```bash
heroku create your-app-name
heroku config:set JWT_SECRET=your_secret_key
git push heroku main
```

#### AWS EC2

1. Launch an EC2 instance (Ubuntu recommended)
2. SSH into the instance
3. Install Node.js and npm
4. Clone the repository
5. Follow the Traditional Server Deployment steps
6. Configure security group to allow traffic on port 5000
7. Optional: Setup Nginx as reverse proxy

#### Vercel/Netlify (Frontend only)

For static hosting of the frontend:

1. Build the React app:
```bash
cd client
npm run build
```

2. Deploy the `build` folder to Vercel or Netlify

3. Update API base URL in `client/src/services/api.js`:
```javascript
const API_BASE_URL = process.env.REACT_APP_API_URL || 'https://your-backend-api.com/api';
```

4. Deploy backend separately (EC2, DigitalOcean, etc.)

---

## Database Management

### Backup Database

```bash
# Copy the SQLite database file
cp database/horror_movies.db database/backup_$(date +%Y%m%d).db
```

### Reset Database

```bash
# Delete existing database
rm database/horror_movies.db

# Reinitialize
npm run init-db
```

### Add Production Data

To populate with real data instead of samples, modify `server/scripts/initDb.js` or use the API endpoints to add movies programmatically.

---

## Environment Variables

Required environment variables:

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `PORT` | Server port | 5000 | No |
| `JWT_SECRET` | Secret key for JWT tokens | - | Yes (production) |
| `DATABASE_PATH` | Path to SQLite database | ./database/horror_movies.db | No |
| `NODE_ENV` | Environment (development/production) | development | No |

---

## Reverse Proxy Setup (Nginx)

For production, use Nginx as a reverse proxy:

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

---

## SSL/HTTPS Setup

Use Certbot for free SSL certificates:

```bash
# Install Certbot
sudo apt-get install certbot python3-certbot-nginx

# Get certificate
sudo certbot --nginx -d yourdomain.com
```

---

## Monitoring and Logging

### Application Logs

```bash
# With PM2
pm2 logs horror-movie-db

# With Docker
docker logs -f horror-movie-db
```

### Health Checks

Setup monitoring to check the health endpoint:
```bash
curl http://localhost:5000/api/health
```

---

## Security Checklist

- [ ] Change default JWT_SECRET to a strong, random value
- [ ] Enable HTTPS in production
- [ ] Set up CORS properly for your domain
- [ ] Regularly backup the database
- [ ] Keep dependencies updated (`npm audit`)
- [ ] Use environment variables for sensitive data
- [ ] Implement rate limiting (consider adding express-rate-limit)
- [ ] Setup firewall rules
- [ ] Regular security audits

---

## Scaling Considerations

For high-traffic scenarios:

1. **Database**: Migrate from SQLite to PostgreSQL or MySQL
2. **Caching**: Add Redis for caching frequently accessed data
3. **Load Balancing**: Use multiple instances behind a load balancer
4. **CDN**: Serve static assets through a CDN
5. **Search**: Implement Elasticsearch for advanced search

---

## Troubleshooting

### Port Already in Use
```bash
# Find process using port 5000
lsof -i :5000
# Kill the process
kill -9 <PID>
```

### Database Locked Error
- Ensure only one instance is accessing the database
- Consider migrating to PostgreSQL for concurrent access

### Build Fails
```bash
# Clear npm cache
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

---

## Support

For deployment issues or questions:
- Check the GitHub repository issues
- Review the API documentation (API_DOCS.md)
- Ensure all environment variables are set correctly
