# IMDB Full Stack Setup Guide

This is a complete IMDB movie browser application with a backend API and React frontend.

## Architecture

```
┌─────────────────────┐
│  React Frontend     │  (Port 3000)
│  - Search movies    │
│  - Browse listings  │
│  - View ratings     │
└──────────┬──────────┘
           │
           │ HTTP Requests
           │
┌──────────▼──────────┐
│  Node.js API Server │  (Port 3000)
│  - Search endpoint  │
│  - Movie listings   │
│  - Ratings data     │
└──────────┬──────────┘
           │
           │ In-Memory Cache
           │
┌──────────▼──────────┐
│  IMDB TSV Data      │
│  - 12M+ titles      │
│  - 15M+ people      │
│  - 1.6M+ ratings    │
└─────────────────────┘
```

## Quick Start (Two Terminals)

### Terminal 1 - Start the API Server

```bash
cd /Users/marvens/Desktop/imdb
npm install        # First time only
npm start          # Starts on http://localhost:3000
```

The server loads data (takes ~2-3 minutes), then outputs:
```
✓ Server running on http://localhost:3000
```

### Terminal 2 - Start the React Frontend

```bash
cd /Users/marvens/Desktop/imdb/frontend
npm install        # First time only
npm start          # Opens in browser
```

**Important:** The frontend will try to connect to port 3000. Since our API is already on 3000, the frontend will ask if you want to run on a different port. **Say YES (y)** to run it on port 3001.

## What You'll See

A beautiful IMDB browser with:
- 🔍 **Search Bar** - Find any movie or TV show
- 🎬 **Movies Button** - Browse all movies
- 📺 **TV Shows Button** - Browse TV series
- ⭐ **Top Rated** - Best-rated titles
- 🎨 **Dark Theme** - Orange & black IMDB colors
- 📊 **Movie Cards** - Ratings, genres, year, runtime

## Example Queries

Once the frontend is running:
- Search "Inception" → See all movies with that title
- Click Movies → See 50 random movies with ratings
- Click Top Rated → See highest-rated titles
- Search "Leonardo" → Find actors/people

## Troubleshooting

**"Cannot connect to API"**
- Make sure API server is running first in Terminal 1
- Check that it says "Server running on http://localhost:3000"

**Port 3000 already in use?**
```bash
# Kill the process:
lsof -ti:3000 | xargs kill -9
```

**Frontend not showing data?**
- Confirm API server finished loading (look for ✓ messages)
- Open browser console (F12) for any errors
- Check that both servers are running

## File Structure

```
imdb/
├── server.js              # API server (Node.js/Express)
├── package.json           # API dependencies
├── title.basics.tsv       # Movie/show data
├── title.ratings.tsv      # Rating data
├── name.basics.tsv        # Actor/people data
└── frontend/
    ├── package.json       # React dependencies
    ├── public/
    │   └── index.html     # HTML entry point
    └── src/
        ├── App.js         # Main React component
        ├── App.css        # Styling
        └── components/
            ├── SearchBar.js      # Search functionality
            ├── MovieList.js      # Movie grid display
            └── Navigation.js     # Top navigation
```

## Ports Used

- **API Server:** http://localhost:3000
- **React Frontend:** http://localhost:3001 (or different if 3000 taken)

## Next Steps

After getting it working, you could:
1. Add a real video player (YouTube, Vimeo embeds)
2. Connect to TMDB API for actual movie posters/trailers
3. Add user accounts and watchlists
4. Deploy to production (AWS, Heroku, Vercel)
5. Add more filters (year, rating range, etc.)
