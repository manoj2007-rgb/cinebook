// SnacksPage.jsx  —  Step 2 of 3: Snacks + Offers
// Styled with styles.css only (no Tailwind)

import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ShoppingBag, Plus, Minus, Tag, ChevronDown, ChevronUp,
  Check, Copy, CheckCircle, AlertCircle, ChevronRight, Gift,
} from 'lucide-react';
import { CHECKOUT_OFFERS } from './data.js';
import { calcDiscount } from './utils.js';

/* ── Snacks data ─────────────────────────────────────────────── */
const SNACKS = [
  { id:1, name:'Popcorn (Small)',       price:120, image:'🍿', category:'popcorn' },
  { id:2, name:'Popcorn (Large)',       price:200, image:'🍿', category:'popcorn' },
  { id:3, name:'Coke',                  price:80,  image:'🥤', category:'drinks'  },
  { id:4, name:'Nachos',                price:150, image:'🌮', category:'food'    },
  { id:5, name:'Combo (Popcorn+Coke)',  price:250, image:'🍱', category:'combos'  },
  { id:6, name:'Hot Dog',               price:180, image:'🌭', category:'food'    },
  { id:7, name:'Ice Cream',             price:100, image:'🍦', category:'dessert' },
  { id:8, name:'Masala Chai',           price:60,  image:'☕', category:'drinks'  },
  { id:9, name:'Sandwich',              price:130, image:'🥪', category:'food'    },
];
const CATS = ['all','combos','popcorn','food','drinks','dessert'];

