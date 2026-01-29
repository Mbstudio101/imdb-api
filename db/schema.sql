-- PostgreSQL Database Schema for IMDB Application
-- This creates all tables and indexes for production use

-- Titles table (movies, TV shows, etc.)
CREATE TABLE IF NOT EXISTS titles (
  tconst VARCHAR(20) PRIMARY KEY,
  titleType VARCHAR(50) NOT NULL,
  primaryTitle VARCHAR(500) NOT NULL,
  originalTitle VARCHAR(500),
  isAdult BOOLEAN DEFAULT FALSE,
  startYear INTEGER,
  endYear INTEGER,
  runtimeMinutes INTEGER,
  genres VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for fast searches
CREATE INDEX idx_titles_primary_title ON titles (primaryTitle);
CREATE INDEX idx_titles_year ON titles (startYear);
CREATE INDEX idx_titles_type ON titles (titleType);
CREATE INDEX idx_titles_genres ON titles (genres);

-- Ratings table
CREATE TABLE IF NOT EXISTS ratings (
  tconst VARCHAR(20) PRIMARY KEY,
  averageRating DECIMAL(3,1) NOT NULL,
  numVotes INTEGER NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (tconst) REFERENCES titles(tconst) ON DELETE CASCADE
);

-- Create index for rating lookups
CREATE INDEX idx_ratings_average ON ratings (averageRating DESC);
CREATE INDEX idx_ratings_votes ON ratings (numVotes DESC);

-- Names table (actors, directors, producers, etc.)
CREATE TABLE IF NOT EXISTS names (
  nconst VARCHAR(20) PRIMARY KEY,
  primaryName VARCHAR(200) NOT NULL,
  birthYear INTEGER,
  deathYear INTEGER,
  primaryProfession VARCHAR(200),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create index for name searches
CREATE INDEX idx_names_primary_name ON names (primaryName);
CREATE INDEX idx_names_birth_year ON names (birthYear);

-- Principals table (cast, crew, etc.)
CREATE TABLE IF NOT EXISTS principals (
  id SERIAL PRIMARY KEY,
  tconst VARCHAR(20) NOT NULL,
  ordering INTEGER NOT NULL,
  nconst VARCHAR(20) NOT NULL,
  category VARCHAR(50),
  job VARCHAR(200),
  characters VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (tconst) REFERENCES titles(tconst) ON DELETE CASCADE,
  FOREIGN KEY (nconst) REFERENCES names(nconst) ON DELETE CASCADE
);

-- Create indexes for principals
CREATE INDEX idx_principals_tconst ON principals (tconst);
CREATE INDEX idx_principals_nconst ON principals (nconst);

-- Crew table (directors, writers)
CREATE TABLE IF NOT EXISTS crew (
  tconst VARCHAR(20) PRIMARY KEY,
  directors VARCHAR(500),
  writers VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (tconst) REFERENCES titles(tconst) ON DELETE CASCADE
);

-- Episodes table (TV episodes)
CREATE TABLE IF NOT EXISTS episodes (
  tconst VARCHAR(20) PRIMARY KEY,
  parentTconst VARCHAR(20) NOT NULL,
  seasonNumber INTEGER,
  episodeNumber INTEGER,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (tconst) REFERENCES titles(tconst) ON DELETE CASCADE,
  FOREIGN KEY (parentTconst) REFERENCES titles(tconst) ON DELETE CASCADE
);

-- Create index for episodes
CREATE INDEX idx_episodes_parent ON episodes (parentTconst);

-- Alternative titles table (foreign titles)
CREATE TABLE IF NOT EXISTS akas (
  id SERIAL PRIMARY KEY,
  tconst VARCHAR(20) NOT NULL,
  ordering INTEGER NOT NULL,
  title VARCHAR(500) NOT NULL,
  region VARCHAR(10),
  language VARCHAR(10),
  isOriginalTitle BOOLEAN,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (tconst) REFERENCES titles(tconst) ON DELETE CASCADE
);

-- Create index for akas
CREATE INDEX idx_akas_tconst ON akas (tconst);
CREATE INDEX idx_akas_region ON akas (region);

-- Watchlist table (for future user features)
CREATE TABLE IF NOT EXISTS watchlists (
  id SERIAL PRIMARY KEY,
  user_id VARCHAR(50) NOT NULL,
  tconst VARCHAR(20) NOT NULL,
  status VARCHAR(20) DEFAULT 'watching', -- 'watching', 'watched', 'want_to_watch'
  rating INTEGER, -- User's personal rating 1-10
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (tconst) REFERENCES titles(tconst) ON DELETE CASCADE,
  UNIQUE(user_id, tconst)
);

CREATE INDEX idx_watchlist_user ON watchlists (user_id);
CREATE INDEX idx_watchlist_status ON watchlists (status);

-- Search history table
CREATE TABLE IF NOT EXISTS search_history (
  id SERIAL PRIMARY KEY,
  query VARCHAR(500) NOT NULL,
  results_count INTEGER,
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_search_history_query ON search_history (query);

-- Database metadata
CREATE TABLE IF NOT EXISTS metadata (
  key VARCHAR(100) PRIMARY KEY,
  value VARCHAR(500),
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert initial metadata
INSERT INTO metadata (key, value) VALUES 
  ('last_update', CURRENT_TIMESTAMP::TEXT),
  ('total_titles', '0'),
  ('total_people', '0')
ON CONFLICT (key) DO UPDATE SET updated_at = CURRENT_TIMESTAMP;

-- Grant permissions (uncomment and modify for your user)
-- GRANT SELECT ON ALL TABLES IN SCHEMA public TO imdb_user;
-- GRANT INSERT, UPDATE ON watchlists TO imdb_user;
