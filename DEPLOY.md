# 🚀 PostgreSQL Production Deployment Guide

Choose your deployment option below:

## Option 1: Local Development (Recommended First)

```bash
# 1. Install PostgreSQL locally
brew install postgresql

# 2. Start PostgreSQL
brew services start postgresql

# 3. Create database
createdb imdb

# 4. Setup environment
cp .env.example .env
# Edit .env with local credentials

# 5. Install dependencies
npm install

# 6. Run migration
npm run migrate

# 7. Start API
npm start

# 8. Start frontend
cd frontend && npm start
```

Visit: `http://localhost:3001`

---

## Option 2: Docker (Easy Scaling)

### Prerequisites
- Docker & Docker Compose installed

### One Command Startup
```bash
docker-compose up -d
```

This starts:
- PostgreSQL database
- Node.js API server
- React frontend

### Check Status
```bash
docker-compose ps
docker-compose logs -f api
```

### Access
- API: `http://localhost:3000`
- Frontend: `http://localhost:3001`
- Database: `localhost:5432`

### First Time Data Load
```bash
# Enter API container
docker-compose exec api sh

# Run migration
node db/migrate.js

# Exit
exit
```

### Stop
```bash
docker-compose down
```

### Stop and Remove Volumes (Clean slate)
```bash
docker-compose down -v
```

---

## Option 3: Heroku (Cloud Deployment)

### Prerequisites
- Heroku CLI installed
- Free/paid Heroku account

### Step 1: Create Heroku App
```bash
heroku create imdb-api-production
```

### Step 2: Add PostgreSQL
```bash
heroku addons:create heroku-postgresql:hobby-dev
```

### Step 3: Update package.json
```json
{
  "scripts": {
    "start": "node server-postgres.js",
    "migrate": "node db/migrate.js",
    "postinstall": "npm run migrate"
  },
  "engines": {
    "node": "18.x"
  }
}
```

### Step 4: Set Environment
```bash
heroku config:set NODE_ENV=production
```

### Step 5: Deploy
```bash
git push heroku main
```

### Step 6: View Logs
```bash
heroku logs -t
```

### Step 7: View App
```bash
heroku open
```

**URL**: `https://imdb-api-production.herokuapp.com`

---

## Option 4: AWS (EC2 + RDS)

### EC2 Instance Setup

```bash
# 1. Create EC2 instance (Ubuntu 22.04, t2.micro)

# 2. Connect and install Node.js
sudo apt update
sudo apt install -y nodejs npm

# 3. Clone repo
git clone your-repo.git
cd imdb

# 4. Install dependencies
npm install

# 5. Create .env
cp .env.example .env
# Update with RDS credentials

# 6. Run migration (one-time)
npm run migrate

# 7. Start API (use PM2 for persistence)
npm install -g pm2
pm2 start server-postgres.js --name "imdb-api"
pm2 startup
pm2 save
```

### RDS Setup

```bash
# Via AWS Console:
# 1. RDS > Create Database
# 2. PostgreSQL, Free tier
# 3. Database name: imdb
# 4. Master username: imdb_user
# 5. Get connection string
# 6. Add to .env
```

### Access
```
API: http://your-ec2-ip:3000
Database: Your RDS endpoint
```

---

## Option 5: DigitalOcean App Platform

### Step 1: Push to GitHub

```bash
git remote add origin your-github-repo
git push origin main
```

### Step 2: Create App

1. Go to DigitalOcean Dashboard
2. Create > Apps
3. Connect GitHub repository
4. Select main branch

### Step 3: Configure

```yaml
name: imdb-app

services:
  - name: api
    source:
      repo: your-repo
      branch: main
    build_command: npm install
    run_command: npm start
    envs:
      - key: DB_HOST
        value: ${db.HOSTNAME}
      - key: DB_USER
        value: ${db.USERNAME}
      - key: DB_PASSWORD
        value: ${db.PASSWORD}
      - key: DB_NAME
        value: imdb

databases:
  - name: db
    engine: PG
    version: "15"
```

### Step 4: Deploy
Click "Create App" and wait for deployment.

---

## Option 6: Railway

### Step 1: Connect GitHub
1. Go to Railway.app
2. New Project > GitHub Repo

### Step 2: Add Database
```bash
railway add
# Select PostgreSQL
```

### Step 3: Environment Variables
```bash
railway variables
# Add DB connection settings
```

### Step 4: Deploy
```bash
railway up
```

---

## Production Checklist

- [ ] SSL/HTTPS enabled
- [ ] Environment variables set securely
- [ ] Database backups configured
- [ ] Monitoring set up
- [ ] Auto-scaling configured
- [ ] CDN for static assets
- [ ] Logging enabled
- [ ] Rate limiting added
- [ ] Database indexes verified
- [ ] Security headers added

## Database Backup Strategy

### Automated Backups
```bash
# Daily backup to AWS S3
0 2 * * * pg_dump -U imdb_user imdb | gzip | aws s3 cp - s3://my-backups/imdb-$(date +\%Y\%m\%d).sql.gz
```

### Manual Backup
```bash
pg_dump -U imdb_user -h localhost imdb > backup-$(date +%Y%m%d).sql
```

### Restore
```bash
psql -U imdb_user -d imdb < backup-20260128.sql
```

## Monitoring

### Health Checks
```bash
# Monitor API health
curl -i http://your-api/api/health
```

### Database Monitoring
```bash
# Connect to database
psql -U imdb_user -h your-db-host -d imdb

# Check table sizes
SELECT tablename, pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename))
FROM pg_tables
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
```

## Scaling Tips

1. **Add Read Replicas** - For high traffic
2. **Use Connection Pooling** - PgBouncer
3. **Cache Layer** - Redis for frequent queries
4. **Load Balancer** - Multiple API instances
5. **CDN** - Cloudflare for static assets

## Common Issues

### "Cannot connect to database"
```bash
# Check connection string
echo $DATABASE_URL

# Verify database exists
psql -l
```

### "Out of memory"
```bash
# Check query performance
EXPLAIN ANALYZE SELECT...;

# Add missing indexes
```

### "Slow queries"
```bash
# Enable slow query log
SET log_min_duration_statement = 1000;

# Check running queries
SELECT * FROM pg_stat_activity;
```

---

**Choose your deployment option and follow the steps. Docker is recommended for easiest setup!**
