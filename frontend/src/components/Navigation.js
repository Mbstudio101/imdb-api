import React from 'react';
import './Navigation.css';

function Navigation({ onSearchClick, onMoviesClick, onTVClick, onTopRatedClick }) {
  return (
    <nav className="navigation">
      <div className="nav-container">
        <button className="nav-button" onClick={onSearchClick}>
          🔍 Search
        </button>
        <button className="nav-button" onClick={() => onMoviesClick('movies')}>
          🎬 Movies
        </button>
        <button className="nav-button" onClick={() => onTVClick('tvshows')}>
          📺 TV Shows
        </button>
        <button className="nav-button" onClick={onTopRatedClick}>
          ⭐ Top Rated
        </button>
      </div>
    </nav>
  );
}

export default Navigation;
