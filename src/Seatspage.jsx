// SeatsPage.jsx  —  Step 1 of 3: Seat selection + credits
// URL: /seats
// Styled with styles.css only (no Tailwind)

import { useState, useEffect, useCallback, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { SEAT_STORE, buildShowKey, initShowSeats } from './App';
import { SEAT_CFG } from './data.js';
import { lsGet, lsSet } from './utils.js';

/* ── Step progress bar ───────────────────────────────────────── */
const StepBar = ({ step }) => {
  const steps = ['Seats', 'Snacks', 'Payment'];
  return (
    <div className="step-bar">
      {steps.map((s, i) => (
        <div key={s} className="step-item">
          <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:4 }}>
            <div className={`step-circle ${i < step ? 'done' : i === step ? 'active' : 'pending'}`}>
              {i < step ? '✓' : i + 1}
            </div>
            <span style={{
              fontSize:11, fontWeight: i === step ? 700 : 400,
              color: i === step ? 'var(--red)' : i < step ? '#22c55e' : 'var(--text-3)',
              textTransform:'uppercase', letterSpacing:'0.06em',
            }}>{s}</span>
          </div>
          {i < steps.length - 1 && (
            <div className="step-connector" style={{
              background: i < step ? '#22c55e' : 'var(--border)',
            }} />
          )}
        </div>
      ))}
    </div>
  );
};