/* ── Step progress bar ───────────────────────────────────────── */
const StepBar = ({ step }) => {
  const steps = ['Seats','Snacks','Payment'];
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

/* ══════════════════════════════════════════════════════════════
   SnacksPage
   ══════════════════════════════════════════════════════════════ */
export default function SnacksPage() {
  const location  = useLocation();
  const navigate  = useNavigate();
  const state     = location.state;

  // Guard — redirect home if state is missing
  if (!state?.movie || !state?.theater || !state?.show || !state?.seats?.length) {
    navigate('/');
    return null;
  }

  const { movie, theater, show, date, seats, freeTicketsApplied, credits, ticketSubtotal, paidTickets, freeTickets } = state;

  const [selectedSnacks, setSelectedSnacks] = useState([]);
  const [activeCat, setActiveCat]           = useState('all');
  const [appliedOffer, setAppliedOffer]     = useState(null);
  const [couponInput, setCouponInput]       = useState('');
  const [couponError, setCouponError]       = useState('');
  const [couponSuccess, setCouponSuccess]   = useState('');
  const [offerTab, setOfferTab]             = useState('student');
  const [offersOpen, setOffersOpen]         = useState(false);
  const [copied, setCopied]                 = useState(null);
  const [snackbar, setSnackbar]             = useState({ show:false, message:'', type:'info' });

  const toast = (message, type = 'info') => {
    setSnackbar({ show:true, message, type });
    setTimeout(() => setSnackbar({ show:false, message:'', type:'info' }), 3000);
  };

  /* ── Snack helpers ─────────────────────────────────────────── */
  const addSnack = snack => setSelectedSnacks(prev => {
    const ex = prev.find(s => s.id === snack.id);
    return ex ? prev.map(s => s.id===snack.id ? {...s, qty:s.qty+1} : s) : [...prev, {...snack, qty:1}];
  });
  const removeSnack = id => setSelectedSnacks(prev =>
    prev.map(s => s.id===id ? {...s,qty:s.qty-1} : s).filter(s=>s.qty>0)
  );

  const snacksTotal  = selectedSnacks.reduce((a,s) => a + s.price*s.qty, 0);
  const subtotal     = ticketSubtotal + snacksTotal;
  const convFee      = Math.round(subtotal * 0.05);
  const gst          = Math.round(subtotal * 0.18);
  const discountAmt  = appliedOffer ? calcDiscount(appliedOffer, subtotal) : 0;
  const grandTotal   = Math.max(0, subtotal + convFee + gst - discountAmt);

  /* ── Coupon/offer helpers ──────────────────────────────────── */
  const onCopy = code => {
    navigator.clipboard.writeText(code).catch(()=>{});
    setCopied(code); setTimeout(()=>setCopied(null), 2000);
    toast(`Code ${code} copied!`, 'success');
  };

  const applyOffer = offerOrCode => {
    const code  = typeof offerOrCode==='string' ? offerOrCode.toUpperCase().trim() : offerOrCode.code;
    const offer = CHECKOUT_OFFERS.find(o => o.code === code);
    setCouponError(''); setCouponSuccess('');
    if (!offer)                       { setCouponError('Invalid coupon code.'); return; }
    if (subtotal < offer.minAmount)   { setCouponError(`Min booking ₹${offer.minAmount} required.`); return; }
    const d = calcDiscount(offer, subtotal);
    if (d <= 0)                       { setCouponError('Offer not applicable.'); return; }
    setAppliedOffer(offer);
    setCouponSuccess(`🎉 ${offer.label} applied! You save ₹${d}`);
    setCouponInput('');
    toast(`🎉 Saved ₹${d}!`, 'success');
  };
  const removeOffer = () => { setAppliedOffer(null); setCouponSuccess(''); setCouponError(''); };

  /* ── Continue to payment ───────────────────────────────────── */
  const handleContinue = () => navigate('/payment', {
    state: {
      movie, theater, show, date,
      seats, freeTicketsApplied, credits,
      selectedSnacks, snacksTotal,
      ticketSubtotal, subtotal, convFee, gst,
      discountAmt, appliedOffer, grandTotal,
      paidTickets, freeTickets,
    }
  });

  const visibleSnacks  = activeCat==='all' ? SNACKS : SNACKS.filter(s=>s.category===activeCat);
  const studentOffers  = CHECKOUT_OFFERS.filter(o=>o.category==='student');
  const cardOffers     = CHECKOUT_OFFERS.filter(o=>o.category==='card');
  const generalOffers  = CHECKOUT_OFFERS.filter(o=>o.category==='general');
  const visibleOffers  = offerTab==='student' ? studentOffers : offerTab==='card' ? cardOffers : generalOffers;

  const toastColor = { success:'#22c55e', error:'#ef4444', warning:'#f59e0b', info:'#3b82f6' };

  return (
    <div style={{ minHeight:'100vh', background:'var(--bg)', paddingBottom:120 }}>
      <div className="page" style={{ maxWidth:900 }}>

        {/* Back button */}
        <button className="back-btn" onClick={() => navigate('/seats', { state:{ movie, theater, show, date } })}>
          ← Back to Seats
        </button>

        <StepBar step={1} />

        {/* Header */}
        <div style={{ marginBottom:'2rem' }}>
          <h2 style={{ fontSize:'1.8rem', fontWeight:800, fontFamily:'Syne,sans-serif', display:'flex', alignItems:'center', gap:10, marginBottom:6 }}>
            <span>🍿</span> Snacks &amp; Beverages
          </h2>
          <p style={{ color:'var(--text-3)', fontSize:'0.9rem' }}>
            {movie.title} &nbsp;·&nbsp; {theater.name} &nbsp;·&nbsp; {show.time}
          </p>
        </div>

        {/* Booking mini strip */}
        <div style={{
          background:'linear-gradient(135deg,rgba(255,107,0,0.1),rgba(229,57,53,0.1))',
          border:'1px solid rgba(229,57,53,0.2)',
          borderRadius:'var(--r-md)', padding:'14px 18px',
          display:'flex', justifyContent:'space-between', alignItems:'center',
          marginBottom:'1.8rem',
        }}>
          <div>
            <strong style={{ fontSize:'1rem' }}>{seats.length} seat{seats.length>1?'s':''}</strong>
            {freeTickets>0 && (
              <span style={{ marginLeft:8, fontSize:'0.77rem', background:'rgba(34,197,94,0.12)', border:'1px solid rgba(34,197,94,0.25)', color:'#22c55e', padding:'2px 9px', borderRadius:999, fontWeight:700 }}>
                {freeTickets} free
              </span>
            )}
            <span style={{ marginLeft:8, color:'var(--text-3)', fontSize:'0.82rem' }}>{seats.map(s=>s.id).join(', ')}</span>
          </div>
          <div style={{ fontSize:'1.2rem', fontWeight:800, fontFamily:'Syne,sans-serif', background:'var(--grad-fire)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text' }}>
            ₹{ticketSubtotal}
          </div>
        </div>

        {/* Category filter pills */}
        <div style={{ display:'flex', gap:8, overflowX:'auto', paddingBottom:10, marginBottom:'1.4rem', scrollbarWidth:'none' }}>
          {CATS.map(cat => (
            <button key={cat} onClick={()=>setActiveCat(cat)}
              className={`fb ${activeCat===cat?'active':''}`}
              style={{ textTransform:'capitalize' }}>
              {cat}
            </button>
          ))}
        </div>

        {/* Snack grid */}
        <div className="snack-grid" style={{ marginBottom:'2rem' }}>
          {visibleSnacks.map(snack => {
            const sel = selectedSnacks.find(s=>s.id===snack.id);
            const qty = sel?.qty || 0;
            return (
              <div key={snack.id} className={`snack-item ${qty>0?'selected':''}`}
                style={{ flexDirection:'column', padding:'14px', gap:8, alignItems:'center', textAlign:'center' }}>
                <div style={{ fontSize:'2.4rem', marginBottom:4 }}>{snack.image}</div>
                <div style={{ fontSize:'0.83rem', fontWeight:600, color:'var(--text)' }}>{snack.name}</div>
                <div style={{ fontSize:'0.78rem', color:'var(--amber)', fontWeight:700 }}>₹{snack.price}</div>
                <div className="qty-ctrl" style={{ marginTop:6 }}>
                  <button className="qty-btn minus" onClick={()=>removeSnack(snack.id)} disabled={qty===0}>
                    <Minus size={13}/>
                  </button>
                  <span className="qty-num">{qty}</span>
                  <button className="qty-btn plus" onClick={()=>addSnack(snack)}>
                    <Plus size={13}/>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Two-column: Offers + Order Summary */}
        <div style={{ display:'grid', gridTemplateColumns:'1fr', gap:'1.5rem' }}>

          {/* ── Offers & Discounts ── */}
          <div className="disc-panel" style={{ marginTop:0 }}>
            <button className="disc-toggle" onClick={()=>setOffersOpen(p=>!p)}>
              <div className="disc-toggle-l">
                <Tag size={16} style={{ color:'var(--amber)' }}/>
                <span>Offers &amp; Discounts</span>
                {appliedOffer && <span className="disc-applied-chip">1 Applied ✓</span>}
              </div>
              <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                {!appliedOffer && <span className="disc-save-hint">Save up to ₹200</span>}
                {offersOpen ? <ChevronUp size={16} style={{opacity:0.5}}/> : <ChevronDown size={16} style={{opacity:0.5}}/>}
              </div>
            </button>

            {offersOpen && (
              <div className="disc-body">
                {/* Applied banner */}
                {appliedOffer && (
                  <div className="applied-banner" style={{ background:appliedOffer.gradient }}>
                    <div className="applied-banner-l">
                      <span className="applied-icon">{appliedOffer.icon}</span>
                      <div>
                        <div className="applied-name">{appliedOffer.label}</div>
                        <div className="applied-save">You save ₹{calcDiscount(appliedOffer,subtotal)}!</div>
                      </div>
                    </div>
                    <button className="applied-remove" onClick={removeOffer}>✕ Remove</button>
                  </div>
                )}

                {/* Coupon input */}
                <div className="coupon-row">
                  <div className="coupon-input-wrap">
                    <Tag size={14} style={{ color:'var(--amber)', flexShrink:0 }}/>
                    <input className="coupon-input" placeholder="Enter coupon code…" value={couponInput}
                      onChange={e=>{ setCouponInput(e.target.value.toUpperCase()); setCouponError(''); setCouponSuccess(''); }}
                      onKeyDown={e=>e.key==='Enter'&&couponInput&&applyOffer(couponInput)}/>
                  </div>
                  <button className="coupon-apply-btn" disabled={!couponInput.trim()} onClick={()=>applyOffer(couponInput)}>Apply</button>
                </div>
                {couponError   && <p className="coupon-err"><AlertCircle size={12}/>{couponError}</p>}
                {couponSuccess && <p className="coupon-suc"><CheckCircle size={12}/>{couponSuccess}</p>}

                {/* Offer tabs */}
                <div className="off-tabs">
                  {[
                    {key:'student', label:'Student', icon:'🎓', count:studentOffers.length},
                    {key:'card',    label:'Cards',   icon:'💳', count:cardOffers.length},
                    {key:'general', label:'Deals',   icon:'⚡', count:generalOffers.length},
                  ].map(t=>(
                    <button key={t.key} className={`off-tab ${offerTab===t.key?'active':''}`} onClick={()=>setOfferTab(t.key)}>
                      <span>{t.icon}</span><span>{t.label}</span>
                      <span className="off-tab-count">{t.count}</span>
                    </button>
                  ))}
                </div>

                {/* Offer cards */}
                <div className="offer-cards-list">
                  {visibleOffers.map(offer => {
                    const isActive = appliedOffer?.id === offer.id;
                    const eligible = subtotal >= offer.minAmount;
                    const saving   = eligible ? calcDiscount(offer, subtotal) : null;
                    return (
                      <div key={offer.id} className={`offer-card ${isActive?'active':''} ${!eligible&&seats.length>0?'ineligible':''}`}>
                        <div className="offer-card-top">
                          <div className="offer-card-icon" style={{ background:offer.gradient }}>{offer.icon}</div>
                          <div className="offer-card-info">
                            <div className="offer-card-name">
                              {offer.label}
                              <span className="offer-badge" style={{ background:offer.gradient }}>{offer.badge}</span>
                            </div>
                            <div className="offer-card-desc">{offer.desc}</div>
                            <div className="offer-card-code" onClick={()=>onCopy(offer.code)}>
                              <span className="oc-code">{offer.code}</span>
                              {copied===offer.code
                                ? <span className="oc-copied"><Check size={11}/> Copied!</span>
                                : <span className="oc-copy"><Copy size={11}/> Copy</span>}
                            </div>
                          </div>
                          <div className="offer-card-right">
                            {saving!==null && <div className="offer-saving" style={{ color:offer.color }}>-₹{saving}</div>}
                            {!isActive
                              ? <button className="offer-apply-btn" style={{ background:eligible?offer.gradient:undefined }}
                                  disabled={!eligible} onClick={()=>applyOffer(offer)}>
                                  {eligible?'Apply':seats.length===0?'Select seats':`Min ₹${offer.minAmount}`}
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

          {/* ── Order Summary ── */}
          <div style={{
            background:'var(--glass)', border:'1px solid var(--border)',
            borderRadius:'var(--r-lg)', padding:'1.5rem',
          }}>
            <h3 style={{ fontSize:'1.1rem', fontWeight:700, marginBottom:'1.2rem' }}>Order Summary</h3>

            {/* Selected snacks */}
            {selectedSnacks.length > 0 && (
              <div style={{
                borderBottom:'1px solid var(--border)', paddingBottom:'1rem', marginBottom:'1rem',
              }}>
                <div style={{ display:'flex', alignItems:'center', gap:7, color:'var(--red)', fontWeight:700, fontSize:'0.82rem', marginBottom:8 }}>
                  <ShoppingBag size={14}/> Snacks Added
                </div>
                {selectedSnacks.map(s => (
                  <div key={s.id} style={{ display:'flex', justifyContent:'space-between', fontSize:'0.85rem', marginBottom:5 }}>
                    <span style={{ color:'var(--text-2)' }}>{s.image} {s.name} <strong style={{marginLeft:4}}>× {s.qty}</strong></span>
                    <span style={{ fontWeight:600 }}>₹{s.price*s.qty}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Price lines */}
            <div className="price-lines" style={{ background:'transparent', padding:0, marginBottom:'1rem' }}>
              <div className="pl"><span>Tickets ({seats.length})</span><span>₹{ticketSubtotal}</span></div>
              {snacksTotal>0 && <div className="pl"><span>🍿 Snacks</span><span>₹{snacksTotal}</span></div>}
              <div className="pl" style={{ borderTop:'1px solid var(--border)', paddingTop:8, marginTop:4 }}>
                <span>Subtotal</span><span>₹{subtotal}</span>
              </div>
              <div className="pl dim"><span>Convenience Fee (5%)</span><span>₹{convFee}</span></div>
              <div className="pl dim"><span>GST (18%)</span><span>₹{gst}</span></div>
              {discountAmt>0 && (
                <div className="pl discount-line">
                  <span>🏷️ {appliedOffer?.label}</span><span>- ₹{discountAmt}</span>
                </div>
              )}
              <div className="pl ptotal">
                <span>Total Payable</span>
                <div style={{ textAlign:'right' }}>
                  {discountAmt>0 && <div style={{ fontSize:'0.75rem', opacity:0.45, textDecoration:'line-through' }}>₹{subtotal+convFee+gst}</div>}
                  <strong>₹{grandTotal}</strong>
                </div>
              </div>
            </div>

            {/* Credits */}
            <div style={{
              background:'rgba(255,171,0,0.08)', border:'1px solid rgba(255,171,0,0.2)',
              borderRadius:'var(--r-sm)', padding:'10px 14px',
              display:'flex', justifyContent:'space-between', alignItems:'center',
              marginBottom:'1.2rem',
            }}>
              <span style={{ fontSize:'0.82rem', color:'var(--amber)', fontWeight:600 }}>⭐ CineBook Credits</span>
              <span style={{ fontWeight:800, color:'var(--amber)' }}>+{paidTickets * 20}</span>
            </div>

            {/* Continue button */}
            <button className="pay-main" onClick={handleContinue} style={{ marginTop:0 }}>
              Continue to Payment <ChevronRight size={18}/>
            </button>
            <p className="pay-note">🔒 Secure checkout</p>
          </div>
        </div>
      </div>

      {/* Snackbar */}
      {snackbar.show && (
        <div className="snackbar-container">
          <div className="snackbar" style={{ backgroundColor:toastColor[snackbar.type] }}>
            <span className="snackbar-message">{snackbar.message}</span>
          </div>
        </div>
      )}
    </div>
  );
}