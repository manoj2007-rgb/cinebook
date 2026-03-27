import React from 'react';
import { Search, ChevronRight, Heart, Star } from 'lucide-react';

/* ═══════════════════════════════════════════════════════════════════
   HomeView — movie browser (hero + filter + grid)
   ═══════════════════════════════════════════════════════════════════ */
export function HomeView({
  query, setQuery,
  filter, setFilter,
  city,
  favs, toggleFav,
  onMovieClick,
  setTrailer,
  sectionTitle,
  filtered,
}) {
  return (
    <div className="home">

      {/* ── HERO BANNER ───────────────────────────────────────── */}
      <div className="hero">
        <div className="hero-inner">
          <h1 className="hero-h">Book Your Movie Tickets</h1>
          <p className="hero-s">Find &amp; Book Movies Near You</p>

          {/* Search bar */}
          <div className="search-bar">
            <Search size={20} color="#888" />
            <input
              placeholder="Search movies, genres, actors…"
              value={query}
              onChange={e => setQuery(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* ── FILTER TABS ───────────────────────────────────────── */}
      <div className="filter-bar">
        {[
          ['now-showing', 'Now Showing'],
          ['coming-soon', 'Coming Soon'],
          ['telugu',      'Telugu'],
          ['hindi',       'Hindi'],
          ['english',     'English'],
        ].map(([k, l]) => (
          <button
            key={k}
            className={`fb ${filter === k ? 'active' : ''}`}
            onClick={() => { setFilter(k); setQuery(''); }}
          >
            {l}
          </button>
        ))}
      </div>

      {/* ── MOVIE GRID ────────────────────────────────────────── */}
      <div className="section">
        <div className="sec-head">
          <h2 className="sec-title">{sectionTitle}</h2>
          <button className="see-all">See All <ChevronRight size={15} /></button>
        </div>

        {filtered.length === 0 ? (
          <div className="empty">
            <p>No movies found{query ? ` for "${query}"` : ''}</p>
          </div>
        ) : (
          <div className="mgrid">
            {filtered.map(m => (
              <MovieCard
                key={m.id}
                movie={m}
                isFav={favs.includes(m.id)}
                onCardClick={() => onMovieClick(m)}
                onToggleFav={e => { e.stopPropagation(); toggleFav(m.id); }}
                onTrailer={e => { e.stopPropagation(); setTrailer(m.trailer); }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── MovieCard (local sub-component) ──────────────────────────── */
function MovieCard({ movie: m, isFav, onCardClick, onToggleFav, onTrailer }) {
  return (
    <div className="mcard" onClick={onCardClick}>
      <div className="mposter">
        {/* Poster image */}
        <img src={m.poster} alt={m.title} loading="lazy" />

        {/* Coming Soon badge */}
        {m.status === 'coming-soon' && (
          <div className="cs-badge">Coming Soon</div>
        )}

        {/* Play trailer button (visible on hover via CSS) */}
        <button className="play-btn" onClick={onTrailer} aria-label="Watch trailer">
          <svg width="46" height="46" viewBox="0 0 46 46">
            <circle cx="23" cy="23" r="23" fill="rgba(0,0,0,0.72)" />
            <path d="M18 14L32 23L18 32Z" fill="white" />
          </svg>
        </button>

        {/* Favourite / watchlist toggle */}
        <button className="fav-btn" onClick={onToggleFav} aria-label="Toggle watchlist">
          <Heart
            size={18}
            fill={isFav ? '#ff0000' : 'none'}
            color={isFav ? '#ff0000' : '#fff'}
          />
        </button>

        {/* Rating chip */}
        <div className="rate-chip">
          <Star size={12} fill="#ffd700" color="#ffd700" />
          {m.rating}
        </div>
      </div>

      <div className="minfo">
        <div className="mtitle">{m.title}</div>
        <div className="msub">{m.genre} · {m.language}</div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   DetailView — single movie detail page
   ═══════════════════════════════════════════════════════════════════ */
export function DetailView({ movie, go, onBookNow, setTrailer }) {
  return (
    <div className="page">
      {/* Back to home */}
      <button className="back-btn" onClick={() => go('home')}>← Back</button>

      <div className="det-layout">
        {/* ── Poster ──────────────────────────────────────────── */}
        <img
          src={movie.poster}
          alt={movie.title}
          className="det-poster"
          loading="lazy"
        />

        {/* ── Info panel ──────────────────────────────────────── */}
        <div className="det-info">
          <h1 className="det-title">{movie.title}</h1>

          {/* Coming Soon tag */}
          {movie.status === 'coming-soon' && (
            <div className="cs-tag">Coming Soon</div>
          )}

          {/* Metadata chips */}
          <div className="det-chips">
            <span className="chip gold">
              <Star size={14} fill="#000" color="#000" />
              {movie.rating}/5
            </span>
            <span className="chip">{movie.duration}</span>
            <span className="chip">{movie.genre}</span>
            <span className="chip">{movie.language}</span>
          </div>

          {/* Description */}
          <p className="det-desc">{movie.description}</p>

          {/* Cast */}
          <p className="det-cast">
            <strong>Cast:</strong> {movie.cast.join(', ')}
          </p>

          {/* Action buttons */}
          <div className="det-actions">
            <button className="btn-trl" onClick={() => setTrailer(movie.trailer)}>
              ▶ Watch Trailer
            </button>

            {movie.status === 'now-showing' ? (
              /* Book Tickets → checks auth in App.jsx */
              <button className="btn-book" onClick={onBookNow}>
                Book Tickets
              </button>
            ) : (
              <button className="btn-book dis" disabled>
                Coming Soon
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}