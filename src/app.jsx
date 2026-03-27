
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calendar, MapPin, Clock, Star, Heart, User, Menu, X,
  Ticket, LogOut, CheckCircle, AlertCircle, Copy, Check,
  Tag, ChevronDown, ChevronUp, Plus, Minus, ShoppingBag,
} from 'lucide-react';

import './styles.css';
import { THEATERS, ALL_THEATERS, OFFERS_PAGE, CHECKOUT_OFFERS, SEAT_CFG } from './data.js';
import { lsGet, lsSet, calcDiscount } from './utils.js';

// State for movies fetched from backend
let MOVIES = [];
import AuthPage from './authpage.jsx';
import { HomeView, DetailView } from './moviepage.jsx';

/* ══════════════════════════════════════════════════════════════════
   SNACKS DATA
   ══════════════════════════════════════════════════════════════════ */
export const SNACKS = [
  { id: 1, name: "Popcorn (Small)", price: 120, image: "🍿" },
  { id: 2, name: "Popcorn (Large)", price: 200, image: "🍿" },
  { id: 3, name: "Coke", price: 80, image: "🥤" },
  { id: 4, name: "Nachos", price: 150, image: "🌮" },
  { id: 5, name: "Combo (Popcorn + Coke)", price: 250, image: "🍱" },
  { id: 6, name: "Hot Dog", price: 180, image: "🌭" },
  { id: 7, name: "Ice Cream", price: 100, image: "🍦" },
];

/* ══════════════════════════════════════════════════════════════════
   SHARED SEAT STORE  — single source of truth for all seat data
   ══════════════════════════════════════════════════════════════════ */
export const SEAT_STORE = new Map();

export function buildShowKey(theaterId, showTime, movieId, date) {
  return `${theaterId}-${showTime}-${movieId}-${date}`;
}

export function initShowSeats(theaterId, showTime, movieId, date, baseAvailable) {
  const key = buildShowKey(theaterId, showTime, movieId, date);
  if (SEAT_STORE.has(key)) return key;

  let h = 0;
  for (let i = 0; i < key.length; i++) {
    h = ((h << 5) - h) + key.charCodeAt(i);
    h = h & h;
  }
  let rs = Math.abs(h);
  const rnd = () => { rs = (rs * 9301 + 49297) % 233280; return rs / 233280; };

  const occ = 1 - (baseAvailable / 50);
  const seatMap = new Map();
  for (let ri = 0; ri < 5; ri++) {
    for (let si = 0; si < 10; si++) {
      const id = `${String.fromCharCode(65 + ri)}${si + 1}`;
      seatMap.set(id, rnd() < occ ? 'booked' : 'available');
    }
  }
  SEAT_STORE.set(key, seatMap);
  return key;
}

export function countAvailableSeats(theaterId, showTime, movieId, date, baseAvailable) {
  const key = initShowSeats(theaterId, showTime, movieId, date, baseAvailable);
  const seatMap = SEAT_STORE.get(key);
  let count = 0;
  for (const status of seatMap.values()) {
    if (status === 'available') count++;
  }
  return count;
}

/* ══════════════════════════════════════════════════════════════════
   DATE OPTIONS
   ══════════════════════════════════════════════════════════════════ */
const generateDateOptions = () =>
  Array.from({ length: 12 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() + i);
    const fmt = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    if (i === 0) return `Today, ${fmt}`;
    if (i === 1) return `Tomorrow, ${fmt}`;
    return fmt;
  });

const DATE_OPTIONS = generateDateOptions();

/* ══════════════════════════════════════════════════════════════════
   Snackbar
   ══════════════════════════════════════════════════════════════════ */
const Snackbar = ({ message, type = 'info', onClose, duration = 3000 }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [duration, onClose]);

  const bg = { success: '#10b981', error: '#ef4444', warning: '#f59e0b', info: '#3b82f6' }[type] ?? '#3b82f6';
  const Icon = type === 'error' || type === 'warning' ? AlertCircle : CheckCircle;

  return (
    <div className="snackbar-container">
      <div className="snackbar" style={{ backgroundColor: bg }}>
        <span className="snackbar-icon"><Icon size={20} /></span>
        <span className="snackbar-message">{message}</span>
        <button className="snackbar-close" onClick={onClose}>×</button>
      </div>
    </div>
  );
};

/* ══════════════════════════════════════════════════════════════════
   QR Code renderer
   ══════════════════════════════════════════════════════════════════ */
function QRCode({ value, size = 180, greyed = false }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!ref.current || !value) return;
    const ctx = ref.current.getContext('2d');
    const N = 25, ms = size / N;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, size, size);
    let hash = 0;
    for (let i = 0; i < value.length; i++) { hash = ((hash << 5) - hash) + value.charCodeAt(i); hash = hash & hash; }
    let s = Math.abs(hash);
    const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
    const fp = (x, y) => {
      ctx.fillStyle = greyed ? '#9ca3af' : '#000';
      ctx.fillRect(x * ms, y * ms, 7 * ms, 7 * ms);
      ctx.fillStyle = '#fff';
      ctx.fillRect((x + 1) * ms, (y + 1) * ms, 5 * ms, 5 * ms);
      ctx.fillStyle = greyed ? '#9ca3af' : '#000';
      ctx.fillRect((x + 2) * ms, (y + 2) * ms, 3 * ms, 3 * ms);
    };
    fp(0, 0); fp(N - 7, 0); fp(0, N - 7);
    ctx.fillStyle = greyed ? '#9ca3af' : '#000';
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const fa = (x < 8 && y < 8) || (x >= N - 8 && y < 8) || (x < 8 && y >= N - 8);
      if (!fa && rnd() > 0.5) ctx.fillRect(x * ms, y * ms, ms, ms);
    }
  }, [value, size, greyed]);
  return <canvas ref={ref} width={size} height={size} style={{ borderRadius: 8 }} />;
}

/* ══════════════════════════════════════════════════════════════════
   DateSelector Component
   ══════════════════════════════════════════════════════════════════ */
