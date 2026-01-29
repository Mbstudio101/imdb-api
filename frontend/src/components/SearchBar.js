import React from 'react';
import './SearchBar.css';

function SearchBar({ onSearch }) {
  const [query, setQuery] = React.useState('');
  const [type, setType] = React.useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query, type || null);
    }
  };

  return (
    <div className="search-container">
      <form onSubmit={handleSubmit} className="search-form">
        <div className="search-input-group">
          <input
            type="text"
            placeholder="Search movies, TV shows, or actors..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="search-input"
          />
          <button type="submit" className="search-button">
            🔍 Search
          </button>
        </div>
        
        <div className="filter-group">
          <label>Filter by type:</label>
          <select 
            value={type} 
            onChange={(e) => setType(e.target.value)}
            className="filter-select"
          >
            <option value="">All Types</option>
            <option value="movie">Movies</option>
            <option value="tvSeries">TV Series</option>
          </select>
        </div>
      </form>
    </div>
  );
}

export default SearchBar;