export default function SeatsPage() {
  const { state } = useLocation();
  const navigate  = useNavigate();

  // Guard — if navigated here without proper state, go home
  if (!state?.movie || !state?.theater || !state?.show || !state?.date) {
    navigate('/');
    return null;
  }

  const { movie, theater, show, date } = state;
  const basePrice = show.price || 0;

  const lockTimeoutsRef = useRef({});
  const [seats, setSeats]                           = useState([]);
  const [layout, setLayout]                         = useState([]);
  const [lockedSeats, setLockedSeats]               = useState([]);
  const [freeTicketsApplied, setFreeTicketsApplied] = useState(0);
  const [credits, setCredits]                       = useState(() => lsGet('cb_credits', 0));
  const [bookings]                                  = useState(() => lsGet('cb_bookings', []));
  const [snack, setSnack]                           = useState({ show:false, msg:'', type:'info' });

  const toast = (msg, type = 'info') => {
    setSnack({ show:true, msg, type });
    setTimeout(() => setSnack({ show:false, msg:'', type:'info' }), 3000);
  };

  const paidTickets    = Math.max(0, seats.length - freeTicketsApplied);
  const freeTickets    = Math.min(freeTicketsApplied, seats.length);
  const ticketSubtotal = seats.reduce((sum, st, idx) =>
    sum + (idx < freeTickets ? 0 : Math.round(basePrice * (st.cfg?.mult || 1))), 0
  );

  /* ── Booked seats from localStorage ──────────────────────────── */
  const bookedFromDB = useCallback(() =>
    bookings
      .filter(bk =>
        bk.theater?.id === theater.id &&
        bk.showDate === date &&
        bk.show?.time === show.time &&
        bk.movie?.id === movie.id
      )
      .flatMap(bk => bk.seats?.map(s => s.id) || []),
    [bookings, theater.id, date, show.time, movie.id]
  );

  /* ── Build seat layout on mount ─────────────────────────────── */
  useEffect(() => {
    initShowSeats(theater.id, show.time, movie.id, date, show.available);
    const key     = buildShowKey(theater.id, show.time, movie.id, date);
    const seatMap = SEAT_STORE.get(key);
    bookedFromDB().forEach(id => seatMap?.set(id, 'booked'));

    setLayout(
      Array.from({ length: 5 }, (_, ri) =>
        Array.from({ length: 10 }, (_, si) => {
          const row = String.fromCharCode(65 + ri);
          const id  = `${row}${si + 1}`;
          return { row, number: si + 1, id, status: seatMap?.get(id) || 'available', cfg: SEAT_CFG[row] };
        })
      )
    );
  }, []); // eslint-disable-line

  /* ── Lock timeout ───────────────────────────────────────────── */
  const lockSeat = useCallback((seatId) => {
    if (lockTimeoutsRef.current[seatId]) clearTimeout(lockTimeoutsRef.current[seatId]);
    lockTimeoutsRef.current[seatId] = setTimeout(() => {
      setLockedSeats(prev => prev.filter(id => id !== seatId));
      const key     = buildShowKey(theater.id, show.time, movie.id, date);
      const seatMap = SEAT_STORE.get(key);
      if (seatMap?.get(seatId) === 'locked') seatMap.set(seatId, 'available');
      delete lockTimeoutsRef.current[seatId];
    }, 300000);
    setLockedSeats(prev => [...prev, seatId]);
  }, [theater.id, show.time, movie.id, date]);

  const unlockSeat = useCallback((seatId) => {
    if (lockTimeoutsRef.current[seatId]) {
      clearTimeout(lockTimeoutsRef.current[seatId]);
      delete lockTimeoutsRef.current[seatId];
    }
    setLockedSeats(prev => prev.filter(id => id !== seatId));
  }, []);

  useEffect(() => () => Object.values(lockTimeoutsRef.current).forEach(clearTimeout), []);

  /* ── Seat click ─────────────────────────────────────────────── */
  const onSeatClick = (st) => {
    const key     = buildShowKey(theater.id, show.time, movie.id, date);
    const seatMap = SEAT_STORE.get(key);
    const inDb    = bookedFromDB().includes(st.id);
    if (st.status === 'booked' || inDb) return;

    const alreadySel = seats.find(x => x.id === st.id);
    if (alreadySel) {
      seatMap?.set(st.id, 'available');
      unlockSeat(st.id);
      setSeats(prev => prev.filter(x => x.id !== st.id));
      if (freeTicketsApplied > seats.length - 1) setFreeTicketsApplied(Math.max(0, seats.length - 1));
      toast(`Seat ${st.id} deselected`, 'info');
    } else {
      if (seats.length >= 10) { toast('Max 10 seats per booking', 'warning'); return; }
      seatMap?.set(st.id, 'locked');
      lockSeat(st.id);
      setSeats(prev => [...prev, { ...st, status:'locked' }]);
      toast(`Seat ${st.id} selected ✓`, 'success');
    }
    setLayout(prev => prev.map(row =>
      row.map(cell => cell.id === st.id
        ? { ...cell, status: alreadySel ? 'available' : 'locked' }
        : cell)
    ));
  };

  /* ── Apply free ticket ──────────────────────────────────────── */
  const handleApplyFreeTicket = () => {
    if (seats.length === 0)                 { toast('Select seats first', 'warning'); return; }
    if (freeTicketsApplied >= seats.length) { toast('All seats already free', 'warning'); return; }
    if (credits >= 80) {
      const newCr = credits - 80;
      setCredits(newCr);
      lsSet('cb_credits', newCr);
      setFreeTicketsApplied(prev => Math.min(prev + 1, seats.length));
      toast('🎁 Free ticket applied!', 'success');
    } else {
      toast(`Need ${80 - credits} more credits`, 'error');
    }
  };

  /* ── Continue ───────────────────────────────────────────────── */
  const handleContinue = () => {
    if (seats.length === 0) { toast('Please select at least one seat', 'warning'); return; }
    navigate('/snacks', {
      state: {
        movie, theater, show, date,
        seats, freeTicketsApplied, credits,
        ticketSubtotal, paidTickets, freeTickets,
      }
    });
  };

  const bookedInDb  = bookedFromDB();
  const toastColor  = { success:'#22c55e', error:'#ef4444', warning:'#f59e0b', info:'#3b82f6' };

  return (
    <div className="page seat-pg">

      {/* ── Back button (FIXED) — goes back to theaters page ── */}
      <button className="back-btn" onClick={() => navigate(-1)}>
        ← Back to Theaters
      </button>

      <StepBar step={0} />

      {/* Seat header */}
      <div className="seat-head">
        <h2 className="page-title">{movie.title}</h2>
        <p className="seat-sub">{theater.name} &nbsp;·&nbsp; {date} &nbsp;·&nbsp; {show.time} &nbsp;·&nbsp; {show.type}</p>
      </div>

      {/* Tier legend */}
      <div className="tier-legend">
        {[['A','Premium'],['C','Gold'],['E','Silver']].map(([r,l]) => (
          <div key={r} className="tl-item">
            <div className="tl-swatch" style={{ background:SEAT_CFG[r]?.color+'28', border:`2px solid ${SEAT_CFG[r]?.color}` }}/>
            <span>{l}</span>
            <span className="tl-price">₹{Math.round(basePrice*(SEAT_CFG[r]?.mult||1))}</span>
          </div>
        ))}
        <div className="tl-item">
          <div className="tl-swatch" style={{ background:'rgba(80,80,80,0.3)', border:'2px solid rgba(80,80,80,0.4)' }}/>
          <span>Booked</span>
        </div>
      </div>

      {/* Screen */}
      <div className="screen-area">
        <div className="screen-bar"/>
        <p className="screen-lbl">All eyes this way please!</p>
      </div>

      {/* Seat grid */}
      {layout.length === 0 ? (
        <div className="loading-st"><p>Loading seats…</p></div>
      ) : (
        <div className="sg-scroll">
          <div className="sg">
            {layout.map((row, ri) => (
              <div key={ri} className="srow">
                <span className="rl" style={{ color:SEAT_CFG[row[0]?.row]?.color }}>{row[0]?.row}</span>
                {row.map(st => {
                  const sel           = !!seats.find(x => x.id === st.id);
                  const seatIdx       = seats.findIndex(x => x.id === st.id);
                  const isFree        = sel && seatIdx < freeTickets;
                  const lockedByOther = (st.status==='locked'&&!sel)||(lockedSeats.includes(st.id)&&!sel);
                  const isDbBooked    = bookedInDb.includes(st.id);
                  const unavailable   = lockedByOther || st.status==='booked' || isDbBooked;
                  return (
                    <button key={st.id}
                      className={`sb ${unavailable?'booked':st.status} ${sel?'sel':''}`}
                      style={sel
                        ? { background:isFree?'#10b981':'var(--red)', borderColor:isFree?'#10b981':'var(--red)' }
                        : (st.status==='available'&&!isDbBooked
                            ? { background:st.cfg?.color+'20', borderColor:st.cfg?.color+'55' }
                            : {})}
                      title={unavailable?'Booked':isFree?`${st.id} · FREE!`:`${st.id} · ₹${Math.round(basePrice*(st.cfg?.mult||1))}`}
                      onClick={() => onSeatClick(st)}
                      disabled={unavailable}
                    >
                      {st.number}
                      {isFree && <span style={{ fontSize:'8px', position:'absolute', bottom:2, right:2 }}>🎁</span>}
                    </button>
                  );
                })}
                <span className="rl" style={{ color:SEAT_CFG[row[0]?.row]?.color }}>{row[0]?.row}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="st-legend">
        <div className="stl"><div className="sb available" style={{ fontSize:0, width:22, height:18, pointerEvents:'none' }}/><span>Available</span></div>
        <div className="stl"><div className="sb sel" style={{ fontSize:0, width:22, height:18, pointerEvents:'none' }}/><span>Selected</span></div>
        <div className="stl"><div className="sb" style={{ fontSize:0, width:22, height:18, pointerEvents:'none', background:'#10b981', borderRadius:4 }}/><span>Free</span></div>
        <div className="stl"><div className="sb booked" style={{ fontSize:0, width:22, height:18, pointerEvents:'none' }}/><span>Booked</span></div>
      </div>

      {/* ── Summary + Credits panel ── */}
      <div className="pcalc">
        <div className="pcalc-head">
          <h3>🎟 Seat Summary</h3>
          <span className="sc-badge">{seats.length} / 10</span>
        </div>

        {seats.length === 0 ? (
          <div className="no-seat">
            <div style={{ fontSize:'2.2rem', marginBottom:'0.5rem' }}>👆</div>
            <p>Tap seats above to select them</p>
            <span>Max 10 seats per booking</span>
          </div>
        ) : (
          <>
            <div className="sel-panel">
              <div className="sel-lbl">Selected Seats</div>
              <div className="sel-chips">
                {seats.map((s, idx) => (
                  <button key={s.id}
                    className="sel-chip"
                    onClick={() => onSeatClick(s)}
                    style={idx < freeTickets ? { background:'rgba(16,185,129,0.2)', borderColor:'rgba(16,185,129,0.4)' } : {}}>
                    {s.id} {idx < freeTickets && '🎁'} <span>×</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="price-lines">
              <div className="pl"><span>Seats selected</span><span>{seats.length} ({freeTickets} free, {paidTickets} paid)</span></div>
              <div className="pl ptotal"><span>Ticket subtotal</span><strong>₹{ticketSubtotal}</strong></div>
              <div className="pl" style={{ color:'var(--amber)', marginTop:8, borderTop:'1px dashed rgba(255,255,255,0.1)', paddingTop:8 }}>
                <span>⭐ Credits to earn</span><span>+{paidTickets * 20}</span>
              </div>
            </div>
          </>
        )}

        {/* Credits / free ticket panel */}
        <div style={{
          background:'linear-gradient(135deg,#2d1b69,#1a1035)',
          border:'1px solid rgba(139,92,246,0.25)',
          borderRadius:'var(--r-md)', padding:16, marginTop:20, color:'#fff',
        }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:12 }}>
            <div>
              <h3 style={{ margin:0, fontSize:16, fontWeight:700 }}>⭐ My Credits</h3>
              <p style={{ margin:'4px 0 0', fontSize:12, opacity:0.85 }}>80 credits = 1 free ticket</p>
            </div>
            <div style={{ textAlign:'right' }}>
              <div style={{ fontSize:28, fontWeight:800, fontFamily:'Syne,sans-serif' }}>{credits}</div>
              <div style={{ fontSize:11, opacity:0.85 }}>credits</div>
            </div>
          </div>

          {seats.length > 0 && (
            <div style={{
              marginBottom:12, background:'rgba(255,255,255,0.15)',
              borderRadius:8, padding:8, textAlign:'center', fontSize:13,
            }}>
              🎟️ {freeTicketsApplied} of {seats.length} seats free &nbsp;·&nbsp; Paid: {paidTickets} &nbsp;·&nbsp; Free: {freeTickets}
            </div>
          )}

          <button
            onClick={handleApplyFreeTicket}
            disabled={credits < 80 || seats.length === 0 || freeTicketsApplied >= seats.length}
            style={{
              width:'100%', padding:10, border:'none', borderRadius:8,
              fontWeight:700, fontSize:'0.9rem', cursor:'pointer', transition:'all 0.2s',
              background: (credits>=80&&seats.length>0&&freeTicketsApplied<seats.length) ? '#ffd740' : 'rgba(255,255,255,0.2)',
              color:       (credits>=80&&seats.length>0&&freeTicketsApplied<seats.length) ? '#333' : 'rgba(255,255,255,0.6)',
            }}>
            🎁 Apply Free Ticket (80 Credits)
          </button>

          <p style={{ fontSize:11, textAlign:'center', marginTop:8, opacity:0.75 }}>
            {credits < 80
              ? `Need ${80 - credits} more credits`
              : seats.length === 0
              ? 'Select seats first'
              : freeTicketsApplied >= seats.length
              ? '✓ All seats are free!'
              : `Apply to seat ${freeTicketsApplied+1} of ${seats.length}`}
          </p>
        </div>

        {seats.length > 0 && (
          <button className="pay-main" onClick={handleContinue} style={{ marginTop:20 }}>
            Continue to Snacks →
            <span style={{
              marginLeft:8, fontSize:12,
              background:'rgba(255,255,255,0.2)',
              padding:'2px 8px', borderRadius:4,
            }}>
              +{paidTickets * 20} credits
            </span>
          </button>
        )}
      </div>

      {/* Sticky bar (mobile) */}
      {seats.length > 0 && (
        <div className="sticky-bar">
          <div className="sb-info">
            <div>
              <strong>{seats.length} Seat{seats.length>1?'s':''}</strong>
              <p className="sb-seats">{seats.map((s,idx) => idx<freeTickets?`${s.id}🎁`:s.id).join(', ')}</p>
            </div>
            <div className="sb-price">
              <span>Ticket total</span>
              <strong>₹{ticketSubtotal}</strong>
            </div>
          </div>
          <button className="sb-btn" onClick={handleContinue}>Continue to Snacks →</button>
        </div>
      )}

      {/* Toast */}
      {snack.show && (
        <div className="snackbar-container">
          <div className="snackbar" style={{ backgroundColor:toastColor[snack.type] }}>
            <span className="snackbar-message">{snack.msg}</span>
          </div>
        </div>
      )}
    </div>
  );
}