const DateSelector = ({ selectedDate, onDateChange }) => {
  const detailedDateOptions = Array.from({ length: 12 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() + i);
    return {
      weekday: date.toLocaleDateString('en-US', { weekday: 'short' }),
      day: date.getDate(),
      month: date.toLocaleDateString('en-US', { month: 'short' }),
      fullDate:
        i === 0 ? `Today, ${date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}` :
        i === 1 ? `Tomorrow, ${date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}` :
        date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      value: date.toISOString().split('T')[0],
    };
  });

  const active = detailedDateOptions.find(d => d.fullDate === selectedDate);

  return (
    <div className="date-selector-container">
      <h3 className="date-selector-title">{active?.month} {active?.day}</h3>
      <div className="date-scroll">
        {detailedDateOptions.map(d => (
          <div
            key={d.value}
            className={`date-card ${selectedDate === d.fullDate ? 'active' : ''}`}
            onClick={() => onDateChange(d.fullDate)}
          >
            <div className="weekday">{d.weekday}</div>
            <div className="day">{d.day}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ══════════════════════════════════════════════════════════════════
   SnackSelector Component
   ══════════════════════════════════════════════════════════════════ */
const SnackSelector = ({ snacks, onAddSnack, onRemoveSnack }) => {
  return (
    <div className="snack-selector" style={{
      background: 'white', borderRadius: '12px', padding: '16px',
      marginTop: '20px', border: '1px solid #e0e0e0'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
        <ShoppingBag size={20} color="#ff8c00" />
        <h3 style={{ margin: 0, fontSize: '18px' }}>🍿 Snacks & Beverages</h3>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '12px' }}>
        {SNACKS.map(snack => {
          const selectedSnack = snacks.find(s => s.id === snack.id);
          const quantity = selectedSnack?.qty || 0;
          return (
            <div key={snack.id} style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '10px', background: '#f8f9fa', borderRadius: '8px', transition: 'all 0.2s'
            }}>
              <div>
                <span style={{ fontSize: '20px', marginRight: '8px' }}>{snack.image}</span>
                <div>
                  <div style={{ fontWeight: 'bold', fontSize: '14px' }}>{snack.name}</div>
                  <div style={{ fontSize: '12px', color: '#ff8c00' }}>₹{snack.price}</div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                  onClick={() => onRemoveSnack(snack.id)}
                  disabled={quantity === 0}
                  style={{
                    width: '28px', height: '28px', borderRadius: '50%', border: 'none',
                    background: quantity > 0 ? '#ef4444' : '#e0e0e0', color: 'white',
                    cursor: quantity > 0 ? 'pointer' : 'not-allowed',
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}
                >
                  <Minus size={14} />
                </button>
                <span style={{ width: '24px', textAlign: 'center', fontWeight: 'bold' }}>{quantity}</span>
                <button
                  onClick={() => onAddSnack(snack)}
                  style={{
                    width: '28px', height: '28px', borderRadius: '50%', border: 'none',
                    background: '#10b981', color: 'white', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ══════════════════════════════════════════════════════════════════
   App
   ══════════════════════════════════════════════════════════════════ */
export default function App() {

  const navigate = useNavigate();

  /* ── Navigation ─────────────────────────────────────────────── */
  const [page, setPage] = useState('home');
  const go = (p) => { setPage(p); window.scrollTo(0, 0); setMenuOpen(false); };

  /* ── Booking flow state ──────────────────────────────────────── */
  const [movie, setMovie] = useState(null);
  const [theater, _setTheater] = useState(null);
  const [show, _setShow] = useState(null);
  const [seats, setSeats] = useState([]);
  const [layout, setLayout] = useState([]);
  const [date, setDate] = useState(DATE_OPTIONS[0]);

  /* ── Free tickets applied to current booking ──────────────────── */
  const [freeTicketsApplied, setFreeTicketsApplied] = useState(0);

  /* ── Snacks state ─────────────────────────────────────────────── */
  const [selectedSnacks, setSelectedSnacks] = useState([]);

  /* ── Track the just-confirmed booking separately ─────────────── */
  const [_lastBooking, _setLastBooking] = useState(null);

  /* ── Track locked seats with timeout ─────────────────────────── */
  const [lockedSeats, setLockedSeats] = useState([]);
  const lockTimeoutsRef = useRef({});

  /* ── Snackbar state ──────────────────────────────────────────── */
  const [snackbar, setSnackbar] = useState({ show: false, message: '', type: 'info' });
  const showSnackbar = (message, type = 'info') => setSnackbar({ show: true, message, type });
  const hideSnackbar = () => setSnackbar({ show: false, message: '', type: 'info' });

  /* ── UI state ────────────────────────────────────────────────── */
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('now-showing');
  const [city, setCity] = useState('Hyderabad');
  const [locationStatus, setLocationStatus] = useState('idle');
  const [movies, setMovies] = useState([]);
  const [movies, setMovies] = useState([]);

  /* ── Supported cities list (must match dropdown options) ──────── */
  const CITY_KEYWORDS = {
    Hyderabad: ['hyderabad','secunderabad','cyberabad','rangareddy','medchal','sangareddy','telangana','hyd'],
    Bangalore: ['bangalore','bengaluru','tumkur','mysore','karnataka'],
    Mumbai:    ['mumbai','bombay','thane','navi mumbai','kalyan','pune','maharashtra'],
    Chennai:   ['chennai','madras','tambaram','kanchipuram','chengalpattu','tamil nadu'],
    Delhi:     ['delhi','new delhi','noida','gurugram','gurgaon','faridabad','ghaziabad','ncr'],
  };

  const matchCity = useCallback((raw) => {
    if (!raw) return null;
    const lower = raw.toLowerCase();
    for (const [c, keywords] of Object.entries(CITY_KEYWORDS)) {
      if (keywords.some(kw => lower.includes(kw))) return c;
    }
    return null;
  }, []);

  /* ── Auto-detect city from browser geolocation ────────────────── */
  useEffect(() => {
    if (!navigator.geolocation) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLocationStatus('detecting');
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`,
            { headers: { 'User-Agent': 'cinebook-app' } }
          );
          const data = await res.json();
          const addr = data.address || {};
          const candidates = [
            addr.city, addr.town, addr.village,
            addr.county, addr.state_district, addr.state,
          ].filter(Boolean);

          let matched = null;
          for (const candidate of candidates) {
            matched = matchCity(candidate);
            if (matched) break;
          }
          if (matched) {
            setCity(matched);
            setLocationStatus('detected');
          } else {
            setLocationStatus('unsupported');
          }
        } catch {
          setLocationStatus('error');
        }
      },
      () => { setLocationStatus('denied'); },
      { timeout: 8000, maximumAge: 300000 }
    );
  }, [matchCity]);

  /* ── Fetch movies from backend ────────────────────────────────── */
  useEffect(() => {
    fetch('http://localhost:5000/api/movies')
      .then(res => res.json())
      .then(data => setMovies(data))
      .catch(err => console.error('Failed to fetch movies:', err));
  }, []);

  const [menuOpen, setMenuOpen] = useState(false);
  const [trailer, setTrailer] = useState('');
  const [copied, setCopied] = useState(null);
  const [selectedTicket, setSelectedTicket] = useState(null);

  /* ── User & bookings ─────────────────────────────────────────── */
  const [favs, setFavs] = useState([]);
  const [user, setUser] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [authDest, setAuthDest] = useState(null);

  /* ── Credits / Loyalty Points System ─────────────────────────── */
  const [credits, setCredits] = useState(() => lsGet('cb_credits', 0));

  /* ── Free ticket booking record ───────────────────────────────── */
  const [freeBookings, setFreeBookings] = useState(() => lsGet('cb_free_bookings', []));

  /* ── Profile editing ─────────────────────────────────────────── */
  const [editForm, setEditForm] = useState({ name: '', email: '', phone: '' });
  const [editErrors, setEditErrors] = useState({});

  /* ── Discount / coupon ───────────────────────────────────────── */
  const [appliedOffer, setAppliedOffer] = useState(null);
  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');
  const [offerTab, setOfferTab] = useState('student');
  const [offersOpen, setOffersOpen] = useState(true);

  /* ── Snack functions ──────────────────────────────────────────── */
  const addSnack = (snack) => {
    setSelectedSnacks(prev => {
      const exists = prev.find(s => s.id === snack.id);
      if (exists) return prev.map(s => s.id === snack.id ? { ...s, qty: s.qty + 1 } : s);
      return [...prev, { ...snack, qty: 1 }];
    });
    showSnackbar(`Added ${snack.name} to order`, 'success');
  };

  const removeSnack = (id) => {
    setSelectedSnacks(prev =>
      prev.map(s => s.id === id ? { ...s, qty: s.qty - 1 } : s).filter(s => s.qty > 0)
    );
    const snack = SNACKS.find(s => s.id === id);
    if (snack) showSnackbar(`Removed ${snack.name} from order`, 'info');
  };

  const snacksTotal = selectedSnacks.reduce((sum, s) => sum + s.price * s.qty, 0);

  /* ── Restore session ─────────────────────────────────────────── */
  useEffect(() => {
    setUser(lsGet('cb_session', null));
    setBookings(lsGet('cb_bookings', []));
    setCredits(lsGet('cb_credits', 0));
    setFreeBookings(lsGet('cb_free_bookings', []));
    setSelectedSnacks(lsGet('cb_snacks', []));
  }, []);

  useEffect(() => {
    if (user) setEditForm({ name: user.name || '', email: user.email || '', phone: user.phone || '' });
  }, [user]);

  useEffect(() => { lsSet('cb_credits', credits); }, [credits]);
  useEffect(() => { lsSet('cb_free_bookings', freeBookings); }, [freeBookings]);
  useEffect(() => { lsSet('cb_snacks', selectedSnacks); }, [selectedSnacks]);

  /* ── Check if a specific seat is booked ──────────────────────── */
  const isSeatBooked = useCallback((seatId, showDate, showTime, theaterId, movieId) =>
    bookings.some(bk =>
      bk.theater.id === theaterId &&
      bk.showDate === showDate &&
      bk.show.time === showTime &&
      (!movieId || bk.movie?.id === movieId) &&
      bk.seats.some(s => s.id === seatId)
    ), [bookings]);

  /* ── Get all booked seats for a show ─────────────────────────── */
  const getBookedSeatsForShow = useCallback((showDate, showTime, theaterId, movieId) =>
    bookings
      .filter(bk =>
        bk.theater.id === theaterId &&
        bk.showDate === showDate &&
        bk.show.time === showTime &&
        (!movieId || bk.movie?.id === movieId)
      )
      .flatMap(bk => bk.seats.map(s => s.id)),
    [bookings]);

  /* ── Build seat layout — uses initShowSeats so card count matches ── */
  const rebuildLayout = useCallback(() => {
    if (!theater || !show || !movie) return;

    // initShowSeats ensures the map exists with the same RNG logic
    initShowSeats(theater.id, show.time, movie.id, date, show.available);

    const showKey = buildShowKey(theater.id, show.time, movie.id, date);
    const seatMap = SEAT_STORE.get(showKey);

    // Apply any bookings from localStorage on top
    const bookedSeats = getBookedSeatsForShow(date, show.time, theater.id, movie?.id);
    bookedSeats.forEach(seatId => seatMap.set(seatId, 'booked'));

    setLayout(Array.from({ length: 5 }, (_, ri) =>
      Array.from({ length: 10 }, (_, si) => {
        const row = String.fromCharCode(65 + ri);
        const id = `${row}${si + 1}`;
        return { row, number: si + 1, id, status: seatMap.get(id) || 'available', cfg: SEAT_CFG[row] };
      })
    ));
    setSeats([]);
    setLockedSeats([]);
    setFreeTicketsApplied(0);
    setAppliedOffer(null);
    setCouponInput('');
    setCouponError('');
    setCouponSuccess('');
    setSelectedSnacks([]);
    showSnackbar('Seat layout updated', 'info');
  }, [theater, show, movie, date, getBookedSeatsForShow]);

  useEffect(() => { rebuildLayout(); }, [rebuildLayout]);

  /* ── Lock seat with timeout ──────────────────────────────────── */
  const lockSeat = useCallback((seatId) => {
    if (lockTimeoutsRef.current[seatId]) clearTimeout(lockTimeoutsRef.current[seatId]);
    lockTimeoutsRef.current[seatId] = setTimeout(() => {
      setLockedSeats(prev => prev.filter(id => id !== seatId));
      if (theater && show && movie) {
        const showKey = buildShowKey(theater.id, show.time, movie.id, date);
        const seatMap = SEAT_STORE.get(showKey);
        if (seatMap && seatMap.get(seatId) === 'locked') {
          seatMap.set(seatId, 'available');
          showSnackbar(`Seat ${seatId} unlocked after timeout`, 'warning');
        }
      }
      delete lockTimeoutsRef.current[seatId];
    }, 300000);
    setLockedSeats(prev => [...prev, seatId]);
    showSnackbar(`Seat ${seatId} locked for 5 minutes`, 'info');
  }, [theater, show, movie, date]);

  const unlockSeat = useCallback((seatId) => {
    if (lockTimeoutsRef.current[seatId]) {
      clearTimeout(lockTimeoutsRef.current[seatId]);
      delete lockTimeoutsRef.current[seatId];
    }
    setLockedSeats(prev => prev.filter(id => id !== seatId));
  }, []);

  /* ── Price calculations ──────────────────────────────────────── */
  const basePrice = show?.price || 0;
  const totalSelectedSeats = seats.length;
  const paidTickets = Math.max(0, totalSelectedSeats - freeTicketsApplied);
  const freeTickets = Math.min(freeTicketsApplied, totalSelectedSeats);

  const ticketSubtotal = seats.reduce((s, st) => {
    const seatIndex = seats.findIndex(s => s.id === st.id);
    const isFree = seatIndex < freeTickets;
    return s + (isFree ? 0 : Math.round(basePrice * st.cfg.mult));
  }, 0);

  const subtotal = ticketSubtotal + snacksTotal;
  const convFee = Math.round(subtotal * 0.05);
  const gst = Math.round(subtotal * 0.18);
  const discountAmt = appliedOffer ? calcDiscount(appliedOffer, subtotal) : 0;
  const grandTotal = Math.max(0, subtotal + convFee + gst - discountAmt);

  /* ── Movie filter ────────────────────────────────────────────── */
  const filtered = movies.filter(m => {
    const q = query.toLowerCase();
    if (!(m.title.toLowerCase().includes(q) || m.genre.toLowerCase().includes(q))) return false;
    if (filter === 'now-showing') return m.status === 'now-showing';
    if (filter === 'coming-soon') return m.status === 'coming-soon';
    if (filter === 'telugu') return m.language === 'Telugu';
    if (filter === 'hindi') return m.language === 'Hindi';
    if (filter === 'english') return m.language === 'English';
    return true;
  });

  const sectionTitle = {
    'now-showing': `Now Showing in ${city}`,
    'coming-soon': `Coming Soon in ${city}`,
    'telugu': `Telugu Movies in ${city}`,
    'hindi': `Hindi Movies in ${city}`,
    'english': `English Movies in ${city}`,
  }[filter] || `Movies in ${city}`;

  /* ── Ticket status ───────────────────────────────────────────── */
  const getTicketStatus = (bk) => {
    try {
      const now = new Date();
      const year = new Date().getFullYear();
      let dateStr = bk.showDate.replace(/^Today,\s*/i, '').replace(/^Tomorrow,\s*/i, '');
      const showStart = new Date(`${dateStr} ${year}`);
      const timeParts = bk.show.time.match(/(\d+):(\d+)\s*(AM|PM)/i);
      if (timeParts) {
        let h = parseInt(timeParts[1]);
        const m = parseInt(timeParts[2]);
        const period = timeParts[3].toUpperCase();
        if (period === 'PM' && h !== 12) h += 12;
        if (period === 'AM' && h === 12) h = 0;
        showStart.setHours(h, m, 0, 0);
      }
      const showEnd = new Date(showStart.getTime() + 3 * 60 * 60 * 1000);
      if (now < showStart) return { label: 'Confirmed', color: '#10b981' };
      if (now <= showEnd) return { label: 'Show In Progress', color: '#f59e0b' };
      return { label: 'Expired', color: '#6b7280' };
    } catch { return { label: 'Confirmed', color: '#10b981' }; }
  };

  /* ── Validation ──────────────────────────────────────────────── */
  const okEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
  const okPhone = (v) => /^[6-9]\d{9}$/.test(v.replace(/\s/g, ''));
  const validateEdit = (f, v) => {
    if (f === 'name') return !v ? 'Name is required' : v.trim().length < 2 ? 'At least 2 characters' : '';
    if (f === 'email') return !okEmail(v) ? 'Enter a valid email' : '';
    if (f === 'phone') return v && !okPhone(v) ? 'Enter a valid 10-digit mobile number' : '';
    return '';
  };
  const chgEdit = (f, v) => {
    setEditForm(p => ({ ...p, [f]: v }));
    if (editErrors[f]) setEditErrors(p => ({ ...p, [f]: validateEdit(f, v) }));
  };
  const saveProfile = () => {
    const errs = {};
    if (!editForm.name) errs.name = 'Name is required';
    else if (editForm.name.trim().length < 2) errs.name = 'At least 2 characters';
    if (!okEmail(editForm.email)) errs.email = 'Enter a valid email';
    if (editForm.phone && !okPhone(editForm.phone)) errs.phone = 'Enter a valid 10-digit mobile number';
    setEditErrors(errs);
    if (Object.keys(errs).length) return;
    const updatedUser = { ...user, ...editForm };
    setUser(updatedUser);
    lsSet('cb_session', updatedUser);
    const users = lsGet('cb_users', []);
    lsSet('cb_users', users.map(u => u.email === updatedUser.email ? updatedUser : u));
    go('profile');
    showSnackbar('Profile updated successfully!', 'success');
  };

  /* ── Download ticket ─────────────────────────────────────────── */
  const downloadTicket = (bk) => {
    const status = getTicketStatus(bk);
    const qrValue = `CINEBOOK-${bk.id}-${bk.movie.id}-${bk.seats.map(s => s.id).join(',')}`;
    const snacksHtml = bk.snacks && bk.snacks.length > 0 ? `
      <div class="row"><span class="label">🍿 Snacks</span><span class="value">${bk.snacks.map(s => `${s.name} x${s.qty}`).join(', ')}</span></div>
      <div class="row"><span class="label">Snacks Total</span><span class="value">₹${bk.snacksTotal}</span></div>
    ` : '';
    const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>CineBook Ticket - ${bk.id}</title>
<style>*{margin:0;padding:0;box-sizing:border-box;}body{font-family:-apple-system,sans-serif;background:#f3f4f6;display:flex;justify-content:center;align-items:center;min-height:100vh;padding:20px;}.ticket{background:white;border-radius:20px;max-width:400px;width:100%;overflow:hidden;box-shadow:0 20px 40px rgba(0,0,0,0.1);}.header{background:linear-gradient(135deg,#ff0080,#ff8c00);padding:24px;color:white;text-align:center;}.content{padding:24px;}.badge{display:inline-block;padding:4px 12px;border-radius:20px;font-size:12px;font-weight:700;margin-bottom:16px;background:${status.color};color:white;}.row{display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px dashed #e5e7eb;}.label{color:#6b7280;font-size:13px;}.value{font-weight:700;color:#111;}.bid{color:#ff0080;font-family:monospace;}.total-row{background:#f9fafb;border-radius:10px;padding:14px;margin:14px 0;display:flex;justify-content:space-between;}.total-amt{font-size:22px;font-weight:800;color:#ff0080;}.qr{text-align:center;margin:20px 0;padding:16px;background:#f9fafb;border-radius:12px;}.footer{background:#f9fafb;padding:14px;text-align:center;font-size:11px;color:#9ca3af;border-top:1px solid #e5e7eb;}@media print{body{background:white;padding:0;}.ticket{box-shadow:none;}}</style></head>
<body><div class="ticket"><div class="header"><div style="font-size:13px;opacity:.9;margin-bottom:6px">🎬 CineBook</div><h1 style="font-size:22px;margin:8px 0 4px">${bk.movie.title}</h1><p style="opacity:.9;font-size:13px">${bk.theater.name}</p></div>
<div class="content"><div class="badge">${status.label}</div>
<div class="row"><span class="label">Booking ID</span><span class="value bid">${bk.id}</span></div>
<div class="row"><span class="label">Date</span><span class="value">${bk.showDate}</span></div>
<div class="row"><span class="label">Time</span><span class="value">${bk.show.time}</span></div>
<div class="row"><span class="label">Format</span><span class="value">${bk.show.type}</span></div>
<div class="row"><span class="label">Seats</span><span class="value">${bk.seats.map(s => s.id).join(', ')}</span></div>
${bk.freeTickets > 0 ? `<div class="row" style="color:#10b981"><span class="label">Free Tickets</span><span class="value">${bk.freeTickets} ticket(s)</span></div>` : ''}
${snacksHtml}
${bk.discountAmt > 0 ? `<div class="row" style="color:#10b981"><span class="label">Discount</span><span class="value">- ₹${bk.discountAmt}</span></div>` : ''}
<div class="total-row"><span>Total Paid</span><span class="total-amt">₹${bk.grandTotal}</span></div>
<div class="qr"><div style="font-size:48px">📱</div><p style="font-family:monospace;font-size:11px;color:#9ca3af;margin-top:8px;word-break:break-all">QR: ${qrValue}</p></div>
</div><div class="footer">Booked on ${bk.bookingDate} · CineBook</div></div>
<script>window.onload=()=>window.print();<\/script></body></html>`;
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `CineBook-${bk.id}.html`;
    a.click();
    URL.revokeObjectURL(url);
    showSnackbar('Ticket downloaded successfully!', 'success');
  };

  /* ── Event handlers ──────────────────────────────────────────── */
  const onMovieClick = m => {
    setMovie(m);
    go('detail');
    showSnackbar(`Now viewing: ${m.title}`, 'info');
  };

  const onBookNow = () => {
    if (!user) {
      setAuthDest('theaters');
      go('auth');
      showSnackbar('Please sign in to continue booking', 'warning');
    } else {
      go('theaters');
      showSnackbar('Select your preferred theater and show time', 'info');
    }
  };

  const onPickTheater = (t, s) => {
    // Navigate to the dedicated /seats route (Step 1 of 3-page funnel)
    navigate('/seats', {
      state: { movie, theater: t, show: s, date }
    });
  };

  /* ── Seat click ──────────────────────────────────────────────── */
  const onSeatClick = (st) => {
    if (st.status === 'booked') return;
    const showKey = buildShowKey(theater.id, show.time, movie.id, date);
    const seatMap = SEAT_STORE.get(showKey);
    const currentStatus = seatMap?.get(st.id);
    const isAlreadyBooked = isSeatBooked(st.id, date, show.time, theater.id, movie?.id);

    if (currentStatus === 'booked' || currentStatus === 'locked' || isAlreadyBooked) {
      rebuildLayout();
      showSnackbar(`Sorry! Seat ${st.id} is no longer available.`, 'error');
      return;
    }

    const alreadySelected = seats.find(x => x.id === st.id);

    if (alreadySelected) {
      seatMap?.set(st.id, 'available');
      unlockSeat(st.id);
      setSeats(prev => prev.filter(x => x.id !== st.id));
      if (freeTicketsApplied > seats.length - 1) {
        setFreeTicketsApplied(Math.max(0, seats.length - 1));
      }
      showSnackbar(`Seat ${st.id} deselected`, 'info');
    } else {
      if (seats.length >= 10) {
        showSnackbar('Maximum 10 seats allowed per booking', 'warning');
        return;
      }
      if (isAlreadyBooked) {
        showSnackbar(`Seat ${st.id} is already booked.`, 'error');
        return;
      }
      seatMap?.set(st.id, 'locked');
      lockSeat(st.id);
      setSeats(prev => [...prev, { ...st, status: 'locked' }]);
      showSnackbar(`Seat ${st.id} selected`, 'success');
    }

    setLayout(prev => prev.map(row =>
      row.map(cell => cell.id === st.id
        ? { ...cell, status: alreadySelected ? 'available' : 'locked' }
        : cell
      )
    ));
  };

  /* ── Validate selected seats before payment ──────────────────── */
  const validateSelectedSeats = useCallback(() => {
    const unavailableSeats = seats.filter(seat =>
      isSeatBooked(seat.id, date, show.time, theater.id, movie?.id)
    );
    if (unavailableSeats.length > 0) {
      showSnackbar(`Seats already booked: ${unavailableSeats.map(s => s.id).join(', ')}`, 'error');
      const availableSeats = seats.filter(seat =>
        !isSeatBooked(seat.id, date, show.time, theater.id, movie?.id)
      );
      const showKey = buildShowKey(theater.id, show.time, movie.id, date);
      const seatMap = SEAT_STORE.get(showKey);
      unavailableSeats.forEach(seat => {
        seatMap?.set(seat.id, 'booked');
        unlockSeat(seat.id);
      });
      setSeats(availableSeats);
      setFreeTicketsApplied(Math.min(freeTicketsApplied, availableSeats.length));
      rebuildLayout();
      return false;
    }
    return true;
  }, [seats, isSeatBooked, date, show, theater, movie, unlockSeat, rebuildLayout, freeTicketsApplied]);

  const applyOffer = offerOrCode => {
    const code = typeof offerOrCode === 'string' ? offerOrCode.toUpperCase().trim() : offerOrCode.code;
    const offer = CHECKOUT_OFFERS.find(o => o.code === code);
    setCouponError('');
    setCouponSuccess('');
    if (!offer) {
      setCouponError('Invalid coupon code. Please try again.');
      showSnackbar('Invalid coupon code', 'error');
      return;
    }
    if (subtotal < offer.minAmount) {
      setCouponError(`Minimum booking amount ₹${offer.minAmount} required.`);
      showSnackbar(`Minimum booking amount ₹${offer.minAmount} required`, 'warning');
      return;
    }
    const d = calcDiscount(offer, subtotal);
    if (d <= 0) {
      setCouponError('This offer is not applicable on your current selection.');
      showSnackbar('Offer not applicable', 'warning');
      return;
    }
    setAppliedOffer(offer);
    setCouponSuccess(`🎉 ${offer.label} applied! You save ₹${d}`);
    setCouponInput('');
    showSnackbar(`🎉 ${offer.label} applied! You save ₹${d}`, 'success');
  };

  const removeOffer = () => {
    setAppliedOffer(null);
    setCouponSuccess('');
    setCouponError('');
    showSnackbar('Offer removed', 'info');
  };

  /* ── Credits / Loyalty System Functions ───────────────────────── */
  const handleApplyFreeTicket = () => {
    if (seats.length === 0) { showSnackbar('Please select seats first', 'warning'); return false; }
    if (freeTicketsApplied >= seats.length) { showSnackbar('All selected seats are already free', 'warning'); return false; }
    if (credits >= 80) {
      setCredits(prev => prev - 80);
      setFreeTicketsApplied(prev => Math.min(prev + 1, seats.length));
      showSnackbar(`🎉 Free ticket applied! ${freeTicketsApplied + 1} of ${seats.length} seats free`, 'success');
      return true;
    } else {
      showSnackbar(`❌ Not enough credits! Need 80 credits (You have ${credits})`, 'error');
      return false;
    }
  };

  /* ── handleProceed — navigates to /payment instead of booking inline ── */
  const handleProceed = () => {
    if (!user) {
      setAuthDest('seats');
      go('auth');
      showSnackbar('Please sign in to continue booking', 'warning');
      return;
    }
    // Navigate to Step 1: dedicated SeatsPage
    navigate('/seats', {
      state: { movie, theater, show, date }
    });
  };

  const onLogin = u => {
    setUser(u);
    lsSet('cb_session', u);
    go(authDest || 'home');
    setAuthDest(null);
    showSnackbar(`Welcome back, ${u.name}!`, 'success');
  };

  const onLogout = () => {
    setUser(null);
    localStorage.removeItem('cb_session');
    go('home');
    showSnackbar('Logged out successfully', 'info');
  };

  const onCopy = code => {
    navigator.clipboard.writeText(code).catch(() => {});
    setCopied(code);
    setTimeout(() => setCopied(null), 2000);
    showSnackbar(`Code ${code} copied!`, 'success');
  };

  const toggleFav = id => {
    const isFav = favs.includes(id);
    setFavs(p => isFav ? p.filter(x => x !== id) : [...p, id]);
    const mv = movies.find(m => m.id === id);
    showSnackbar(
      isFav ? `${mv?.title} removed from watchlist` : `${mv?.title} added to watchlist`,
      isFav ? 'info' : 'success'
    );
  };

  /* ── Cleanup timeouts on unmount ─────────────────────────────── */
  useEffect(() => {
    return () => Object.values(lockTimeoutsRef.current).forEach(clearTimeout);
  }, []);

  /* ══════════════════════════════════════════════════════════════
     TICKET MODAL
     ══════════════════════════════════════════════════════════════ */
  const SimpleTicketModal = ({ bk, onClose }) => {
    const status = getTicketStatus(bk);
    const isExpired = status.label === 'Expired';
    const qrValue = `CINEBOOK-${bk.id}-${bk.movie.id}-${bk.seats.map(s => s.id).join(',')}`;
    return (
      <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '16px' }} onClick={onClose}>
        <div style={{ background: '#1a1a1a', padding: '28px', borderRadius: '16px', maxWidth: '420px', width: '100%', color: 'white', maxHeight: '90vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
          <div style={{ textAlign: 'center', marginBottom: '20px', paddingBottom: '16px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
            <div style={{ fontSize: '12px', opacity: 0.5, marginBottom: '6px' }}>🎬 CineBook</div>
            <h2 style={{ fontSize: '20px', marginBottom: '4px' }}>{bk.movie.title}</h2>
            <p style={{ color: '#ff8c00', fontSize: '13px', marginBottom: '10px' }}>{bk.theater.name}</p>
            <span style={{ background: status.color, color: 'white', padding: '3px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 700 }}>{status.label}</span>
          </div>
          <div style={{ display: 'grid', gap: '8px', marginBottom: '20px' }}>
            {[
              ['Booking ID', <span key="bid" style={{ color: '#ff8c00', fontFamily: 'monospace', fontWeight: 800 }}>{bk.id}</span>],
              ['Type', bk.type === 'free' ? '🎁 Free Ticket' : '💳 Paid Ticket'],
              ['Date', bk.showDate],
              ['Time', bk.show.time],
              ['Format', bk.show.type],
              ['Seats', bk.seats.map((s, idx) => idx < bk.freeTickets ? `${s.id}🎁` : s.id).join(', ')],
            ].map(([label, val]) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
                <span style={{ fontSize: '12px', opacity: 0.6 }}>{label}</span>
                <span style={{ fontSize: '13px', fontWeight: 600 }}>{val}</span>
              </div>
            ))}
            {bk.snacks && bk.snacks.length > 0 && (
              <div style={{ padding: '8px 12px', background: 'rgba(255,140,0,0.1)', borderRadius: '8px', border: '1px solid rgba(255,140,0,0.2)' }}>
                <div style={{ fontSize: '12px', color: '#ff8c00', marginBottom: '8px' }}>🍿 Snacks Order</div>
                {bk.snacks.map(s => (
                  <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
                    <span>{s.name} x{s.qty}</span>
                    <span>₹{s.price * s.qty}</span>
                  </div>
                ))}
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px', paddingTop: '4px', borderTop: '1px solid rgba(255,140,0,0.2)' }}>
                  <span>Snacks Total</span><span>₹{bk.snacksTotal}</span>
                </div>
              </div>
            )}
            {bk.freeTickets > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: 'rgba(16,185,129,0.1)', borderRadius: '8px', border: '1px solid rgba(16,185,129,0.2)' }}>
                <span style={{ fontSize: '12px', color: '#10b981' }}>🎁 Free Tickets</span>
                <span style={{ fontSize: '13px', fontWeight: 700, color: '#10b981' }}>{bk.freeTickets}</span>
              </div>
            )}
            {bk.creditsUsed > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: 'rgba(255,140,0,0.1)', borderRadius: '8px', border: '1px solid rgba(255,140,0,0.2)' }}>
                <span style={{ fontSize: '12px', color: '#ff8c00' }}>⭐ Credits Used</span>
                <span style={{ fontSize: '13px', fontWeight: 700, color: '#ff8c00' }}>{bk.creditsUsed}</span>
              </div>
            )}
            {bk.discountAmt > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: 'rgba(16,185,129,0.1)', borderRadius: '8px', border: '1px solid rgba(16,185,129,0.2)' }}>
                <span style={{ fontSize: '12px', color: '#10b981' }}>🏷️ Discount</span>
                <span style={{ fontSize: '13px', fontWeight: 700, color: '#10b981' }}>- ₹{bk.discountAmt}</span>
              </div>
            )}
            {bk.creditsEarned > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: 'rgba(255,140,0,0.1)', borderRadius: '8px', border: '1px solid rgba(255,140,0,0.2)' }}>
                <span style={{ fontSize: '12px', color: '#ff8c00' }}>⭐ Credits Earned</span>
                <span style={{ fontSize: '13px', fontWeight: 700, color: '#ff8c00' }}>+{bk.creditsEarned}</span>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 12px', background: 'rgba(255,140,0,0.1)', borderRadius: '8px', border: '1px solid rgba(255,140,0,0.2)' }}>
              <span style={{ fontWeight: 700 }}>Total Paid</span>
              <span style={{ fontSize: '18px', fontWeight: 800, color: '#ff8c00' }}>₹{bk.grandTotal || 0}</span>
            </div>
          </div>
          <div style={{ textAlign: 'center', marginBottom: '20px', padding: '16px', background: 'rgba(255,255,255,0.05)', borderRadius: '12px' }}>
            <div style={{ opacity: isExpired ? 0.3 : 1, filter: isExpired ? 'grayscale(1)' : 'none', display: 'inline-block' }}>
              <QRCode value={qrValue} size={150} greyed={isExpired} />
            </div>
            <p style={{ fontSize: '12px', opacity: 0.6, marginTop: '10px' }}>
              {isExpired ? '🔒 QR code has expired' : '📱 Show this QR at the theater entrance'}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button onClick={() => downloadTicket(bk)} style={{ flex: 1, background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', color: 'white', padding: '10px', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, fontSize: '13px' }}>
              ⬇ Download
            </button>
            <button onClick={onClose} style={{ flex: 1, background: '#ff8c00', border: 'none', color: 'white', padding: '10px', borderRadius: '8px', cursor: 'pointer', fontWeight: 700, fontSize: '13px' }}>
              Close
            </button>
          </div>
        </div>
      </div>
    );
  };

  /* ══════════════════════════════════════════════════════════════
     CREDITS PANEL
     ══════════════════════════════════════════════════════════════ */
  const CreditsPanel = () => (
    <div className="credits-panel" style={{
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      borderRadius: '12px', padding: '16px', marginBottom: '20px', color: 'white'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <div>
          <h3 style={{ margin: 0, fontSize: '16px' }}>⭐ My Credits</h3>
          <p style={{ margin: '4px 0 0', fontSize: '12px', opacity: 0.9 }}>Earn 20 credits per paid ticket</p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '28px', fontWeight: 'bold' }}>{credits}</div>
          <div style={{ fontSize: '11px', opacity: 0.9 }}>credits</div>
        </div>
      </div>
      {seats.length > 0 && (
        <div style={{ marginBottom: '12px', background: 'rgba(255,255,255,0.2)', borderRadius: '8px', padding: '8px', textAlign: 'center' }}>
          <div style={{ fontSize: '13px' }}>🎟️ {freeTicketsApplied} of {seats.length} seats free</div>
          <div style={{ fontSize: '11px', opacity: 0.9 }}>Paid: {paidTickets} · Free: {freeTickets}</div>
        </div>
      )}
      <button
        onClick={handleApplyFreeTicket}
        disabled={credits < 80 || seats.length === 0 || freeTicketsApplied >= seats.length}
        style={{
          width: '100%', padding: '10px',
          background: (credits >= 80 && seats.length > 0 && freeTicketsApplied < seats.length) ? '#ffd700' : 'rgba(255,255,255,0.3)',
          border: 'none', borderRadius: '8px',
          color: (credits >= 80 && seats.length > 0 && freeTicketsApplied < seats.length) ? '#333' : 'rgba(255,255,255,0.7)',
          fontWeight: 'bold',
          cursor: (credits >= 80 && seats.length > 0 && freeTicketsApplied < seats.length) ? 'pointer' : 'not-allowed',
          transition: 'all 0.2s'
        }}
      >
        🎁 Apply Free Ticket (80 Credits)
      </button>
      <p style={{ fontSize: '10px', textAlign: 'center', marginTop: '8px', opacity: 0.8 }}>
        {credits < 80 ? `Need ${80 - credits} more credits` :
         seats.length === 0 ? 'Select seats first' :
         freeTicketsApplied >= seats.length ? 'All seats are free!' :
         `Apply free ticket to ${freeTicketsApplied + 1} of ${seats.length} seats`}
      </p>
    </div>
  );

  /* ══════════════════════════════════════════════════════════════
     DISCOUNT PANEL
     ══════════════════════════════════════════════════════════════ */
  const DiscountPanel = () => {
    const studentOffers = CHECKOUT_OFFERS.filter(o => o.category === 'student');
    const cardOffers    = CHECKOUT_OFFERS.filter(o => o.category === 'card');
    const generalOffers = CHECKOUT_OFFERS.filter(o => o.category === 'general');
    const tabs = [
      { key: 'student', label: 'Student',     icon: '🎓', count: studentOffers.length },
      { key: 'card',    label: 'Bank & Cards', icon: '💳', count: cardOffers.length },
      { key: 'general', label: 'Deals',        icon: '⚡', count: generalOffers.length },
    ];
    const visibleOffers = offerTab === 'student' ? studentOffers : offerTab === 'card' ? cardOffers : generalOffers;
    return (
      <div className="disc-panel">
        <CreditsPanel />
        <button className="disc-toggle" onClick={() => setOffersOpen(p => !p)}>
          <div className="disc-toggle-l">
            <Tag size={16} style={{ color: '#ff8c00' }} />
            <span>Offers &amp; Discounts</span>
            {appliedOffer && <span className="disc-applied-chip">1 Applied ✓</span>}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            {!appliedOffer && <span className="disc-save-hint">Save up to ₹200</span>}
            {offersOpen ? <ChevronUp size={16} opacity={0.6} /> : <ChevronDown size={16} opacity={0.6} />}
          </div>
        </button>
        {offersOpen && (
          <div className="disc-body">
            {appliedOffer && (
              <div className="applied-banner" style={{ background: appliedOffer.gradient }}>
                <div className="applied-banner-l">
                  <span className="applied-icon">{appliedOffer.icon}</span>
                  <div>
                    <div className="applied-name">{appliedOffer.label}</div>
                    <div className="applied-save">You save ₹{calcDiscount(appliedOffer, subtotal)}!</div>
                  </div>
                </div>
                <button className="applied-remove" onClick={removeOffer}>✕ Remove</button>
              </div>
            )}
            <div className="coupon-row">
              <div className="coupon-input-wrap">
                <Tag size={14} style={{ color: '#ff8c00', flexShrink: 0 }} />
                <input className="coupon-input" placeholder="Enter coupon code…" value={couponInput}
                  onChange={e => { setCouponInput(e.target.value.toUpperCase()); setCouponError(''); setCouponSuccess(''); }}
                  onKeyDown={e => e.key === 'Enter' && couponInput && applyOffer(couponInput)} />
              </div>
              <button className="coupon-apply-btn" disabled={!couponInput.trim()} onClick={() => applyOffer(couponInput)}>Apply</button>
            </div>
            {couponError   && <p className="coupon-err"><AlertCircle size={12} />{couponError}</p>}
            {couponSuccess && <p className="coupon-suc"><CheckCircle size={12} />{couponSuccess}</p>}
            <div className="off-tabs">
              {tabs.map(t => (
                <button key={t.key} className={`off-tab ${offerTab === t.key ? 'active' : ''}`} onClick={() => setOfferTab(t.key)}>
                  <span>{t.icon}</span><span>{t.label}</span><span className="off-tab-count">{t.count}</span>
                </button>
              ))}
            </div>
            <div className="offer-cards-list">
              {visibleOffers.map(offer => {
                const isActive = appliedOffer?.id === offer.id;
                const eligible = subtotal >= offer.minAmount && seats.length > 0;
                const saving   = eligible ? calcDiscount(offer, subtotal) : null;
                return (
                  <div key={offer.id} className={`offer-card ${isActive ? 'active' : ''} ${!eligible && seats.length > 0 ? 'ineligible' : ''}`}>
                    <div className="offer-card-top">
                      <div className="offer-card-icon" style={{ background: offer.gradient }}>{offer.icon}</div>
                      <div className="offer-card-info">
                        <div className="offer-card-name">{offer.label}<span className="offer-badge" style={{ background: offer.gradient }}>{offer.badge}</span></div>
                        <div className="offer-card-desc">{offer.desc}</div>
                        <div className="offer-card-code" onClick={() => onCopy(offer.code)}>
                          <span className="oc-code">{offer.code}</span>
                          {copied === offer.code
                            ? <span className="oc-copied"><Check size={11} /> Copied!</span>
                            : <span className="oc-copy"><Copy size={11} /> Copy</span>}
                        </div>
                      </div>
                      <div className="offer-card-right">
                        {saving !== null && <div className="offer-saving" style={{ color: offer.color }}>-₹{saving}</div>}
                        {!isActive
                          ? <button className="offer-apply-btn" style={{ background: eligible ? offer.gradient : undefined }}
                              disabled={!eligible} onClick={() => applyOffer(offer)}>
                              {eligible ? 'Apply' : seats.length === 0 ? 'Select seats' : `Min ₹${offer.minAmount}`}
                            </button>
                          : <button className="offer-remove-btn" onClick={removeOffer}>Remove</button>}
                      </div>
                    </div>
                    <div className="offer-card-validity">{offer.validity}</div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  };

  /* ══════════════════════════════════════════════════════════════
     THEATERS VIEW
     — countAvailableSeats now reads from SEAT_STORE so count
       matches the seat layout exactly
     ══════════════════════════════════════════════════════════════ */
  const TheatersView = () => (
    <div className="page">
      <button className="back-btn" onClick={() => go('detail')}>← Back</button>
      <div className="th-head">
        <h2 className="page-title">{movie?.title || 'Select Theater'}</h2>
        <DateSelector selectedDate={date} onDateChange={setDate} />
      </div>
      <div className="th-list">
        {THEATERS && THEATERS.length > 0 ? (
          THEATERS.filter(t => t.city === city).map(t => (
            <div key={t.id} className="th-card">
              <div className="th-card-header">
                <h3 className="th-name">{t.name}</h3>
                <p className="th-loc"><MapPin size={13} />{t.location} · {t.distance}</p>
              </div>
              <div className="fac-row">
                {t.facilities?.map(f => <span key={f} className="fac">{f}</span>)}
              </div>
              <div className="shows-row">
                {t.shows?.map((s, i) => {
                  // ✅ FIX: read live count from SEAT_STORE — same data as seat layout
                  const available = countAvailableSeats(t.id, s.time, movie.id, date, s.available);
                  const isLowAvailability = available < 10;
                  const showFormat = s.type || (
                    s.price === 150 ? '2D' :
                    s.price === 200 ? '3D' :
                    s.price === 250 ? 'IMAX' : '4DX'
                  );
                  return (
                    <button
                      key={i}
                      className={`show-btn ${isLowAvailability ? 'hot' : ''}`}
                      onClick={() => onPickTheater(t, s)}
                      disabled={available === 0}
                      title={available === 0 ? 'Sold out' : `${available} seats left`}
                    >
                      <div className="sh-time">{s.time}</div>
                      <div className="sh-type">{showFormat}</div>
                      <div className="sh-price">₹{s.price}</div>
                      {available === 0
                        ? <div className="sh-badge" style={{ background: '#6b7280' }}>Sold out</div>
                        : isLowAvailability && <div className="sh-badge">{available} left</div>
                      }
                    </button>
                  );
                })}
              </div>
            </div>
          ))
        ) : (
          <div className="empty-state"><p>No theaters available for this movie</p></div>
        )}
      </div>
    </div>
  );

  /* ══════════════════════════════════════════════════════════════
     SEATS VIEW
     ══════════════════════════════════════════════════════════════ */
  const SeatsView = () => {
    const groups = seats.reduce((a, s, idx) => {
      const k = s.cfg.label, p = Math.round(basePrice * s.cfg.mult);
      const isFree = idx < freeTickets;
      if (!a[k]) a[k] = { ids: [], price: p, freeCount: 0, paidCount: 0 };
      a[k].ids.push(s.id);
      if (isFree) { a[k].freeCount++; } else { a[k].paidCount++; }
      return a;
    }, {});

    const bookedSeatsForShow = getBookedSeatsForShow(date, show.time, theater.id, movie?.id);

    return (
      <div className="page seat-pg">
        <button className="back-btn" onClick={() => go('theaters')}>← Back</button>
        <div className="seat-head">
          <h2 className="page-title">{movie?.title}</h2>
          <p className="seat-sub">{theater?.name} · {date} · {show?.time} · {show?.type}</p>
        </div>
        <div className="tier-legend">
          {[['A', 'Premium'], ['C', 'Gold'], ['E', 'Silver']].map(([r, l]) => (
            <div key={r} className="tl-item">
              <div className="tl-swatch" style={{ background: SEAT_CFG[r]?.color + '28', border: `2px solid ${SEAT_CFG[r]?.color}` }} />
              <span>{l}</span>
              <span className="tl-price">₹{Math.round(basePrice * (SEAT_CFG[r]?.mult || 1))}</span>
            </div>
          ))}
          <div className="tl-item">
            <div className="tl-swatch" style={{ background: 'rgba(80,80,80,0.3)', border: '2px solid rgba(80,80,80,0.4)' }} />
            <span>Booked</span>
          </div>
        </div>
        <div className="screen-area">
          <div className="screen-bar" />
          <p className="screen-lbl">All eyes this way please!</p>
        </div>
        {layout.length === 0 ? (
          <div className="loading-st"><p>Loading seats…</p></div>
        ) : (
          <div className="sg-scroll">
            <div className="sg">
              {layout.map((row, ri) => (
                <div key={ri} className="srow">
                  <span className="rl" style={{ color: SEAT_CFG[row[0]?.row]?.color }}>{row[0]?.row}</span>
                  {row.map(st => {
                    const sel = !!seats.find(x => x.id === st.id);
                    const seatIndex = seats.findIndex(x => x.id === st.id);
                    const isFree = sel && seatIndex < freeTickets;
                    const lockedByOther = (st.status === 'locked' && !sel) || (lockedSeats.includes(st.id) && !sel);
                    const isBookedInDb = bookedSeatsForShow.includes(st.id);
                    return (
                      <button key={st.id}
                        className={`sb ${lockedByOther || st.status === 'booked' || isBookedInDb ? 'booked' : st.status} ${sel ? 'sel' : ''}`}
                        title={
                          st.status === 'booked' || isBookedInDb ? 'Booked' :
                          lockedByOther ? 'Being selected by someone else' :
                          isFree ? `${st.id} · FREE!` :
                          `${st.id} · ₹${Math.round(basePrice * (st.cfg?.mult || 1))}`
                        }
                        style={sel ? { background: isFree ? '#10b981' : '#ff8c00', borderColor: isFree ? '#10b981' : '#ff8c00' } :
                               st.status === 'available' && !isBookedInDb ? { background: st.cfg?.color + '20', borderColor: st.cfg?.color + '55' } : {}}
                        onClick={() => onSeatClick(st)}
                        disabled={st.status === 'booked' || lockedByOther || isBookedInDb}>
                        {st.number}
                        {isFree && <span style={{ fontSize: '8px', position: 'absolute', bottom: '2px', right: '2px' }}>🎁</span>}
                      </button>
                    );
                  })}
                  <span className="rl" style={{ color: SEAT_CFG[row[0]?.row]?.color }}>{row[0]?.row}</span>
                </div>
              ))}
            </div>
          </div>
        )}
        <div className="st-legend">
          <div className="stl"><div className="sb available" style={{ fontSize: 0, width: 22, height: 18, pointerEvents: 'none' }} /><span>Available</span></div>
          <div className="stl"><div className="sb sel" style={{ fontSize: 0, width: 22, height: 18, pointerEvents: 'none' }} /><span>Selected</span></div>
          <div className="stl"><div className="sb free-sel" style={{ fontSize: 0, width: 22, height: 18, pointerEvents: 'none', background: '#10b981', borderRadius: '4px' }} /><span>Free Ticket</span></div>
          <div className="stl"><div className="sb booked" style={{ fontSize: 0, width: 22, height: 18, pointerEvents: 'none' }} /><span>Booked</span></div>
        </div>

        <SnackSelector snacks={selectedSnacks} onAddSnack={addSnack} onRemoveSnack={removeSnack} />

        <div className="pcalc">
          <div className="pcalc-head">
            <h3>🎟 Booking Summary</h3>
            <span className="sc-badge">{seats.length} / 10 seats</span>
          </div>
          {seats.length === 0 ? (
            <div className="no-seat">
              <div style={{ fontSize: '2.2rem', marginBottom: '0.5rem' }}>👆</div>
              <p>Tap seats above to select them</p>
              <span>Maximum 10 seats per booking</span>
            </div>
          ) : (
            <>
              <div className="breakdown">
                {Object.entries(groups).map(([type, info]) => (
                  <div key={type} className="brow">
                    <div>
                      <div className="btype">{type}</div>
                      <div className="bseats">{info.ids.map(id => <span key={id} className="btag">{id}</span>)}</div>
                    </div>
                    <div className="bright">
                      {info.freeCount > 0 && <div style={{ fontSize: '11px', color: '#10b981' }}>🎁 {info.freeCount} free</div>}
                      {info.paidCount > 0 && <div>₹{info.price} × {info.paidCount} = ₹{info.price * info.paidCount}</div>}
                    </div>
                  </div>
                ))}
              </div>
              <div className="sel-panel">
                <div className="sel-lbl">Selected Seats</div>
                <div className="sel-chips">
                  {seats.map((s, idx) => (
                    <button key={s.id} className={`sel-chip ${idx < freeTickets ? 'free-chip' : ''}`} onClick={() => onSeatClick(s)} title="Click to deselect" style={idx < freeTickets ? { background: '#10b981' } : {}}>
                      {s.id} {idx < freeTickets && '🎁'} <span>×</span>
                    </button>
                  ))}
                </div>
              </div>
              {selectedSnacks.length > 0 && (
                <div className="snacks-summary" style={{ marginTop: '16px', padding: '12px', background: '#fff7e6', borderRadius: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                    <ShoppingBag size={16} color="#ff8c00" />
                    <strong>🍿 Snacks Order</strong>
                  </div>
                  {selectedSnacks.map(s => (
                    <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '4px' }}>
                      <span>{s.name} x{s.qty}</span>
                      <span>₹{s.price * s.qty}</span>
                    </div>
                  ))}
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px', paddingTop: '8px', borderTop: '1px dashed #e0e0e0', fontWeight: 'bold' }}>
                    <span>Snacks Total</span><span>₹{snacksTotal}</span>
                  </div>
                </div>
              )}
              <div className="price-lines">
                <div className="pl"><span>Total Seats</span><span>{seats.length} ({freeTickets} free, {paidTickets} paid)</span></div>
                <div className="pl"><span>Tickets Subtotal</span><span>₹{ticketSubtotal}</span></div>
                {snacksTotal > 0 && <div className="pl"><span>🍿 Snacks Total</span><span>₹{snacksTotal}</span></div>}
                <div className="pl"><span>Subtotal</span><span>₹{subtotal}</span></div>
                <div className="pl dim"><span>Convenience Fee (5%)</span><span>₹{convFee}</span></div>
                <div className="pl dim"><span>GST (18%)</span><span>₹{gst}</span></div>
                {discountAmt > 0 && (
                  <div className="pl discount-line">
                    <span>🏷️ {appliedOffer?.label}{appliedOffer?.type === 'cashback' ? ' (Cashback)' : ''}</span>
                    <span>- ₹{discountAmt}</span>
                  </div>
                )}
                {freeTickets > 0 && (
                  <div className="pl" style={{ color: '#10b981' }}>
                    <span>🎁 Free Ticket Savings</span>
                    <span>- ₹{freeTickets * Math.round(basePrice * (seats[0]?.cfg?.mult || 1))}</span>
                  </div>
                )}
                <div className="pl ptotal">
                  <span>Total Payable</span>
                  <div style={{ textAlign: 'right' }}>
                    {discountAmt > 0 && <div style={{ fontSize: '0.75rem', opacity: 0.5, textDecoration: 'line-through', marginBottom: '1px' }}>₹{subtotal + convFee + gst}</div>}
                    <strong>₹{grandTotal}</strong>
                  </div>
                </div>
                <div className="pl" style={{ color: '#ff8c00', marginTop: '8px', borderTop: '1px dashed #e0e0e0', paddingTop: '8px' }}>
                  <span>⭐ Credits to Earn</span>
                  <span>+{paidTickets * 20}</span>
                </div>
              </div>
            </>
          )}
          <DiscountPanel />
          {seats.length > 0 && (
            <>
              {/* ✅ FIX: onClick now calls handleProceed → navigates to /payment */}
              <button className="pay-main" onClick={handleProceed}>
                <Ticket size={19} /> Proceed to Pay — ₹{grandTotal}
                {discountAmt > 0 && <span className="pay-savings">You save ₹{discountAmt}!</span>}
                <span className="pay-credits" style={{ marginLeft: '8px', fontSize: '12px', background: 'rgba(255,255,255,0.2)', padding: '2px 6px', borderRadius: '4px' }}>
                  +{paidTickets * 20} credits
                </span>
              </button>
              <p className="pay-note">🔒 Secure payment · Instant confirmation · Earn {paidTickets * 20} credits</p>
            </>
          )}
        </div>
        {seats.length > 0 && (
          <div className="sticky-bar">
            <div className="sb-info">
              <div>
                <strong>{seats.length} Seat{seats.length > 1 ? 's' : ''}</strong>
                <p className="sb-seats">{seats.map((s, idx) => idx < freeTickets ? `${s.id}🎁` : s.id).join(', ')}</p>
                {selectedSnacks.length > 0 && (
                  <p className="sb-snacks" style={{ fontSize: '11px', color: '#ff8c00', marginTop: '4px' }}>
                    + {selectedSnacks.length} snack item{selectedSnacks.length > 1 ? 's' : ''}
                  </p>
                )}
              </div>
              <div className="sb-price">
                <span>Total{discountAmt > 0 ? ` (Saved ₹${discountAmt})` : ''}</span>
                <strong>₹{grandTotal}</strong>
                <span style={{ fontSize: '11px', color: '#ff8c00' }}>+{paidTickets * 20} credits</span>
              </div>
            </div>
            {/* ✅ FIX: sticky bar button also uses handleProceed */}
            <button className="sb-btn" onClick={handleProceed}>Proceed to Pay ₹{grandTotal}</button>
          </div>
        )}
      </div>
    );
  };

  /* ══════════════════════════════════════════════════════════════
     CONFIRM VIEW  (fallback — used if user lands on /confirm
     via internal go('confirm') rather than React Router)
     ══════════════════════════════════════════════════════════════ */
  const ConfirmView = () => {
    const bk = lastBooking;
    if (!bk) return (
      <div className="confirm-pg">
        <div className="confirm-card">
          <p style={{ opacity: 0.6, marginBottom: '16px' }}>No booking found.</p>
          <button className="btn-pri" onClick={() => go('home')}>Go Home</button>
        </div>
      </div>
    );
    return (
      <div className="confirm-pg">
        <div className="confirm-card">
          <div className="confirm-icon"><Ticket size={52} /></div>
          <h1>Booking Confirmed!</h1>
          <p className="confirm-sub">Your tickets have been booked successfully</p>
          <div className="ticket-block">
            {[
              ['Booking ID', <strong key="bid" style={{ color: '#ff8c00', fontFamily: 'monospace' }}>{bk.id}</strong>],
              ['Type', bk.type === 'free' ? '🎁 Free Ticket' : '💳 Paid Ticket'],
              ['Movie',   bk.movie.title],
              ['Theater', bk.theater.name],
              ['Date',    bk.showDate],
              ['Show',    `${bk.show.time} (${bk.show.type})`],
              ['Seats',   bk.seats.map((s, idx) => idx < bk.freeTickets ? `${s.id}🎁` : s.id).join(', ')],
            ].map(([l, v]) => (
              <div key={l} className="trow"><span>{l}</span><strong>{v}</strong></div>
            ))}
            {bk.snacks?.length > 0 && (
              <>
                <div className="trow" style={{ color: '#ff8c00' }}>
                  <span>🍿 Snacks Order</span><strong>₹{bk.snacksTotal}</strong>
                </div>
                {bk.snacks.map(s => (
                  <div key={s.id} className="trow" style={{ fontSize: '12px', paddingLeft: '16px' }}>
                    <span>{s.name} x{s.qty}</span><strong>₹{s.price * s.qty}</strong>
                  </div>
                ))}
              </>
            )}
            {bk.freeTickets > 0 && (
              <div className="trow" style={{ color: '#10b981' }}>
                <span>🎁 Free Tickets</span><strong>{bk.freeTickets}</strong>
              </div>
            )}
            {bk.creditsUsed > 0 && (
              <div className="trow" style={{ color: '#ff8c00' }}>
                <span>⭐ Credits Used</span><strong>{bk.creditsUsed}</strong>
              </div>
            )}
            {bk.discountAmt > 0 && (
              <div className="trow" style={{ color: '#10b981' }}>
                <span>🏷️ Discount ({bk.appliedOffer?.label})</span>
                <strong>- ₹{bk.discountAmt}</strong>
              </div>
            )}
            {bk.creditsEarned > 0 && (
              <div className="trow" style={{ color: '#ff8c00' }}>
                <span>⭐ Credits Earned</span><strong>+{bk.creditsEarned}</strong>
              </div>
            )}
            <div className="trow ttotal"><span>Total Paid</span><strong>₹{bk.grandTotal}</strong></div>
          </div>
          <div className="qr-area">
            <QRCode value={`CINEBOOK-${bk.id}-${bk.movie.id}-${bk.seats.map(s => s.id).join(',')}`} size={180} />
            <p>Show this QR code at the theater entrance</p>
          </div>
          <div className="confirm-btns">
            <button className="btn-sec" onClick={() => go('bookings')}>My Bookings</button>
            <button className="btn-pri" onClick={() => go('home')}>Book More</button>
          </div>
        </div>
      </div>
    );
  };

  /* ══════════════════════════════════════════════════════════════
     MY BOOKINGS VIEW
     ══════════════════════════════════════════════════════════════ */
  const BookingsView = () => {
    if (!user) return (
      <div className="page">
        <button className="back-btn" onClick={() => go('home')}>← Back to Home</button>
        <div className="pg-head"><h1 className="pg-h1">My Bookings</h1><p>Your movie ticket bookings</p></div>
        <div className="empty-full">
          <User size={60} opacity={0.25} />
          <h2>Please Sign In</h2>
          <p>You need to be logged in to view your bookings</p>
          <button className="btn-pri" onClick={() => { setAuthDest('bookings'); go('auth'); }}>Sign In</button>
        </div>
      </div>
    );

    const userPaidBookings = bookings.filter(bk => bk.userId === user.email);
    const userFreeBookings = freeBookings.filter(bk => bk.userId === user.email);
    const allUserBookings = [...userPaidBookings, ...userFreeBookings].sort((a, b) =>
      new Date(b.bookingDate) - new Date(a.bookingDate)
    );

    return (
      <div className="page">
        <button className="back-btn" onClick={() => go('home')}>← Back to Home</button>
        <div className="pg-head">
          <h1 className="pg-h1">My Bookings</h1>
          <p>{user.name} · {allUserBookings.length} booking{allUserBookings.length !== 1 ? 's' : ''}</p>
        </div>
        {allUserBookings.length === 0 ? (
          <div className="empty-full">
            <Ticket size={60} opacity={0.25} />
            <h2>No Bookings Yet</h2>
            <p>Book your first ticket now!</p>
            <button className="btn-pri" onClick={() => go('home')}>Browse Movies</button>
          </div>
        ) : (
          <div className="bk-list">
            <h3 style={{ marginBottom: '15px', color: '#ff8c00' }}>💳 Paid Bookings</h3>
            {userPaidBookings.length === 0 ? (
              <p style={{ opacity: 0.6, marginBottom: '20px' }}>No paid bookings yet</p>
            ) : (
              userPaidBookings.map(bk => {
                const status = getTicketStatus(bk);
                const isExpired = status.label === 'Expired';
                return (
                  <div key={bk.id} className={`bk-card ${isExpired ? 'bk-card-expired' : ''}`}>
                    <div className="bk-poster">
                      <img src={bk.movie.poster} alt={bk.movie.title} />
                      <div className="bk-status" style={{ background: status.color }}>{status.label}</div>
                    </div>
                    <div className="bk-info">
                      <h3>{bk.movie.title}</h3>
                      <div style={{ fontSize: '11px', fontFamily: 'monospace', color: '#ff8c00', marginBottom: '8px', letterSpacing: '0.5px' }}>
                        ID: {bk.id} · 💳 Paid {bk.freeTickets > 0 && `(${bk.freeTickets} free)`}
                      </div>
                      <div className="bk-grid">
                        <div className="bk-row"><MapPin size={13} /><div><span>Theater</span><b>{bk.theater.name}</b></div></div>
                        <div className="bk-row"><Calendar size={13} /><div><span>Date</span><b>{bk.showDate}</b></div></div>
                        <div className="bk-row"><Clock size={13} /><div><span>Time</span><b>{bk.show.time}</b></div></div>
                        <div className="bk-row"><Ticket size={13} /><div><span>Seats</span><b>{bk.seats.map((s, idx) => idx < bk.freeTickets ? `${s.id}🎁` : s.id).join(', ')}</b></div></div>
                      </div>
                      {bk.snacks?.length > 0 && (
                        <div style={{ background: 'rgba(255,140,0,0.1)', border: '1px solid rgba(255,140,0,0.25)', borderRadius: '8px', padding: '6px 11px', marginBottom: '0.7rem', fontSize: '0.82rem', color: '#ff8c00' }}>
                          🍿 Snacks: {bk.snacks.map(s => `${s.name} x${s.qty}`).join(', ')} · ₹{bk.snacksTotal}
                        </div>
                      )}
                      {bk.freeTickets > 0 && (
                        <div style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.25)', borderRadius: '8px', padding: '6px 11px', marginBottom: '0.7rem', fontSize: '0.82rem', color: '#10b981' }}>
                          🎁 {bk.freeTickets} free ticket(s) · Saved ₹{bk.freeTickets * Math.round(bk.show.price * (bk.seats[0]?.cfg?.mult || 1))}
                        </div>
                      )}
                      {bk.discountAmt > 0 && (
                        <div style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.25)', borderRadius: '8px', padding: '6px 11px', marginBottom: '0.7rem', fontSize: '0.82rem', color: '#10b981' }}>
                          🏷️ Saved ₹{bk.discountAmt} with {bk.appliedOffer?.label}
                        </div>
                      )}
                      {bk.creditsEarned > 0 && (
                        <div style={{ background: 'rgba(255,140,0,0.1)', border: '1px solid rgba(255,140,0,0.25)', borderRadius: '8px', padding: '6px 11px', marginBottom: '0.7rem', fontSize: '0.82rem', color: '#ff8c00' }}>
                          ⭐ Earned {bk.creditsEarned} credits
                        </div>
                      )}
                      <div className="bk-foot">
                        <div className="bk-price"><span>Total Paid</span><strong>₹{bk.grandTotal}</strong></div>
                        <div className="bk-acts">
                          <button className="btn-out" onClick={() => setSelectedTicket(bk)}>View Ticket</button>
                          <button className="btn-out" onClick={() => downloadTicket(bk)}>Download</button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
            <h3 style={{ marginTop: '30px', marginBottom: '15px', color: '#10b981' }}>🎁 Free Ticket Bookings</h3>
            {userFreeBookings.length === 0 ? (
              <p style={{ opacity: 0.6 }}>No free tickets booked yet</p>
            ) : (
              userFreeBookings.map((bk, idx) => (
                <div key={bk.id || idx} className="bk-card" style={{ borderLeft: '4px solid #10b981' }}>
                  <div className="bk-poster">
                    <img src={bk.movie?.poster || 'https://via.placeholder.com/150x225?text=Free+Ticket'} alt={bk.movie?.title || 'Free Ticket'} />
                    <div className="bk-status" style={{ background: '#10b981' }}>Free Ticket</div>
                  </div>
                  <div className="bk-info">
                    <h3>{bk.movie?.title || 'Free Movie Ticket'}</h3>
                    <div style={{ fontSize: '11px', fontFamily: 'monospace', color: '#10b981', marginBottom: '8px', letterSpacing: '0.5px' }}>
                      ID: {bk.id} · 🎁 Free (Used {bk.creditsUsed} credits)
                    </div>
                    <div className="bk-grid">
                      <div className="bk-row"><MapPin size={13} /><div><span>Theater</span><b>{bk.theater?.name || 'Any Theater'}</b></div></div>
                      <div className="bk-row"><Calendar size={13} /><div><span>Date</span><b>{bk.showDate || 'Flexible'}</b></div></div>
                      <div className="bk-row"><Clock size={13} /><div><span>Time</span><b>{bk.show?.time || 'Any Show'}</b></div></div>
                      <div className="bk-row"><Ticket size={13} /><div><span>Seats</span><b>1 ticket</b></div></div>
                    </div>
                    <div style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.25)', borderRadius: '8px', padding: '6px 11px', marginBottom: '0.7rem', fontSize: '0.82rem', color: '#10b981' }}>
                      🎁 Booked with 80 loyalty credits
                    </div>
                    <div className="bk-foot">
                      <div className="bk-price"><span>Total Paid</span><strong>₹0 (Free)</strong></div>
                      <div className="bk-acts">
                        <button className="btn-out" onClick={() => showSnackbar('🎉 Enjoy your free movie! Show this at the counter', 'success')}>Redeem Now</button>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    );
  };

  /* ══════════════════════════════════════════════════════════════
     ALL THEATERS VIEW
     ══════════════════════════════════════════════════════════════ */
  const AllTheatersView = () => (
    <div className="page">
      <button className="back-btn" onClick={() => go('home')}>← Back to Home</button>
      <div className="pg-head">
        <h1 className="pg-h1">All Theaters in {city}</h1>
        <p>Find the best theaters near you</p>
      </div>
      <div className="ath-grid">
        {ALL_THEATERS && ALL_THEATERS.length > 0 ? (
          ALL_THEATERS.filter(t => t.city === city).map(t => (
            <div key={t.id} className="ath-card">
              <div className="ath-icon">{t.icon || '🎬'}</div>
              <h3>{t.name}</h3>
              <div className="ath-loc"><MapPin size={13} /> {t.location}</div>
              <div className="ath-dist">{t.distance} away</div>
              <div className="ath-rat"><Star size={13} fill="#ffd700" color="#ffd700" /> {t.rating}/5</div>
              <div className="ath-scr">{t.screens} Screens</div>
              <div className="fac-row" style={{ justifyContent: 'center', marginBottom: '1rem' }}>
                {t.facilities?.map(f => <span key={f} className="fac">{f}</span>)}
              </div>
              <button className="btn-pri w100" onClick={() => go('home')}>View Movies</button>
            </div>
          ))
        ) : (
          <div className="empty-state"><p>No theaters available</p></div>
        )}
      </div>
    </div>
  );

  /* ══════════════════════════════════════════════════════════════
     OFFERS VIEW
     ══════════════════════════════════════════════════════════════ */
  const OffersView = () => (
    <div className="page">
      <button className="back-btn" onClick={() => go('home')}>← Back to Home</button>
      <div className="pg-head"><h1 className="pg-h1">Offers &amp; Discounts</h1><p>Save more on every booking</p></div>
      <div className="off-grid">
        {OFFERS_PAGE && OFFERS_PAGE.length > 0 ? (
          OFFERS_PAGE.map(o => (
            <div key={o.id} className="off-card">
              <div className="off-icon">{o.icon}</div>
              <div className="off-body">
                <h3>{o.title}</h3>
                <p className="off-desc">{o.desc}</p>
                <div className="off-code-row">
                  <span className="off-code">{o.code}</span>
                  <button className="copy-btn" onClick={() => onCopy(o.code)}>
                    {copied === o.code ? <><Check size={12} /> Copied!</> : <><Copy size={12} /> Copy</>}
                  </button>
                </div>
                <div className="off-disc">{o.discount} OFF</div>
                <div className="off-val">{o.validity}</div>
                <div className="off-min">Min booking: ₹{o.min}</div>
              </div>
            </div>
          ))
        ) : (
          <div className="empty-state"><p>No offers available</p></div>
        )}
      </div>
    </div>
  );

  /* ══════════════════════════════════════════════════════════════
     EDIT PROFILE VIEW
     ══════════════════════════════════════════════════════════════ */
  const EditProfileView = () => (
    <div className="page">
      <button className="back-btn" onClick={() => go('profile')}>← Back to Profile</button>
      <div style={{ maxWidth: '500px', margin: '0 auto' }}>
        <h2 className="pg-h1" style={{ marginBottom: '30px' }}>Edit Profile</h2>
        {[
          { field: 'name',  label: 'Full Name', type: 'text' },
          { field: 'email', label: 'Email',     type: 'email' },
          { field: 'phone', label: 'Mobile',    type: 'tel', prefix: true, maxLength: 10 },
        ].map(({ field, label, type, prefix, maxLength }) => (
          <div key={field} className="fg">
            <label className="fl">{label}</label>
            <div className={`iw ${editErrors[field] ? 'err' : editForm[field] ? 'suc' : ''}`}>
              {prefix && <span className="pfx">+91</span>}
              <input className={`fi${prefix ? ' pfxd' : ''}`} type={type} maxLength={maxLength}
                value={editForm[field]} onChange={e => chgEdit(field, e.target.value)} />
              {editForm[field] && !editErrors[field] && <CheckCircle size={15} className="ic suc" />}
              {editErrors[field] && <AlertCircle size={15} className="ic err" />}
            </div>
            {editErrors[field] && <p className="fe"><AlertCircle size={11} />{editErrors[field]}</p>}
          </div>
        ))}
        <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
          <button className="auth-btn" onClick={saveProfile} style={{ flex: 1 }}>Save Changes</button>
          <button className="auth-btn" onClick={() => go('profile')} style={{ flex: 1, background: 'rgba(255,255,255,0.1)' }}>Cancel</button>
        </div>
      </div>
    </div>
  );

  /* ══════════════════════════════════════════════════════════════
     WATCHLIST VIEW
     ══════════════════════════════════════════════════════════════ */
  const WatchlistView = () => (
    <div className="page">
      <button className="back-btn" onClick={() => go('profile')}>← Back to Profile</button>
      <div>
        <h2 className="pg-h1" style={{ marginBottom: '20px' }}>My Watchlist</h2>
        {favs.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 20px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px' }}>
            <Heart size={48} opacity={0.3} style={{ marginBottom: '15px' }} />
            <h3>Your watchlist is empty</h3>
            <p style={{ opacity: 0.6, marginBottom: '20px' }}>Add movies to keep track of what you want to watch</p>
            <button className="auth-btn" onClick={() => go('home')} style={{ display: 'inline-block', width: 'auto', padding: '10px 30px' }}>Browse Movies</button>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '15px' }}>
            {favs.map(movieId => {
              const m = movies.find(mv => mv.id === movieId);
              if (!m) return null;
              return (
                <div key={m.id} style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '10px', overflow: 'hidden', cursor: 'pointer' }}
                  onClick={() => { setMovie(m); go('detail'); }}>
                  <img src={m.poster} alt={m.title} style={{ width: '100%', aspectRatio: '2/3', objectFit: 'cover' }} />
                  <div style={{ padding: '10px' }}>
                    <h4 style={{ fontSize: '14px', marginBottom: '5px' }}>{m.title}</h4>
                    <button onClick={e => { e.stopPropagation(); toggleFav(m.id); }}
                      style={{ background: 'rgba(255,68,68,0.1)', border: '1px solid rgba(255,68,68,0.2)', color: '#ff6b6b', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', width: '100%', cursor: 'pointer' }}>
                      Remove
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );

  /* ══════════════════════════════════════════════════════════════
     PROFILE VIEW
     ══════════════════════════════════════════════════════════════ */
  const ProfileView = () => {
    const userPaidBookings = user ? bookings.filter(bk => bk.userId === user.email) : [];
    const userFreeBookings = user ? freeBookings.filter(bk => bk.userId === user.email) : [];
    const allUserBookings = [...userPaidBookings, ...userFreeBookings];
    const spent = userPaidBookings.reduce((s, b) => s + (b.grandTotal || 0), 0);
    const saved = userPaidBookings.reduce((s, b) => s + (b.discountAmt || 0), 0);
    const totalCreditsEarned = userPaidBookings.reduce((s, b) => s + (b.creditsEarned || 0), 0);
    const totalFreeTickets = userFreeBookings.length + userPaidBookings.reduce((s, b) => s + (b.freeTickets || 0), 0);
    const totalCreditsUsed = userPaidBookings.reduce((s, b) => s + (b.creditsUsed || 0), 0) + userFreeBookings.reduce((s, b) => s + (b.creditsUsed || 0), 0);
    const totalSnacksSpent = userPaidBookings.reduce((s, b) => s + (b.snacksTotal || 0), 0);

    if (!user) return (
      <div className="page">
        <button className="back-btn" onClick={() => go('home')}>← Back to Home</button>
        <div className="empty-full">
          <User size={60} opacity={0.25} />
          <h2>Not Logged In</h2>
          <p>Please sign in to view your profile</p>
          <button className="btn-pri" onClick={() => { setAuthDest(null); go('auth'); }}>Sign In</button>
        </div>
      </div>
    );
    return (
      <div className="page">
        <button className="back-btn" onClick={() => go('home')}>← Back to Home</button>
        <div className="prof-card">
          <div className="prof-av"><User size={52} /></div>
          <h1>{user.name}</h1>
          <p className="prof-since">Member since {user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }) : 'Jan 2024'}</p>
          <button className="logout-btn-p" onClick={onLogout}><LogOut size={14} />Sign Out</button>
        </div>
        <div className="stats-row">
          <div className="stat"><div className="stat-n">{allUserBookings.length}</div><div className="stat-l">Total Bookings</div></div>
          <div className="stat"><div className="stat-n">{userPaidBookings.length}</div><div className="stat-l">Paid</div></div>
          <div className="stat"><div className="stat-n">{totalFreeTickets}</div><div className="stat-l">Free 🎁</div></div>
          <div className="stat"><div className="stat-n">{favs.length}</div><div className="stat-l">Watchlist</div></div>
          <div className="stat"><div className="stat-n">₹{spent}</div><div className="stat-l">Spent</div></div>
          {saved > 0 && <div className="stat"><div className="stat-n" style={{ color: '#10b981' }}>₹{saved}</div><div className="stat-l">Saved 🏷️</div></div>}
          <div className="stat"><div className="stat-n" style={{ color: '#ff8c00' }}>{credits}</div><div className="stat-l">Credits ⭐</div></div>
        </div>
        <div className="prof-info">
          <h2>Personal Info</h2>
          {[['Email', user.email || '—'], ['Phone', user.phone || 'Not set'], ['City', city]].map(([l, v]) => (
            <div key={l} className="pi-row"><span>{l}</span><span>{v}</span></div>
          ))}
          <div className="pi-row"><span>Total Credits Earned</span><span style={{ color: '#ff8c00' }}>+{totalCreditsEarned}</span></div>
          <div className="pi-row"><span>Total Credits Used</span><span style={{ color: '#10b981' }}>{totalCreditsUsed}</span></div>
          <div className="pi-row"><span>Free Tickets Redeemed</span><span style={{ color: '#10b981' }}>{totalFreeTickets}</span></div>
          <div className="pi-row"><span>🍿 Snacks Spent</span><span style={{ color: '#ff8c00' }}>₹{totalSnacksSpent}</span></div>
        </div>
        <div className="prof-acts">
          <button className="pab" onClick={() => go('editProfile')}><User size={17} /> Edit Profile</button>
          <button className="pab" onClick={() => go('watchlist')}><Heart size={17} /> Watchlist ({favs.length})</button>
          <button className="pab" onClick={() => go('bookings')}><Ticket size={17} /> Bookings ({allUserBookings.length})</button>
        </div>
      </div>
    );
  };

  /* ══════════════════════════════════════════════════════════════
     RENDER
     ══════════════════════════════════════════════════════════════ */
  return (
    <div className="app">
      <header className="nav">
        <div className="nav-l">
          <button className="menu-btn" onClick={() => setMenuOpen(p => !p)}>
            {menuOpen ? <X size={23} /> : <Menu size={23} />}
          </button>
          <span className="logo" onClick={() => go('home')}>CineBook</span>
        </div>
        <div className="nav-r">
          <div className="city-sel" title={locationStatus === 'detecting' ? 'Detecting your location…' : locationStatus === 'detected' ? `Auto-detected: ${city}` : locationStatus === 'unsupported' ? 'Your city is not in our supported list yet' : locationStatus === 'denied' ? 'Location access denied — please select manually' : ''}>
            <MapPin size={15} style={{ color: locationStatus === 'detected' ? '#10b981' : locationStatus === 'detecting' ? '#f59e0b' : locationStatus === 'unsupported' || locationStatus === 'denied' ? '#ef4444' : 'inherit', transition: 'color 0.3s' }} />
            <select value={city} onChange={e => { setCity(e.target.value); setLocationStatus('manual'); }}>
              {['Hyderabad', 'Bangalore', 'Mumbai', 'Chennai', 'Delhi'].map(c => <option key={c}>{c}</option>)}
            </select>
            {locationStatus === 'detecting' && <span style={{ fontSize: '10px', opacity: 0.7, marginLeft: 2 }}>…</span>}
            {locationStatus === 'detected'  && <span style={{ fontSize: '10px', color: '#10b981', marginLeft: 2 }}>✓</span>}
            {(locationStatus === 'unsupported' || locationStatus === 'denied') && <span style={{ fontSize: '10px', color: '#ef4444', marginLeft: 2 }} title={locationStatus === 'unsupported' ? 'City not supported — select manually' : 'Location denied — select manually'}>!</span>}
          </div>
          {user ? (
            <>
              <div style={{ background: 'rgba(255,140,0,0.2)', padding: '4px 10px', borderRadius: '20px', marginRight: '10px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span style={{ fontSize: '12px' }}>⭐</span>
                <span style={{ fontWeight: 'bold', fontSize: '13px' }}>{credits}</span>
              </div>
              <button className="nav-btn user-av-btn" onClick={() => go('profile')}>
                <div className="avatar">{user.name[0].toUpperCase()}</div>
                <span>{user.name.split(' ')[0]}</span>
              </button>
              <button className="nav-icon-btn" onClick={onLogout} title="Sign Out"><LogOut size={17} /></button>
            </>
          ) : (
            <button className="nav-btn sign-btn" onClick={() => { setAuthDest(null); go('auth'); }}>
              <User size={17} /><span>Sign In</span>
            </button>
          )}
          <button className="nav-btn bk-btn" onClick={() => go('bookings')}>
            <Ticket size={17} /><span>My Bookings</span>
            {user && (bookings.filter(b => b.userId === user.email).length + freeBookings.filter(b => b.userId === user.email).length) > 0 && (
              <span className="bk-dot">{bookings.filter(b => b.userId === user.email).length + freeBookings.filter(b => b.userId === user.email).length}</span>
            )}
          </button>
        </div>
      </header>

      {menuOpen && (
        <nav className="mob-menu">
          <a onClick={() => go('home')}>🎬 Movies</a>
          <a onClick={() => go('alltheaters')}>🏟️ Theaters</a>
          <a onClick={() => go('offers')}>🎁 Offers &amp; Discounts</a>
          <a onClick={() => go('profile')}>👤 My Profile</a>
          <a onClick={() => go('bookings')}>🎟️ My Bookings {user && `(${bookings.filter(b => b.userId === user.email).length + freeBookings.filter(b => b.userId === user.email).length})`}</a>
          {user
            ? <a onClick={onLogout} style={{ color: '#ff6b6b' }}>🚪 Sign Out</a>
            : <a onClick={() => { go('auth'); setMenuOpen(false); }}>🔐 Sign In / Register</a>}
        </nav>
      )}

      <main className="main">
        {page === 'home'        && <HomeView query={query} setQuery={setQuery} filter={filter} setFilter={setFilter} city={city} favs={favs} toggleFav={toggleFav} onMovieClick={onMovieClick} setTrailer={setTrailer} sectionTitle={sectionTitle} filtered={filtered} movies={movies} />}
        {page === 'detail'      && movie                    && <DetailView movie={movie} go={go} onBookNow={onBookNow} setTrailer={setTrailer} />}
        {page === 'theaters'    && movie                    && <TheatersView />}
        {page === 'confirm'                                 && <ConfirmView />}
        {page === 'bookings'                                && <BookingsView />}
        {page === 'alltheaters'                             && <AllTheatersView />}
        {page === 'offers'                                  && <OffersView />}
        {page === 'profile'                                 && <ProfileView />}
        {page === 'editProfile' && user                    && <EditProfileView />}
        {page === 'watchlist'                               && <WatchlistView />}
        {page === 'auth'        && <AuthPage onLogin={onLogin} authDest={authDest} go={go} />}
      </main>

      {selectedTicket && <SimpleTicketModal bk={selectedTicket} onClose={() => setSelectedTicket(null)} />}

      {snackbar.show && (
        <Snackbar message={snackbar.message} type={snackbar.type} onClose={hideSnackbar} />
      )}

      {trailer && (
        <div className="tmodal" onClick={() => setTrailer('')}>
          <div className="tbox" onClick={e => e.stopPropagation()}>
            <button className="tclose" onClick={() => setTrailer('')}><X size={26} /></button>
            <iframe src={trailer} width="100%" height="100%" frameBorder="0" allowFullScreen
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" />
          </div>
        </div>
      )}
    </div>
  );
}