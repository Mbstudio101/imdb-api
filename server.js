const express = require('express');
const fs = require('fs');
const readline = require('readline');
const path = require('path');

const app = express();
app.use(express.json());

// In-memory cache for loaded data
const dataCache = {
  titles: {},        // tconst -> title info
  ratings: {},       // tconst -> rating info
  names: {},         // nconst -> name info
  principals: {},    // tconst -> array of principals
  episodes: {},      // tconst -> array of episodes
  akas: {}           // tconst -> array of akas
};

const DATA_DIR = __dirname;

// Load data from TSV files
async function loadTSVData(filename, processor) {
  return new Promise((resolve, reject) => {
    const fileStream = fs.createReadStream(path.join(DATA_DIR, filename));
    const rl = readline.createInterface({
      input: fileStream,
      crlfDelay: Infinity
    });

    let isFirstLine = true;
    let headers = [];
    let count = 0;

    rl.on('line', (line) => {
      if (isFirstLine) {
        headers = line.split('\t');
        isFirstLine = false;
        return;
      }

      const values = line.split('\t');
      const record = {};
      headers.forEach((header, index) => {
        record[header] = values[index] || null;
      });

      processor(record);
      count++;
      if (count % 100000 === 0) {
        console.log(`Loaded ${count} records from ${filename}`);
      }
    });

    rl.on('close', () => {
      console.log(`✓ Loaded ${filename} (${count} records)`);
      resolve();
    });

    rl.on('error', reject);
  });
}

// Initialize data loading
async function initializeData() {
  try {
    console.log('Loading IMDB data...');

    // Load ratings
    await loadTSVData('title.ratings.tsv', (record) => {
      dataCache.ratings[record.tconst] = {
        tconst: record.tconst,
        averageRating: parseFloat(record.averageRating),
        numVotes: parseInt(record.numVotes)
      };
    });

    // Load titles (large file - sampling)
    let titleCount = 0;
    const maxTitles = 500000; // Limit to reduce memory usage
    await loadTSVData('title.basics.tsv', (record) => {
      if (titleCount >= maxTitles) return;
      dataCache.titles[record.tconst] = {
        tconst: record.tconst,
        titleType: record.titleType,
        primaryTitle: record.primaryTitle,
        originalTitle: record.originalTitle,
        isAdult: record.isAdult === '1',
        startYear: record.startYear === '\\N' ? null : parseInt(record.startYear),
        endYear: record.endYear === '\\N' ? null : parseInt(record.endYear),
        runtimeMinutes: record.runtimeMinutes === '\\N' ? null : parseInt(record.runtimeMinutes),
        genres: record.genres === '\\N' ? [] : record.genres.split(',')
      };
      titleCount++;
    });

    // Load names (sampling)
    let nameCount = 0;
    const maxNames = 300000;
    await loadTSVData('name.basics.tsv', (record) => {
      if (nameCount >= maxNames) return;
      dataCache.names[record.nconst] = {
        nconst: record.nconst,
        primaryName: record.primaryName,
        birthYear: record.birthYear === '\\N' ? null : parseInt(record.birthYear),
        deathYear: record.deathYear === '\\N' ? null : parseInt(record.deathYear),
        primaryProfession: record.primaryProfession ? record.primaryProfession.split(',') : []
      };
      nameCount++;
    });

    console.log('✓ Data initialization complete');
  } catch (error) {
    console.error('Error loading data:', error);
  }
}

// API Routes

// Get title by tconst
app.get('/api/title/:tconst', (req, res) => {
  const { tconst } = req.params;
  const title = dataCache.titles[tconst];
  
  if (!title) {
    return res.status(404).json({ error: 'Title not found' });
  }

  const rating = dataCache.ratings[tconst];
  res.json({
    ...title,
    rating
  });
});

// Search titles by name
app.get('/api/search/title', (req, res) => {
  const { query, type, limit = 20 } = req.query;

  if (!query) {
    return res.status(400).json({ error: 'Query parameter required' });
  }

  const searchTerm = query.toLowerCase();
  const results = [];

  for (const [tconst, title] of Object.entries(dataCache.titles)) {
    if (results.length >= parseInt(limit)) break;
    
    if ((!type || title.titleType === type) &&
        (title.primaryTitle.toLowerCase().includes(searchTerm) ||
         title.originalTitle.toLowerCase().includes(searchTerm))) {
      results.push({
        ...title,
        rating: dataCache.ratings[tconst]
      });
    }
  }

  res.json({
    query,
    results: results.slice(0, parseInt(limit))
  });
});

