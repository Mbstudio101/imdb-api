const express = require('express');
const { Pool } = require('pg');
require('dotenv').config();

const app = express();
app.use(express.json());

// PostgreSQL connection pool
const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD,
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'imdb',
  max: 20, // Maximum number of connections
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

pool.on('error', (err) => {
  console.error('Unexpected error on idle client', err);
});

// Health check
app.get('/api/health', async (req, res) => {
  try {
    const result = await pool.query('SELECT COUNT(*) FROM titles');
    const metadata = await pool.query('SELECT * FROM metadata WHERE key IN ($1, $2)', ['total_titles', 'total_people']);
    
    const stats = {};
    metadata.rows.forEach(row => {
      stats[row.key] = row.value;
    });

    res.json({
      status: 'ok',
      database: 'PostgreSQL',
      titleCount: result.rows[0].count,
      ...stats,
      uptime: process.uptime()
    });
  } catch (error) {
    res.status(500).json({ 
      status: 'error', 
      message: error.message 
    });
  }
});

// Get title by ID
app.get('/api/title/:tconst', async (req, res) => {
  try {
    const { tconst } = req.params;
    
    const titleResult = await pool.query(
      'SELECT * FROM titles WHERE tconst = $1',
      [tconst]
    );

    if (titleResult.rows.length === 0) {
      return res.status(404).json({ error: 'Title not found' });
    }

    const title = titleResult.rows[0];

    const ratingResult = await pool.query(
      'SELECT * FROM ratings WHERE tconst = $1',
      [tconst]
    );

    const rating = ratingResult.rows[0] || null;

    res.json({
      ...title,
      rating
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Search titles
app.get('/api/search/title', async (req, res) => {
  try {
    const { query, type, limit = 20 } = req.query;

    if (!query) {
      return res.status(400).json({ error: 'Query parameter required' });
    }

    const searchTerm = `%${query}%`;
    const typeFilter = type ? `AND titleType = $3` : '';
    const params = type ? [searchTerm, parseInt(limit), type] : [searchTerm, parseInt(limit)];

    const result = await pool.query(
      `SELECT t.*, r.averageRating, r.numVotes 
       FROM titles t 
       LEFT JOIN ratings r ON t.tconst = r.tconst 
       WHERE (t.primaryTitle ILIKE $1 OR t.originalTitle ILIKE $1) ${typeFilter}
       LIMIT $2`,
      params
    );

    res.json({
      query,
      results: result.rows
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get movies
app.get('/api/titles/movies', async (req, res) => {
  try {
    const { limit = 100, minRating = 0 } = req.query;

    const result = await pool.query(
      `SELECT t.*, r.averageRating, r.numVotes 
       FROM titles t 
       LEFT JOIN ratings r ON t.tconst = r.tconst 
       WHERE t.titleType = 'movie' 
       AND (r.averageRating >= $1 OR r.averageRating IS NULL)
       ORDER BY r.averageRating DESC NULLS LAST
       LIMIT $2`,
      [parseFloat(minRating), parseInt(limit)]
    );

    res.json({
      type: 'movies',
      count: result.rows.length,
      results: result.rows
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get TV shows
app.get('/api/titles/tvshows', async (req, res) => {
  try {
    const { limit = 100, minRating = 0 } = req.query;

    const result = await pool.query(
      `SELECT t.*, r.averageRating, r.numVotes 
       FROM titles t 
       LEFT JOIN ratings r ON t.tconst = r.tconst 
       WHERE t.titleType = 'tvSeries' 
       AND (r.averageRating >= $1 OR r.averageRating IS NULL)
       ORDER BY r.averageRating DESC NULLS LAST
       LIMIT $2`,
      [parseFloat(minRating), parseInt(limit)]
    );

    res.json({
      type: 'tvShows',
      count: result.rows.length,
      results: result.rows
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get by genre
app.get('/api/titles/genre/:genre', async (req, res) => {
  try {
    const { genre } = req.params;
    const { limit = 100, minRating = 0 } = req.query;

    const result = await pool.query(
      `SELECT t.*, r.averageRating, r.numVotes 
       FROM titles t 
       LEFT JOIN ratings r ON t.tconst = r.tconst 
       WHERE t.genres LIKE $1
       AND (r.averageRating >= $2 OR r.averageRating IS NULL)
       ORDER BY r.averageRating DESC NULLS LAST
       LIMIT $3`,
      [`%${genre}%`, parseFloat(minRating), parseInt(limit)]
    );

    res.json({
      genre,
      count: result.rows.length,
      results: result.rows
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get top rated
app.get('/api/titles/top-rated', async (req, res) => {
  try {
    const { limit = 50, minVotes = 1000 } = req.query;

    const result = await pool.query(
      `SELECT t.*, r.averageRating, r.numVotes 
       FROM titles t 
       JOIN ratings r ON t.tconst = r.tconst 
       WHERE r.numVotes >= $1
       ORDER BY r.averageRating DESC, r.numVotes DESC
       LIMIT $2`,
      [parseInt(minVotes), parseInt(limit)]
    );

    res.json({
      type: 'topRated',
      count: result.rows.length,
      results: result.rows
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Search people/actors
app.get('/api/search/name', async (req, res) => {
  try {
    const { query, limit = 20 } = req.query;

    if (!query) {
      return res.status(400).json({ error: 'Query parameter required' });
    }

    const searchTerm = `%${query}%`;

    const result = await pool.query(
      `SELECT * FROM names 
       WHERE primaryName ILIKE $1
       LIMIT $2`,
      [searchTerm, parseInt(limit)]
    );

    res.json({
      query,
      results: result.rows
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get person by ID
app.get('/api/name/:nconst', async (req, res) => {
  try {
    const { nconst } = req.params;

    const result = await pool.query(
      'SELECT * FROM names WHERE nconst = $1',
      [nconst]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Person not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, closing connections...');
  await pool.end();
  process.exit(0);
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`\n✓ PostgreSQL API Server running on http://localhost:${PORT}`);
  console.log('Database:', process.env.DB_NAME || 'imdb');
  console.log('Host:', process.env.DB_HOST || 'localhost');
  console.log('\nAPI Endpoints:');
  console.log('  GET /api/health');
  console.log('  GET /api/title/:tconst');
  console.log('  GET /api/search/title?query=<search>&type=<movie|tvSeries>&limit=20');
  console.log('  GET /api/titles/movies?limit=100&minRating=0');
  console.log('  GET /api/titles/tvshows?limit=100&minRating=0');
  console.log('  GET /api/titles/genre/:genre?limit=100&minRating=0');
  console.log('  GET /api/titles/top-rated?limit=50&minVotes=1000');
  console.log('  GET /api/name/:nconst');
  console.log('  GET /api/search/name?query=<search>&limit=20\n');
});
