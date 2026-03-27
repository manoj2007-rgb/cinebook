// PaymentPage.jsx  —  Step 3 of 3: Payment method + confirm
// Styled with styles.css only (no Tailwind)

import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { SEAT_STORE, buildShowKey } from './App';
import { lsGet, lsSet } from './utils';
import { ChevronRight, ShieldCheck, Check, CreditCard, Wallet, Smartphone, Landmark } from 'lucide-react';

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

/* ── Payment methods ─────────────────────────────────────────── */
const PAYMENT_METHODS = [
  { id:'upi',    label:'UPI',                icon:<Smartphone size={22}/>, sub:'GPay, PhonePe, Paytm'   },
  { id:'card',   label:'Credit / Debit card', icon:<CreditCard  size={22}/>, sub:'Visa, Mastercard, Rupay' },
  { id:'nb',     label:'Net banking',         icon:<Landmark    size={22}/>, sub:'All major banks'          },
  { id:'wallet', label:'Wallets',             icon:<Wallet      size={22}/>, sub:'Paytm, Amazon Pay'        },
];

/* ══════════════════════════════════════════════════════════════
   PaymentPage
   ══════════════════════════════════════════════════════════════ */
export default function PaymentPage() {
  const location  = useLocation();
  const navigate  = useNavigate();
  const state     = location.state;

  const [paying, setPaying] = useState(false);
  const [method, setMethod] = useState('upi');

  // Guard — redirect home if state is missing
  if (!state?.seats?.length) { navigate('/'); return null; }

  const {
    movie, theater, show, date,
    seats, freeTicketsApplied, credits,
    selectedSnacks, snacksTotal,
    ticketSubtotal, subtotal, convFee, gst,
    discountAmt, appliedOffer, grandTotal,
    paidTickets, freeTickets,
  } = state;

  /* ── Confirm payment ───────────────────────────────────────── */
  const confirmPayment = async () => {
    setPaying(true);
    await new Promise(r => setTimeout(r, 1600));

    const showKey = buildShowKey(theater.id, show.time, movie.id, date);
    const seatMap = SEAT_STORE.get(showKey);
    seats.forEach(s => seatMap?.set(s.id, 'booked'));

    const user         = lsGet('cb_session', null);
    const earnedCredits = paidTickets * 20;
    const creditsUsed   = freeTickets * 80;

    const booking = {
      id: `CB${Date.now()}`,
      type: 'paid',
      tickets: seats.length,
      paidTickets, freeTickets,
      movie, theater, show,
      seats: seats.map(s => ({ id:s.id, cfg:s.cfg })),
      showDate: date,
      snacks: selectedSnacks || [],
      snacksTotal: snacksTotal || 0,
      ticketSubtotal,
      subtotal, convFee, gst, discountAmt,
      appliedOffer: appliedOffer || null,
      grandTotal,
      bookingDate: new Date().toLocaleDateString('en-IN'),
      bookingTime: new Date().toLocaleTimeString('en-IN'),
      status: 'Confirmed',
      userId: user?.email,
      creditsEarned: earnedCredits,
      creditsUsed,
      paymentMethod: method,
    };

    const existing = lsGet('cb_bookings', []);
    lsSet('cb_bookings', [booking, ...existing]);
    const currentCredits = lsGet('cb_credits', 0);
    lsSet('cb_credits', currentCredits + earnedCredits - creditsUsed);

    navigate(`/confirm/${booking.id}`, { state: { booking }, replace: true });
  };

  return (
    <div style={{ minHeight:'100vh', background:'var(--bg)', paddingBottom:80 }}>
      <div className="page" style={{ maxWidth:680 }}>

        {/* ── Back button (FIXED) ── */}
        <button
          className="back-btn"
          onClick={() => navigate('/snacks', {
            state: {
              movie, theater, show, date,
              seats, freeTicketsApplied, credits,
              selectedSnacks, snacksTotal,
              ticketSubtotal, subtotal, convFee, gst,
              discountAmt, appliedOffer, grandTotal,
              paidTickets, freeTickets,
            }
          })}
        >
          ← Back to Snacks
        </button>

        <StepBar step={2} />

        {/* Header */}
        <div style={{ marginBottom:'2rem' }}>
          <h2 style={{ fontSize:'1.9rem', fontWeight:800, fontFamily:'Syne,sans-serif', marginBottom:6 }}>
            Secure Payment
          </h2>
          <p style={{ color:'var(--text-3)', fontSize:'0.9rem' }}>
            Review your booking and complete payment.
          </p>
        </div>

        {/* ── Booking summary card ── */}
        <div style={{
          background:'var(--glass)',
          border:'1px solid var(--border)',
          borderRadius:'var(--r-lg)',
          padding:'1.75rem',
          marginBottom:'2rem',
          position:'relative', overflow:'hidden',
          boxShadow:'var(--shadow-card)',
        }}>
          {/* Top accent line */}
          <div style={{
            position:'absolute', top:0, left:0, right:0, height:3,
            background:'var(--grad-fire)',
          }}/>

          <h3 style={{ fontSize:'1.4rem', fontWeight:800, fontFamily:'Syne,sans-serif', marginBottom:'1.2rem' }}>
            {movie.title}
          </h3>

          {/* Details grid */}
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px 24px', marginBottom:'1.4rem', paddingBottom:'1.2rem', borderBottom:'1px solid var(--border)' }}>
            {[
              ['Theater',        theater.name],
              ['Date & Time',    `${date} · ${show.time} · ${show.type}`],
            ].map(([label, value]) => (
              <div key={label} style={{ gridColumn: label==='Date & Time'?'span 1':'span 1' }}>
                <div style={{ fontSize:'0.72rem', color:'var(--text-3)', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:4 }}>{label}</div>
                <div style={{ fontWeight:500, color:'var(--text)' }}>{value}</div>
              </div>
            ))}
            <div style={{ gridColumn:'span 2' }}>
              <div style={{ fontSize:'0.72rem', color:'var(--text-3)', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:6 }}>Seats</div>
              <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>
                {seats.map((s,i) => (
                  <span key={s.id} style={{
                    padding:'3px 10px',
                    borderRadius:'var(--r-sm)',
                    fontSize:'0.8rem', fontWeight:700,
                    background: i < freeTickets ? 'rgba(34,197,94,0.15)' : 'var(--glass-md)',
                    border:`1px solid ${i < freeTickets ? 'rgba(34,197,94,0.3)' : 'var(--border)'}`,
                    color: i < freeTickets ? '#22c55e' : 'var(--text)',
                  }}>
                    {s.id} {i < freeTickets && '🎁'}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Price breakdown */}
          <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
            <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.88rem', color:'var(--text-2)' }}>
              <span>Tickets ({seats.length})</span><span>₹{ticketSubtotal}</span>
            </div>
            {freeTickets > 0 && (
              <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.88rem', color:'#22c55e', fontWeight:700 }}>
                <span>🎁 Free tickets applied</span><span>{freeTickets}</span>
              </div>
            )}
            {(snacksTotal||0) > 0 && (
              <>
                <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.88rem', color:'var(--amber)', fontWeight:700 }}>
                  <span>🍿 Snacks</span><span>₹{snacksTotal}</span>
                </div>
                {(selectedSnacks||[]).map(s => (
                  <div key={s.id} style={{ display:'flex', justifyContent:'space-between', fontSize:'0.8rem', color:'var(--text-3)', paddingLeft:16 }}>
                    <span>{s.name} × {s.qty}</span><span>₹{s.price*s.qty}</span>
                  </div>
                ))}
              </>
            )}
            <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.84rem', color:'var(--text-3)' }}>
              <span>Convenience Fee (5%)</span><span>₹{convFee}</span>
            </div>
            <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.84rem', color:'var(--text-3)' }}>
              <span>GST (18%)</span><span>₹{gst}</span>
            </div>
            {discountAmt > 0 && (
              <div style={{
                display:'flex', justifyContent:'space-between',
                fontSize:'0.88rem', color:'#22c55e', fontWeight:700,
                background:'rgba(34,197,94,0.08)',
                padding:'8px 12px', borderRadius:'var(--r-sm)',
                border:'1px solid rgba(34,197,94,0.2)',
              }}>
                <span>🏷️ {appliedOffer?.label}</span><span>- ₹{discountAmt}</span>
              </div>
            )}

            {/* Total */}
            <div style={{
              display:'flex', justifyContent:'space-between', alignItems:'center',
              borderTop:'1px solid var(--border)', paddingTop:14, marginTop:4,
            }}>
              <span style={{ fontSize:'1.1rem', fontWeight:800, fontFamily:'Syne,sans-serif' }}>Total Amount</span>
              <div style={{ textAlign:'right' }}>
                {discountAmt>0 && (
                  <div style={{ fontSize:'0.77rem', opacity:0.4, textDecoration:'line-through', marginBottom:2 }}>
                    ₹{subtotal+convFee+gst}
                  </div>
                )}
                <strong style={{
                  fontSize:'1.8rem',
                  fontFamily:'Syne,sans-serif',
                  background:'var(--grad-fire)',
                  WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text',
                }}>₹{grandTotal}</strong>
              </div>
            </div>

            {/* Credits to earn */}
            <div style={{
              background:'rgba(255,171,0,0.08)',
              border:'1px solid rgba(255,171,0,0.2)',
              borderRadius:'var(--r-sm)',
              padding:'8px 14px',
              display:'flex', justifyContent:'space-between', alignItems:'center',
            }}>
              <span style={{ fontSize:'0.82rem', color:'var(--amber)', fontWeight:600 }}>⭐ Credits after payment</span>
              <span style={{ fontWeight:800, color:'var(--amber)', fontSize:'0.95rem' }}>+{paidTickets * 20}</span>
            </div>
          </div>
        </div>

        {/* ── Payment method selection ── */}
        <h3 style={{
          fontSize:'0.82rem', fontWeight:700, color:'var(--text-3)',
          textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:'1rem',
        }}>
          Select Payment Method
        </h3>

        <div style={{ display:'flex', flexDirection:'column', gap:10, marginBottom:'2rem' }}>
          {PAYMENT_METHODS.map(pm => (
            <button key={pm.id} onClick={() => setMethod(pm.id)}
              style={{
                display:'flex', alignItems:'center', gap:16,
                padding:'16px 18px',
                borderRadius:'var(--r-md)',
                border: method===pm.id ? '1.5px solid rgba(229,57,53,0.45)' : '1px solid var(--border)',
                background: method===pm.id ? 'rgba(229,57,53,0.07)' : 'var(--glass)',
                color:'var(--text)', cursor:'pointer',
                transition:'all 0.2s',
                textAlign:'left',
                boxShadow: method===pm.id ? '0 0 14px rgba(229,57,53,0.1)' : 'none',
              }}>
              {/* Icon box */}
              <div style={{
                width:46, height:46, borderRadius:'var(--r-sm)',
                display:'flex', alignItems:'center', justifyContent:'center',
                background: method===pm.id ? 'var(--grad-fire)' : 'var(--glass-md)',
                color: method===pm.id ? '#fff' : 'var(--text-2)',
                flexShrink:0, transition:'all 0.2s',
                boxShadow: method===pm.id ? 'var(--shadow-fire)' : 'none',
              }}>
                {pm.icon}
              </div>

              {/* Label */}
              <div style={{ flex:1 }}>
                <div style={{ fontWeight:700, fontSize:'0.95rem', marginBottom:2 }}>{pm.label}</div>
                <div style={{ fontSize:'0.8rem', color:'var(--text-3)' }}>{pm.sub}</div>
              </div>

              {/* Radio dot */}
              <div style={{
                width:22, height:22, borderRadius:'50%',
                border: method===pm.id ? '2px solid var(--red)' : '2px solid var(--border-hi)',
                background: method===pm.id ? 'var(--red)' : 'transparent',
                display:'flex', alignItems:'center', justifyContent:'center',
                flexShrink:0, transition:'all 0.2s',
              }}>
                {method===pm.id && <Check size={13} color="#fff"/>}
              </div>
            </button>
          ))}
        </div>

        {/* ── Pay button ── */}
        <button
          className="pay-main"
          onClick={confirmPayment}
          disabled={paying}
          style={{ opacity: paying ? 0.75 : 1 }}
        >
          {paying ? (
            <>
              <span className="spin" style={{ borderTopColor:'#fff', borderColor:'rgba(255,255,255,0.3)' }}/>
              Processing…
            </>
          ) : (
            `Pay ₹${grandTotal} & Confirm`
          )}
        </button>

        {/* Security note */}
        <p style={{
          textAlign:'center', marginTop:'1rem',
          display:'flex', justifyContent:'center', alignItems:'center', gap:7,
          color:'var(--text-3)', fontSize:'0.82rem', fontWeight:500,
        }}>
          <ShieldCheck size={17} color="#22c55e" />
          256-bit SSL encrypted &nbsp;·&nbsp; Safe &amp; Secure
        </p>
      </div>
    </div>
  );
}