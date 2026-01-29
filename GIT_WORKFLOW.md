# Git Setup for Version Control

## Initialize Git (First time)
```bash
cd /Users/marvens/Desktop/imdb
git init
git add .
git commit -m "Initial commit: IMDB API and React frontend"
```

## Track Your Changes
```bash
# See what changed
git status

# Stage changes
git add .

# Commit with message
git commit -m "Add feature: genre filtering"

# View history
git log --oneline
```

## Branching Workflow

```bash
# Create feature branch
git checkout -b feature/add-video-player

# Make changes...
git add .
git commit -m "Add video player integration"

# Merge back to main
git checkout main
git merge feature/add-video-player

# Delete feature branch
git branch -d feature/add-video-player
```

## Remote Repository (GitHub)

1. Create repo on GitHub
2. Add remote:
```bash
git remote add origin https://github.com/YOUR_USERNAME/imdb-app.git
git branch -M main
git push -u origin main
```

3. Push updates:
```bash
git push origin main
```

## Sample Commits for Updates

```bash
# Data update
git commit -m "chore: update IMDB data - Jan 28 2026"

# Bug fix
git commit -m "fix: search not returning TV shows"

# Feature
git commit -m "feat: add watchlist functionality"

# Dependency update
git commit -m "chore: update dependencies"
```
