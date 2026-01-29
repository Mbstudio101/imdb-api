# 🚀 Deploy to GitHub

Your IMDB project is now ready to push to GitHub! Here's how to do it.

## Step 1: Create a GitHub Repository

1. **Go to GitHub**: https://github.com/new
2. **Repository Name**: `imdb-api` (or your preferred name)
3. **Description**: "IMDB API & React Frontend with PostgreSQL - Production Ready"
4. **Visibility**: Choose `Public` (or `Private` if preferred)
5. **Do NOT initialize** with README, .gitignore, or license (we already have these)
6. **Click "Create repository"**

## Step 2: Push to GitHub

Copy your repository URL from GitHub (looks like `https://github.com/YOUR-USERNAME/imdb-api.git`)

Then run these commands:

```bash
cd /Users/marvens/Desktop/imdb

# Add the remote repository
git remote add origin https://github.com/YOUR-USERNAME/imdb-api.git

# Rename main branch if needed (GitHub uses 'main' by default)
git branch -M main

# Push your code
git push -u origin main
```

### Using SSH (Optional - More Secure)

If you have SSH keys configured:

```bash
git remote add origin git@github.com:YOUR-USERNAME/imdb-api.git
git branch -M main
git push -u origin main
```

## Step 3: Verify on GitHub

Visit `https://github.com/YOUR-USERNAME/imdb-api` - you should see:
- ✅ All your code files
- ✅ Documentation (README, POSTGRES_READY, etc.)
- ✅ Docker configuration
- ✅ Database schema and migration scripts
- ✅ Frontend React app
- ✅ .gitignore protecting sensitive files

## Step 4: Add GitHub Secrets (For CI/CD)

If you plan to use GitHub Actions for deployment, add secrets:

1. Go to **Settings → Secrets and variables → Actions**
2. Add these secrets:
   - `DB_HOST`: Your PostgreSQL host
   - `DB_PORT`: 5432
   - `DB_NAME`: imdb
   - `DB_USER`: imdb_user
   - `DB_PASSWORD`: Your secure password
   - `NODE_ENV`: production

## Next Steps

### Share with Others
```bash
# Anyone can now clone your project
git clone https://github.com/YOUR-USERNAME/imdb-api.git
```

### Set Up Continuous Deployment (Optional)

Create `.github/workflows/deploy.yml` to auto-deploy when you push code.

Example workflow for Heroku:

```yaml
name: Deploy to Heroku

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Deploy to Heroku
        uses: akhileshns/heroku-deploy@v3.12.12
        with:
          heroku_api_key: ${{secrets.HEROKU_API_KEY}}
          heroku_app_name: "your-app-name"
          heroku_email: "your-email@example.com"
```

### Deploying to Production

Once on GitHub, deploy using:

**Option A: Heroku**
```bash
heroku login
heroku create your-app-name
git push heroku main
```

**Option B: Docker Hub → Cloud Service**
```bash
# Build and push Docker image
docker build -t your-username/imdb-api:latest .
docker push your-username/imdb-api:latest

# Deploy to AWS/DigitalOcean/etc from Docker Hub
```

**Option C: GitHub Pages (Frontend Only)**
```bash
cd frontend
npm run build
gh-pages -d build
```

## File Structure Visible on GitHub

```
📦 imdb-api
├── 📄 README.md                    # Project overview
├── 📄 POSTGRES_READY.md            # Quick start guide
├── 📄 POSTGRES_SETUP.md            # Local setup
├── 📄 DEPLOY.md                    # Deployment guide
├── 📄 GIT_WORKFLOW.md              # Git best practices
├── 📄 MAINTENANCE.md               # Maintenance guide
├── 📄 package.json                 # Backend dependencies
├── 📄 server-postgres.js           # API server
├── 🐳 Dockerfile                   # API container
├── 🐳 docker-compose.yml           # Full stack
├── 📁 db/
│   ├── schema.sql                  # Database schema
│   └── migrate.js                  # Migration script
├── 📁 frontend/
│   ├── package.json                # Frontend dependencies
│   ├── Dockerfile                  # Frontend container
│   ├── nginx.conf                  # Server config
│   └── src/
│       ├── App.js                  # Main component
│       └── components/             # React components
├── 📁 title.*.tsv                  # IMDB data (in git)
└── 📁 name.basics.tsv              # People data (in git)
```

## Important: What's NOT in GitHub

Protected by `.gitignore`:
- ❌ `.env` (use `.env.example` instead)
- ❌ `node_modules/` (users run `npm install`)
- ❌ `postgres-data/` (generated locally)
- ❌ `*.log` files
- ❌ Build artifacts

## Common Commands

```bash
# See your remote
git remote -v

# Check status
git status

# Make changes and commit
git add .
git commit -m "Your message"

# Push changes to GitHub
git push

# Pull latest from GitHub
git pull

# Create a new branch
git checkout -b feature/my-feature
git push -u origin feature/my-feature
```

## Congratulations! 🎉

Your IMDB project is now on GitHub! 

### What others can do:
1. **Clone**: Download your entire project
2. **Contribute**: Fork and submit pull requests
3. **Deploy**: Follow your documentation to deploy
4. **Monitor**: Track issues and improvements on GitHub

### Next: Keep It Updated

```bash
# Regular workflow
git add .
git commit -m "Update: Add new feature"
git push

# Create releases
git tag v1.0.0
git push --tags
```

---

**Your GitHub URL**: `https://github.com/YOUR-USERNAME/imdb-api`

**Questions?** Check the [GitHub Guides](https://guides.github.com/)
