import React from 'react';
import './MovieList.css';

function MovieList({ movies }) {
  return (
    <div className="movie-grid">
      {movies.map((movie) => (
        <div key={movie.tconst} className="movie-card">
          <div className="movie-header">
            <h3>{movie.primaryTitle}</h3>
            {movie.startYear && (
              <span className="year">({movie.startYear})</span>
            )}
          </div>

          <div className="movie-info">
            <p className="type">
              <strong>Type:</strong> {movie.titleType}
            </p>
            
            {movie.runtimeMinutes && (
              <p><strong>Duration:</strong> {movie.runtimeMinutes} min</p>
            )}

            {movie.genres && movie.genres.length > 0 && (
              <p className="genres">
                <strong>Genres:</strong> {movie.genres.join(', ')}
              </p>
            )}

            {movie.rating && (
              <div className="rating">
                <span className="rating-value">⭐ {movie.rating.averageRating}</span>
                <span className="votes">({movie.rating.numVotes.toLocaleString()} votes)</span>
              </div>
            )}
          </div>

          <div className="movie-footer">
            <code className="tconst">{movie.tconst}</code>
          </div>
        </div>
      ))}
    </div>
  );
}

export default MovieList;
