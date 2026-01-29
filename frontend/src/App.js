import React from 'react';
import './App.css';
import SearchBar from './components/SearchBar';
import MovieList from './components/MovieList';
import Navigation from './components/Navigation';

function App() {
  const [movies, setMovies] = React.useState([]);
  const [loading, setLoading] = React.useState(false);
  const [currentView, setCurrentView] = React.useState('search');

  const handleSearch = async (query, type = null) => {
    setLoading(true);
    try {
      const params = `?query=${encodeURIComponent(query)}${type ? `&type=${type}` : ''}&limit=20`;
      const response = await fetch(`http://localhost:3000/api/search/title${params}`);
      const data = await response.json();
      setMovies(data.results || []);
      setCurrentView('results');
    } catch (error) {
      console.error('Search error:', error);
      alert('Error searching movies. Make sure the API server is running on http://localhost:3000');
    } finally {
      setLoading(false);
    }
  };

  const handleViewMovies = async (type) => {
    setLoading(true);
    try {
      const endpoint = type === 'movies' ? '/api/titles/movies' : '/api/titles/tvshows';
      const response = await fetch(`http://localhost:3000${endpoint}?limit=50&minRating=0`);
      const data = await response.json();
      setMovies(data.results || []);
      setCurrentView('results');
    } catch (error) {
      console.error('Error:', error);
      alert('Error fetching titles. Make sure the API server is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleTopRated = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:3000/api/titles/top-rated?limit=50&minVotes=5000');
      const data = await response.json();
      setMovies(data.results || []);
      setCurrentView('results');
    } catch (error) {
      console.error('Error:', error);
      alert('Error fetching top-rated titles.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="App">
      <header className="header">
        <div className="header-content">
          <h1>🎬 IMDB API Browser</h1>
          <p>Search and explore movies & TV shows</p>
        </div>
      </header>

      <Navigation 
        onSearchClick={() => setCurrentView('search')}
        onMoviesClick={() => handleViewMovies('movies')}
        onTVClick={() => handleViewMovies('tvshows')}
        onTopRatedClick={handleTopRated}
      />

      <main className="container">
        {currentView === 'search' && (
          <SearchBar onSearch={handleSearch} />
        )}

        {loading && <div className="loading">Loading...</div>}

        {currentView === 'results' && !loading && (
          <>
            <div className="results-info">
              Found {movies.length} results
            </div>
            <MovieList movies={movies} />
          </>
        )}

        {currentView === 'search' && !loading && movies.length === 0 && (
          <div className="welcome">
            <p>Search for movies, TV shows, or browse categories above</p>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
