// ConfirmPage.jsx
import { useRef, useEffect } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Ticket } from 'lucide-react';
import { lsGet } from './utils';

/* ── Inline QR renderer (no external dep) ───────────────────────── */
function QRCode({ value, size = 180 }) {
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
      ctx.fillStyle = '#000';
      ctx.fillRect(x * ms, y * ms, 7 * ms, 7 * ms);
      ctx.fillStyle = '#fff';
      ctx.fillRect((x + 1) * ms, (y + 1) * ms, 5 * ms, 5 * ms);
      ctx.fillStyle = '#000';
      ctx.fillRect((x + 2) * ms, (y + 2) * ms, 3 * ms, 3 * ms);
    };
    fp(0, 0); fp(N - 7, 0); fp(0, N - 7);
    ctx.fillStyle = '#000';
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const fa = (x < 8 && y < 8) || (x >= N - 8 && y < 8) || (x < 8 && y >= N - 8);
      if (!fa && rnd() > 0.5) ctx.fillRect(x * ms, y * ms, ms, ms);
    }
  }, [value, size]);
  return <canvas ref={ref} width={size} height={size} style={{ borderRadius: 8 }} />;
}

export default function ConfirmPage() {
  const { state } = useLocation();
  const { bookingId } = useParams();
  const navigate = useNavigate();

  // Primary: from navigate state. Fallback: read from localStorage (handles page refresh).
  const booking = state?.booking ?? lsGet('cb_bookings', []).find(b => b.id === bookingId);

  if (!booking) {
    navigate('/');
    return null;
  }

  const bk = booking;
  // Support both 'showDate' (from PaymentPage) and 'date' (legacy) keys
  const showDate = bk.showDate ?? bk.date ?? '—';

  return (
    <div className="confirm-pg">
      <div className="confirm-card">
        <div className="confirm-icon"><Ticket size={52} /></div>
        <h1>Booking Confirmed!</h1>
        <p className="confirm-sub">Your tickets have been booked successfully</p>

        <div className="ticket-block">
          {[
            ['Booking ID', <strong key="bid" style={{ color: '#ff8c00', fontFamily: 'monospace' }}>{bk.id}</strong>],
            ['Movie',      bk.movie.title],
            ['Theater',    bk.theater.name],
            ['Date',       showDate],
            ['Show',       `${bk.show.time} (${bk.show.type})`],
            ['Seats',      bk.seats.map((s, idx) => idx < (bk.freeTickets || 0) ? `${s.id}🎁` : s.id).join(', ')],
          ].map(([l, v]) => (
            <div key={l} className="trow"><span>{l}</span><strong>{v}</strong></div>
          ))}

          {/* Snacks */}
          {bk.snacks?.length > 0 && (
            <>
              <div className="trow" style={{ color: '#ff8c00' }}>
                <span>🍿 Snacks</span><strong>₹{bk.snacksTotal}</strong>
              </div>
              {bk.snacks.map(s => (
                <div key={s.id} className="trow" style={{ fontSize: 12, paddingLeft: 16, opacity: 0.85 }}>
                  <span>{s.name} × {s.qty}</span><strong>₹{s.price * s.qty}</strong>
                </div>
              ))}
            </>
          )}

          {/* Free tickets */}
          {bk.freeTickets > 0 && (
            <div className="trow" style={{ color: '#10b981' }}>
              <span>🎁 Free Tickets</span><strong>{bk.freeTickets}</strong>
            </div>
          )}

          {/* Credits used */}
          {bk.creditsUsed > 0 && (
            <div className="trow" style={{ color: '#ff8c00' }}>
              <span>⭐ Credits Used</span><strong>{bk.creditsUsed}</strong>
            </div>
          )}

          {/* Discount */}
          {bk.discountAmt > 0 && (
            <div className="trow" style={{ color: '#10b981' }}>
              <span>🏷️ Discount ({bk.appliedOffer?.label})</span>
              <strong>- ₹{bk.discountAmt}</strong>
            </div>
          )}

          {/* Credits earned */}
          {bk.creditsEarned > 0 && (
            <div className="trow" style={{ color: '#ff8c00' }}>
              <span>⭐ Credits Earned</span><strong>+{bk.creditsEarned}</strong>
            </div>
          )}

          <div className="trow ttotal">
            <span>Total Paid</span><strong>₹{bk.grandTotal}</strong>
          </div>
        </div>

        {/* QR code */}
        <div className="qr-area">
          <QRCode
            value={`CINEBOOK-${bk.id}-${bk.movie.id}-${bk.seats.map(s => s.id).join(',')}`}
            size={180}
          />
          <p>Show this QR code at the theater entrance</p>
        </div>

        <div className="confirm-btns">
          <button className="btn-sec" onClick={() => navigate('/', { state: { page: 'bookings' } })}>
            My Bookings
          </button>
          <button className="btn-pri" onClick={() => navigate('/')}>
            Book More
          </button>
        </div>
      </div>
    </div>
  );
}