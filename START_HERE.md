# 🎬 IMDB Full Stack Application

A complete IMDB movie browser with:
- ✅ Node.js/Express API Server
- ✅ React Frontend
- ✅ Dark theme with IMDB colors
- ✅ Search, browse, and filter movies

## Quick Start (30 seconds)

### 1️⃣ Terminal 1 - Start API Server
```bash
cd /Users/marvens/Desktop/imdb
npm start
```
Wait for: `✓ Server running on http://localhost:3000`

### 2️⃣ Terminal 2 - Start React App
```bash
cd /Users/marvens/Desktop/imdb/frontend
npm start
```

**Browser will open automatically** → http://localhost:3001

## What You Can Do

| Feature | Example |
|---------|---------|
| 🔍 Search | Type "Inception" |
| 🎬 Browse Movies | See 50 random movies |
| 📺 Browse TV Shows | Find TV series |
| ⭐ Top Rated | Best-rated titles |
| 📊 View Ratings | See ratings & vote counts |
| 🏷️ Genres | Action, Drama, Comedy, etc |

## Architecture

```
Your Browser
    ↓
React Frontend (Port 3001)
    ↓ (API Requests)
Node.js API Server (Port 3000)
    ↓ (In-Memory Cache)
IMDB Data (12M+ movies, 15M+ people)
```

## Full Setup (First Time Only)

Run the automated setup:
```bash
cd /Users/marvens/Desktop/imdb
./setup-all.sh
```

Or manual:
```bash
npm install
cd frontend && npm install && cd ..
```

## Troubleshooting

**Port 3000 in use?**
```bash
lsof -ti:3000 | xargs kill -9
```

**Need more help?**
See `SETUP.md` for detailed guide

## File Structure
```
imdb/
├── server.js          # API backend
├── package.json       # Dependencies
├── *.tsv             # Data files
└── frontend/         # React app
    ├── src/
    │   ├── App.js
    │   └── components/
    └── package.json
```

---

**Made with ❤️ using Node.js, Express, and React**
