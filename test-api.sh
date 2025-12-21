#!/bin/bash

# Horror Movie DB API Test Script
# This script tests the main API endpoints

API_BASE="http://localhost:5000/api"

echo "🎬 Horror Movie DB API Tests"
echo "================================"
echo ""

# Test 1: Health Check
echo "1. Testing Health Endpoint..."
curl -s "${API_BASE}/health" | jq .
echo ""

# Test 2: Get All Movies
echo "2. Testing Get All Movies (first 3)..."
curl -s "${API_BASE}/movies?limit=3" | jq '.movies[] | {id, title, director}'
echo ""

# Test 3: Search Movies
echo "3. Testing Search (query: 'halloween')..."
curl -s "${API_BASE}/movies?search=halloween" | jq '.movies[] | {title, release_date}'
echo ""

# Test 4: Filter by Genre
echo "4. Testing Filter by Sub-Genre (Slasher)..."
curl -s "${API_BASE}/movies?sub_genre=Slasher" | jq '.movies[] | {title, sub_genre}'
echo ""

# Test 5: Get Movie Details
echo "5. Testing Get Movie Details (ID: 1)..."
curl -s "${API_BASE}/movies/1" | jq '{title, director, actors: [.actors[] | .name], avg_rating}'
echo ""

# Test 6: User Registration
echo "6. Testing User Registration..."
REGISTER_RESULT=$(curl -s -X POST "${API_BASE}/users/register" \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"testuser_$(date +%s)\",\"email\":\"test_$(date +%s)@example.com\",\"password\":\"testpass123\"}")
echo "$REGISTER_RESULT" | jq '{message, username: .user.username}'
TOKEN=$(echo "$REGISTER_RESULT" | jq -r '.token')
echo ""

# Test 7: Add to Watchlist (requires auth)
echo "7. Testing Add to Watchlist (requires auth)..."
curl -s -X POST "${API_BASE}/watchlist" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"movie_id":1}' | jq .
echo ""

# Test 8: Get Watchlist
echo "8. Testing Get Watchlist..."
curl -s "${API_BASE}/watchlist" \
  -H "Authorization: Bearer $TOKEN" | jq '.watchlist[] | {title, watched}'
echo ""

# Test 9: Create Review (requires auth)
echo "9. Testing Create Review..."
curl -s -X POST "${API_BASE}/reviews" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"movie_id":1,"rating":9,"review_text":"Absolutely terrifying!"}' | jq .
echo ""

# Test 10: Get Movie Reviews
echo "10. Testing Get Movie Reviews (ID: 1)..."
curl -s "${API_BASE}/reviews/movie/1" | jq '.reviews[] | {username, rating, review_text}'
echo ""

echo "================================"
echo "✅ All tests completed!"