// Get person by nconst
app.get('/api/name/:nconst', (req, res) => {
  const { nconst } = req.params;
  const name = dataCache.names[nconst];
  
  if (!name) {
    return res.status(404).json({ error: 'Person not found' });
  }

  res.json(name);
});

// Search names
app.get('/api/search/name', (req, res) => {
  const { query, limit = 20 } = req.query;

  if (!query) {
    return res.status(400).json({ error: 'Query parameter required' });
  }

  const searchTerm = query.toLowerCase();
  const results = [];

  for (const [nconst, name] of Object.entries(dataCache.names)) {
    if (results.length >= parseInt(limit)) break;
    
    if (name.primaryName.toLowerCase().includes(searchTerm)) {
      results.push(name);
    }
  }

  res.json({
    query,
    results: results.slice(0, parseInt(limit))
  });
});

// Get movies
app.get('/api/titles/movies', (req, res) => {
  const { limit = 100, minRating = 0 } = req.query;
  const results = [];

  for (const [tconst, title] of Object.entries(dataCache.titles)) {
    if (results.length >= parseInt(limit)) break;
    
    if (title.titleType === 'movie') {
      const rating = dataCache.ratings[tconst];
      if (rating && rating.averageRating >= parseFloat(minRating)) {
        results.push({
          ...title,
          rating
        });
      }
    }
  }

  res.json({
    type: 'movies',
    count: results.length,
    results
  });
});

// Get TV shows
app.get('/api/titles/tvshows', (req, res) => {
  const { limit = 100, minRating = 0 } = req.query;
  const results = [];

  for (const [tconst, title] of Object.entries(dataCache.titles)) {
    if (results.length >= parseInt(limit)) break;
    
    if (title.titleType === 'tvSeries') {
      const rating = dataCache.ratings[tconst];
      if (rating && rating.averageRating >= parseFloat(minRating)) {
        results.push({
          ...title,
          rating
        });
      }
    }
  }

  res.json({
    type: 'tvShows',
    count: results.length,
    results
  });
});

// Get titles by genre
app.get('/api/titles/genre/:genre', (req, res) => {
  const { genre } = req.params;
  const { limit = 100, minRating = 0 } = req.query;
  const results = [];

  for (const [tconst, title] of Object.entries(dataCache.titles)) {
    if (results.length >= parseInt(limit)) break;
    
    if (title.genres.includes(genre)) {
      const rating = dataCache.ratings[tconst];
      if (rating && rating.averageRating >= parseFloat(minRating)) {
        results.push({
          ...title,
          rating
        });
      }
    }
  }

  res.json({
    genre,
    count: results.length,
    results: results.slice(0, parseInt(limit))
  });
});

// Get top rated titles
app.get('/api/titles/top-rated', (req, res) => {
  const { limit = 50, minVotes = 1000 } = req.query;
  const results = [];

  for (const [tconst, title] of Object.entries(dataCache.titles)) {
    const rating = dataCache.ratings[tconst];
    if (rating && rating.numVotes >= parseInt(minVotes)) {
      results.push({
        ...title,
        rating
      });
    }
  }

  results.sort((a, b) => b.rating.averageRating - a.rating.averageRating);

  res.json({
    type: 'topRated',
    count: results.slice(0, parseInt(limit)).length,
    results: results.slice(0, parseInt(limit))
  });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    titlesLoaded: Object.keys(dataCache.titles).length,
    ratingsLoaded: Object.keys(dataCache.ratings).length,
    namesLoaded: Object.keys(dataCache.names).length
  });
});

const PORT = process.env.PORT || 3000;

// Start server after data initialization
initializeData().then(() => {
  app.listen(PORT, () => {
    console.log(`\n✓ Server running on http://localhost:${PORT}`);
    console.log('\nAvailable endpoints:');
    console.log('  GET /api/health');
    console.log('  GET /api/title/:tconst');
    console.log('  GET /api/search/title?query=<search>&type=<movie|tvSeries>&limit=20');
    console.log('  GET /api/titles/movies?limit=100&minRating=0');
    console.log('  GET /api/titles/tvshows?limit=100&minRating=0');
    console.log('  GET /api/titles/genre/:genre?limit=100&minRating=0');
    console.log('  GET /api/titles/top-rated?limit=50&minVotes=1000');
    console.log('  GET /api/name/:nconst');
    console.log('  GET /api/search/name?query=<search>&limit=20');
  });
});
