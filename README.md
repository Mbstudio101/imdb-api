# IMDB API Server

A Node.js Express API server for querying IMDB movies and TV shows data.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Make sure all IMDB TSV files are in the same directory:
   - `title.basics.tsv`
   - `title.ratings.tsv`
   - `title.akas.tsv`
   - `title.crew.tsv`
   - `title.episode.tsv`
   - `title.principals.tsv`
   - `name.basics.tsv`

3. Start the server:
   ```bash
   npm start
   ```

The server will load data on startup and listen on `http://localhost:3000`

## API Endpoints

### Health Check
- `GET /api/health` - Server status and data load counts

### Titles
- `GET /api/title/:tconst` - Get a specific title by ID
- `GET /api/search/title?query=<search>&type=<movie|tvSeries>&limit=20` - Search titles
- `GET /api/titles/movies?limit=100&minRating=0` - Get movies
- `GET /api/titles/tvshows?limit=100&minRating=0` - Get TV shows
- `GET /api/titles/genre/:genre?limit=100&minRating=0` - Get titles by genre
- `GET /api/titles/top-rated?limit=50&minVotes=1000` - Get top-rated titles

### Names (People)
- `GET /api/name/:nconst` - Get a specific person by ID
- `GET /api/search/name?query=<search>&limit=20` - Search for people

## Example Requests

```bash
# Search for movies
curl "http://localhost:3000/api/search/title?query=Inception&type=movie"

# Get top-rated movies
curl "http://localhost:3000/api/titles/top-rated?limit=10&minVotes=50000"

# Get all movies
curl "http://localhost:3000/api/titles/movies?limit=50"

# Search for an actor
curl "http://localhost:3000/api/search/name?query=Leonardo%20DiCaprio"

# Get a specific title
curl "http://localhost:3000/api/title/tt0468569"
```

## Notes

- The server loads data into memory on startup. Large datasets are sampled to avoid excessive memory usage.
- By default: 500,000 titles and 300,000 people are cached
- All searches are case-insensitive
