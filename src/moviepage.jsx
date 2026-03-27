import React, { useState, useEffect } from 'react';
import { Search, ChevronRight, Heart, Star, Play, Calendar } from 'lucide-react';

/* ═══════════════════════════════════════════════════════════════════
   MovieCarousel — cinematic auto-playing hero
   ═══════════════════════════════════════════════════════════════════ */
const MovieCarousel = ({ onMovieClick, setTrailer, movies }) => {
  const [idx, setIdx] = useState(0);
  const [fadeClass, setFadeClass] = useState('carousel-in');
  const nowShowing = movies.filter(m => m.status === 'now-showing');

  useEffect(() => {
    if (!nowShowing.length) return;
    const t = setInterval(() => {
      setFadeClass('carousel-out');
      setTimeout(() => {
        setIdx(i => (i + 1) % nowShowing.length);
        setFadeClass('carousel-in');
      }, 350);
    }, 5500);
    return () => clearInterval(t);
  }, [nowShowing.length]);

  const m = nowShowing[idx];
  if (!m) return null;

  const goTo = (next) => {
    setFadeClass('carousel-out');
    setTimeout(() => { setIdx(next); setFadeClass('carousel-in'); }, 280);
  };

  return (
    <div className="hero">
      {/* BG Image */}
      <div className="hero-bg" style={{ backgroundImage: `url(${m.poster})`, filter:'blur(2px) saturate(0.7)', transform:'scale(1.06)', opacity:0.5 }} />
      <div className="hero-overlay" />

      {/* Content */}
      <div className="hero-inner">
        <div className={`hero-content ${fadeClass}`}
          style={{ transition:'opacity 0.35s, transform 0.35s', opacity: fadeClass==='carousel-out'?0:1, transform: fadeClass==='carousel-out'?'translateY(16px)':'translateY(0)' }}>

          <div className="hero-badge">
            <span style={{width:7,height:7,borderRadius:'50%',background:'#e53935',display:'inline-block'}}/>
            Now Showing
          </div>

          <h1 className="hero-title">{m.title}</h1>

          <div className="hero-meta">
            <span><Star size={15} fill="#ffd740" color="#ffd740" />{m.rating}</span>
            <span className="sep">·</span>
            <span>{m.genre}</span>
            <span className="sep">·</span>
            <span>{m.duration}</span>
            <span className="sep">·</span>
            <span>{m.language}</span>
          </div>

          <p className="hero-desc">{m.description}</p>

          <div className="hero-actions">
            <button className="btn-fire" onClick={() => onMovieClick(m)}>
              <Calendar size={18} /> Book Now
            </button>
            <button className="btn-ghost" onClick={() => setTrailer(m.trailer)}>
              <Play size={17} fill="currentColor" /> Trailer
            </button>
          </div>
        </div>
      </div>

      {/* Dots */}
      <div className="hero-dots">
        {nowShowing.map((_, i) => (
          <button key={i} className={`hero-dot ${i===idx?'active':''}`} onClick={() => goTo(i)} />
        ))}
      </div>

      {/* Arrows */}
      <button className="hero-nav hero-nav-prev" onClick={() => goTo((idx-1+nowShowing.length)%nowShowing.length)}>
        <ChevronRight size={20} style={{transform:'rotate(180deg)'}} />
      </button>
      <button className="hero-nav hero-nav-next" onClick={() => goTo((idx+1)%nowShowing.length)}>
        <ChevronRight size={20} />
      </button>

      {/* Inline keyframes for carousel */}
      <style>{`
        @keyframes carousel-in {
          from{opacity:0;transform:translateY(20px)}
          to{opacity:1;transform:translateY(0)}
        }
        .carousel-in{animation:carousel-in 0.5s ease both;}
      `}</style>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════════
   HomeView
   ═══════════════════════════════════════════════════════════════════ */
export function HomeView({ query, setQuery, filter, setFilter, city, favs, toggleFav, onMovieClick, setTrailer, sectionTitle, filtered, movies }) {
  return (
    <div className="home">
      <MovieCarousel onMovieClick={onMovieClick} setTrailer={setTrailer} movies={movies} />

      {/* Search + Filter */}
      <div className="filter-bar">
        <div className="search-bar" style={{marginRight:'8px'}}>
          <Search size={16} color="var(--text-3)" />
          <input
            placeholder="Search movies, genres…"
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
        </div>
        {[
          ['now-showing','Now Showing'],
          ['coming-soon','Coming Soon'],
          ['telugu','Telugu'],
          ['hindi','Hindi'],
          ['english','English'],
        ].map(([k,l]) => (
          <button key={k} className={`fb ${filter===k?'active':''}`} onClick={() => { setFilter(k); setQuery(''); }}>
            {l}
          </button>
        ))}
      </div>

      {/* Grid */}
      <div className="section">
        <div className="sec-head">
          <h2 className="sec-title">
            {sectionTitle}
            <span className="sec-title-count">{filtered.length}</span>
          </h2>
          <button className="see-all">See All <ChevronRight size={16}/></button>
        </div>

        {filtered.length === 0 ? (
          <div className="empty">
            <Search size={36} style={{opacity:0.3,margin:'0 auto 12px',display:'block'}} />
            <p style={{color:'var(--text-3)'}}>No movies found{query ? ` for "${query}"` : ''}</p>
          </div>
        ) : (
          <div className="mgrid">
            {filtered.map((m,i) => (
              <MovieCard key={m.id} movie={m} isFav={favs.includes(m.id)}
                onCardClick={() => onMovieClick(m)}
                onToggleFav={e => { e.stopPropagation(); toggleFav(m.id); }}
                onTrailer={e => { e.stopPropagation(); setTrailer(m.trailer); }}
                delay={i * 0.04}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── MovieCard ─────────────────────────────────────────────── */
function MovieCard({ movie: m, isFav, onCardClick, onToggleFav, onTrailer, delay = 0 }) {
  return (
    <div
      className="mcard"
      onClick={onCardClick}
      style={{ animationDelay: `${delay}s` }}
    >
      <div className="mposter">
        <img src={m.poster} alt={m.title} loading="lazy"
          onError={e => { e.target.style.display='none'; }}
        />
        <div className="mposter-overlay" />

        {m.status === 'coming-soon' && <div className="cs-badge">Coming Soon</div>}

        <button className="play-btn" onClick={onTrailer} aria-label="Watch trailer">
          <Play size={22} fill="#fff" color="#fff" />
        </button>

        <button className="fav-btn" onClick={onToggleFav} aria-label="Toggle watchlist">
          <Heart size={17} fill={isFav?'#e53935':'none'} color={isFav?'#e53935':'#fff'} />
        </button>

        <div className="rate-chip">
          <Star size={12} fill="#ffd740" color="#ffd740" />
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
   DetailView
   ═══════════════════════════════════════════════════════════════════ */
export function DetailView({ movie, go, onBookNow, setTrailer }) {
  return (
    <div className="page" style={{ animation: 'fadeIn 0.35s ease' }}>
      <button className="back-btn" onClick={() => go('home')}>← Back</button>

      {/* Cinematic backdrop */}
      <div style={{
        position:'absolute',left:0,right:0,top:0,height:'340px',
        backgroundImage:`url(${movie.poster})`,
        backgroundSize:'cover',backgroundPosition:'center top',
        filter:'blur(3px) saturate(0.5)',opacity:0.18,
        zIndex:0,
      }} />

      <div className="det-layout" style={{ position:'relative', zIndex:1 }}>
        {/* Poster */}
        <div className="det-poster-wrap">
          <img className="det-poster" src={movie.poster} alt={movie.title} />
          {movie.status === 'coming-soon' && (
            <div style={{
              position:'absolute',bottom:16,left:'50%',transform:'translateX(-50%)',
              background:'var(--grad-fire)',color:'#fff',
              padding:'6px 20px',borderRadius:'999px',
              fontFamily:'Syne,sans-serif',fontWeight:800,fontSize:'0.82rem',
              whiteSpace:'nowrap',boxShadow:'var(--shadow-fire)',letterSpacing:'0.05em',
            }}>COMING SOON</div>
          )}
        </div>

        {/* Info */}
        <div style={{ paddingTop: '1rem' }}>
          <div className="cs-tag">
            <span style={{width:6,height:6,borderRadius:'50%',background:'var(--red)',display:'inline-block'}} />
            {movie.status === 'now-showing' ? 'Now Showing' : 'Coming Soon'}
          </div>

          <h1 className="det-title">{movie.title}</h1>

          <div className="det-chips">
            <div className="chip gold">
              <Star size={13} fill="#ffd740" color="#ffd740" /> {movie.rating}/5
            </div>
            <div className="chip">{movie.duration}</div>
            <div className="chip">{movie.genre}</div>
            <div className="chip">{movie.language}</div>
          </div>

          <p className="det-desc">{movie.description}</p>

          <p className="det-cast">
            <strong>Cast: </strong>
            {movie.cast.join(' · ')}
          </p>

          <div className="det-actions">
            <button className="btn-trl" onClick={() => setTrailer(movie.trailer)}>
              <Play size={17} /> Watch Trailer
            </button>

            {movie.status === 'now-showing' ? (
              <button className="btn-book" onClick={onBookNow}>
                <Calendar size={17} /> Book Tickets
              </button>
            ) : (
              <button className="btn-book dis" disabled>
                Releasing Soon
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}