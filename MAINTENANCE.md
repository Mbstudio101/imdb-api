# Database Migration Strategy

## Current System
- TSV files loaded into memory on startup
- Works great for ~12M records
- Free, but limited scalability

## Phase 1: Current (TSV Files)
✅ Simple, no database needed
✅ Fast for reads
❌ Memory intensive
❌ Can't search efficiently

## Phase 2: SQLite (Recommended Next Step)
```bash
npm install sqlite3
```

**Benefits:**
- Still local, no external DB
- Can index data for fast searches
- Persistent storage
- Scalable to larger datasets

**Example migration:**
```javascript
// Load TSV once, insert into SQLite
const sqlite3 = require('sqlite3');
const db = new sqlite3.Database('imdb.db');

// Create table
db.run(`CREATE TABLE titles (
  tconst TEXT PRIMARY KEY,
  titleType TEXT,
  primaryTitle TEXT,
  genres TEXT,
  startYear INTEGER,
  averageRating REAL
)`);

// Create indexes for fast searches
db.run(`CREATE INDEX idx_title ON titles(primaryTitle)`);
db.run(`CREATE INDEX idx_year ON titles(startYear)`);
```

## Phase 3: PostgreSQL (For production)
- Scale to multiple servers
- Real-time sync
- User accounts, watchlists
- Deploy to cloud (Heroku, AWS, etc)

## Phase 4: Full Stack
```
Frontend (React) → API Server → PostgreSQL Database
                                ↓
                          IMDB Data (synced weekly)
```

## Update Schedule Recommendations

| Interval | Task |
|----------|------|
| Weekly | Check IMDB for new data |
| Monthly | Update dependencies |
| Quarterly | Full security audit |
| As needed | Bug fixes & new features |

## Rollback Strategy

If something breaks:
```bash
# Restore from backup
cp backups/title.basics.tsv.20240115 title.basics.tsv

# Restart
npm start
```

All backups stored in `/backups/` with timestamps.
