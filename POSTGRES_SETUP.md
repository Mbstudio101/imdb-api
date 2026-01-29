# PostgreSQL Database Setup Guide

## Prerequisites

You need PostgreSQL installed on your system.

### macOS (using Homebrew)
```bash
brew install postgresql
brew services start postgresql
```

### Ubuntu/Debian
```bash
sudo apt-get install postgresql postgresql-contrib
sudo systemctl start postgresql
```

### Windows
Download and install from: https://www.postgresql.org/download/windows/

## 1. Create Database and User

```bash
# Connect to PostgreSQL
psql postgres

# Create database
CREATE DATABASE imdb;

# Create user
CREATE USER imdb_user WITH PASSWORD 'your_secure_password';

# Grant permissions
GRANT ALL PRIVILEGES ON DATABASE imdb TO imdb_user;

# Connect to imdb database
\c imdb

# Grant schema permissions
GRANT ALL ON SCHEMA public TO imdb_user;

# Exit
\q
```

## 2. Configure Environment

Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

Edit `.env` with your database credentials:
```
DB_HOST=localhost
DB_PORT=5432
DB_NAME=imdb
DB_USER=imdb_user
DB_PASSWORD=your_secure_password
```

## 3. Install Dependencies

```bash
npm install pg dotenv
```

Update `package.json` scripts:
```json
{
  "scripts": {
    "migrate": "node db/migrate.js",
    "start": "node server-postgres.js",
    "dev": "nodemon server-postgres.js"
  }
}
```

## 4. Run Migration

This loads all IMDB data from TSV files into PostgreSQL:

```bash
npm run migrate
```

**First run will take 10-15 minutes** depending on your machine.

Output will show:
```
🚀 Starting IMDB PostgreSQL Migration
=====================================

Connecting to PostgreSQL...
✓ Connected

Creating database schema...
✓ Schema created

Loading ratings...
Loading titles...
Loading names (people)...
✓ Metadata updated
  Total titles: 12248235
  Total people: 15043175

✅ Migration complete!
```

## 5. Start API Server

```bash
npm start
```

Test it:
```bash
curl http://localhost:3000/api/health
```

## Database Structure

### Tables

- **titles** - Movie/show information
- **ratings** - Average ratings and vote counts
- **names** - Actor/person information
- **principals** - Cast and crew
- **crew** - Directors and writers
- **episodes** - TV episode information
- **akas** - Alternative titles
- **watchlists** - User watchlists (future feature)
- **search_history** - Search tracking (future feature)
- **metadata** - Database statistics

### Performance Indexes

Created automatically:
- `titles.primaryTitle` - Fast search
- `ratings.averageRating` - Sort by rating
- `names.primaryName` - Actor search
- `titles.titleType` - Filter by type
- And many more...

## Backup & Restore

### Backup Database
```bash
pg_dump -U imdb_user imdb > imdb_backup.sql
```

### Restore Database
```bash
psql -U imdb_user imdb < imdb_backup.sql
```

### Backup with data compression
```bash
pg_dump -U imdb_user -F c imdb > imdb_backup.dump
```

### Restore compressed backup
```bash
pg_restore -U imdb_user -d imdb imdb_backup.dump
```

## Update Data

To refresh with new IMDB data:

```bash
# Download new data
bash update-data.sh

# Re-run migration (creates fresh tables)
npm run migrate
```

## Monitoring

### Check database size
```bash
psql -U imdb_user -d imdb -c "SELECT pg_size_pretty(pg_database_size('imdb'));"
```

### Check table sizes
```bash
psql -U imdb_user -d imdb -c "
  SELECT schemaname, tablename, pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
  FROM pg_tables
  ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
"
```

### Check indexes
```bash
psql -U imdb_user -d imdb -c "SELECT * FROM pg_indexes WHERE schemaname='public';"
```

## Troubleshooting

### Connection refused
- Check PostgreSQL is running: `brew services list` (macOS)
- Check credentials in `.env`
- Verify port 5432 is accessible

### Database doesn't exist
```bash
psql -U postgres
CREATE DATABASE imdb;
```

### Permission denied
```bash
psql -U postgres
GRANT ALL PRIVILEGES ON DATABASE imdb TO imdb_user;
```

### Migration hangs
- Check disk space: `df -h`
- Check memory: `top`
- May take 15+ minutes for first run

## Security

For production, use environment variables:
```bash
export DB_PASSWORD=your_secure_password
npm start
```

Or use AWS RDS, Heroku Postgres, or similar managed databases.
