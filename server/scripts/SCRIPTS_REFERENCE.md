# Horror Movie Database - Script Management

## Active Scripts

### Core Database Scripts

#### `initDb.js`
Initializes the horror movie database schema. Creates all required tables and relationships.
```bash
npm run init-db
```

#### `dbUtils.js` (Consolidated)
Multi-purpose database utility combining previous `auditDb.js` and `listSubgenres.js`.
```bash
npm run db-utils -- audit           # Run comprehensive database audit
npm run db-utils -- list-genres     # List all unique subgenre combinations
```

### Movie Classification Scripts

#### `classifyHorrorSubgenres.js`
Classifies all movies with 73 specific horror subgenres using title and plot analysis.
```bash
npm run classify-subgenres          # Classify all movies
npm run classify-subgenres -- --test # Test mode: classify 1000 most recent movies
```

#### `classifySkipped.js`
Fallback classification for movies that didn't match specific horror subgenres. Uses broader patterns and genre-based inference.
```bash
npm run classify-skipped
```

### Monthly Maintenance

#### `monthlyUpdate.js`
Fetches new horror movies from TMDb (last 60 days), enriches metadata, and automatically classifies them with horror subgenres.
```bash
npm run monthly-update
```

## Removed/Consolidated

### Removed Obsolete Log Files
The following one-time migration log files were deleted (no longer needed):
- `.db_audit_report.json`
- `.deleted_duplicate_ids.json`
- `.duplicate_title_clusters.json`
- `.tmdb_backfill_*.json` (all backfill-related logs)
- `.tmdb_import_*.json` (all import-related logs)
- `.tmdb_skipped_vs_db_report.json`
- `.tmdb_unmatched_*.json` (all unmatched records)

### Consolidated Scripts
- ❌ `auditDb.js` → ✅ `dbUtils.js -- audit`
- ❌ `listSubgenres.js` → ✅ `dbUtils.js -- list-genres`

These scripts handled one-time data migration and import tasks and are no longer needed.

## Workflow Summary

### Initial Setup (One-time)
```bash
npm run init-db                    # Create database schema
npm run classify-subgenres         # Classify all movies with horror subgenres
npm run classify-skipped           # Add fallback classifications for remaining movies
```

### Ongoing Maintenance (Monthly)
```bash
npm run monthly-update             # Fetch and classify new horror movies
npm run db-utils -- audit         # Occasionally check database health
```

### Utilities
```bash
npm run db-utils -- list-genres   # View all subgenre combinations
```

## Database Statistics

- **Total Movies:** 61,939
- **With Specific Horror Subgenres:** 61,938 (99.998%)
- **Unique Subgenres:** 73 specific horror categories
- **Monthly Growth:** ~20-30 new movies per month via TMDb

## Notes

- All new movies are automatically classified with horror subgenres
- The classification system uses keyword and pattern matching
- Fallback classification ensures 100% coverage for edge cases
- Monthly updates run automatically or via `npm run monthly-update`
