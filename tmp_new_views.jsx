  /* ══════════════════════════════════════════════════════════════
     CONFIRM VIEW  (fallback — used if user lands on /confirm
     via internal go('confirm') rather than React Router)
     ══════════════════════════════════════════════════════════════ */
  const ConfirmView = () => {
    const bk = lastBooking;
    if (!bk) return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-[70vh] flex items-center justify-center p-4">
        <div className="bg-white/5 border border-white/10 p-8 rounded-3xl text-center max-w-sm w-full backdrop-blur-md shadow-2xl">
          <p className="text-white/50 mb-6 font-medium">No booking found.</p>
          <button className="w-full bg-gradient-to-r from-primary to-secondary text-white font-bold py-3 rounded-xl hover:scale-105 transition-transform" onClick={() => go('home')}>Go Home</button>
        </div>
      </motion.div>
    );
    return (
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="min-h-screen bg-darkBg pt-8 pb-20 px-4">
        <div className="max-w-md mx-auto bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden shadow-2xl relative">
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-green-500 to-emerald-400"></div>
          <div className="p-8 text-center flex flex-col items-center border-b border-white/5">
            <div className="w-20 h-20 bg-green-500/20 text-green-500 rounded-full flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(34,197,94,0.3)]">
              <CheckCircle size={40} />
            </div>
            <h2 className="text-3xl font-black text-white mb-2">Booking Confirmed!</h2>
            <p className="text-white/50 font-medium">Your tickets have been sent to your email.</p>
          </div>
          
          <div className="p-6 bg-black/40">
            <div className="flex flex-col gap-4 text-sm font-medium">
              <div className="flex justify-between items-center"><span className="text-white/50">Booking ID</span><strong className="text-primary font-mono tracking-wider">{bk.id}</strong></div>
              <div className="flex justify-between items-center"><span className="text-white/50">Movie</span><strong className="text-white text-right w-1/2">{bk.movie.title}</strong></div>
              <div className="flex justify-between items-center"><span className="text-white/50">Theater</span><strong className="text-white text-right w-1/2">{bk.theater.name}</strong></div>
              <div className="flex justify-between items-center"><span className="text-white/50">Date &amp; Time</span><strong className="text-white">{bk.showDate} • {bk.show.time}</strong></div>
              <div className="flex justify-between items-center"><span className="text-white/50">Seats</span><strong className="text-white">{bk.seats.map(s => s.id).join(', ')}</strong></div>
              
              {bk.snacksTotal > 0 && <div className="flex justify-between items-center text-primary"><span className="flex items-center gap-1.5"><ShoppingBag size={14}/> Snacks</span><strong>₹{bk.snacksTotal}</strong></div>}
              {bk.freeTickets > 0 && <div className="flex justify-between items-center text-green-400"><span className="flex items-center gap-1.5"><Ticket size={14}/> Free Tickets</span><strong>{bk.freeTickets}</strong></div>}
              {bk.discountAmt > 0 && <div className="flex justify-between items-center text-green-400"><span className="flex items-center gap-1.5"><Tag size={14}/> Discount</span><strong>- ₹{bk.discountAmt}</strong></div>}
              {bk.creditsEarned > 0 && <div className="flex justify-between items-center text-amber-500 bg-amber-500/10 px-2 py-1 -mx-2 rounded-lg"><span>⭐ Earned</span><strong>+{bk.creditsEarned}</strong></div>}

              <div className="flex justify-between items-center border-t border-white/10 pt-4 mt-2">
                <span className="text-lg text-white font-bold">Total Paid</span>
                <strong className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">₹{bk.grandTotal}</strong>
              </div>
            </div>
          </div>
          
          <div className="p-6 border-t border-white/5 text-center bg-white/5 flex flex-col items-center">
            <div className="bg-white p-4 rounded-xl shadow-lg mb-4">
              <QRCode value={`CINEBOOK-${bk.id}-${bk.movie.id}-${bk.seats.map(s => s.id).join(',')}`} size={160} />
            </div>
            <p className="text-xs text-white/40 font-bold uppercase tracking-widest mb-6">Show this QR at the entrance</p>
            
            <div className="flex gap-3 w-full">
              <button className="flex-1 bg-white/10 hover:bg-white/20 text-white font-bold py-3 rounded-xl transition-colors border border-white/10" onClick={() => go('bookings')}>My Bookings</button>
              <button className="flex-1 bg-gradient-to-r from-primary to-secondary text-white font-bold py-3 rounded-xl hover:scale-105 transition-transform shadow-[0_0_20px_rgba(255,0,128,0.3)]" onClick={() => go('home')}>Book More</button>
            </div>
          </div>
        </div>
      </motion.div>
    );
  };

  /* ══════════════════════════════════════════════════════════════
     MY BOOKINGS VIEW
     ══════════════════════════════════════════════════════════════ */
  const BookingsView = () => {
    if (!user) return (
      <div className="min-h-screen bg-darkBg px-4 md:px-8 py-6">
        <button className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 px-4 py-2 rounded-full text-white/50 hover:text-white transition-colors text-sm font-semibold mb-8 shadow-lg" onClick={() => go('home')}>← Back to Home</button>
        <div className="mb-10"><h1 className="text-4xl font-black text-white mb-2 flex items-center gap-3"><Ticket className="text-primary"/> My Bookings</h1><p className="text-white/50 font-medium">Your movie ticket bookings</p></div>
        <div className="flex flex-col items-center justify-center p-12 bg-white/5 border border-white/10 rounded-3xl backdrop-blur-md max-w-lg mx-auto text-center shadow-xl">
          <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mb-6"><User size={40} className="text-white/20" /></div>
          <h2 className="text-2xl font-bold text-white mb-2">Please Sign In</h2>
          <p className="text-white/50 font-medium mb-8">You need to be logged in to view your bookings</p>
          <button className="bg-gradient-to-r from-primary to-secondary text-white font-bold py-3 px-8 rounded-xl hover:scale-105 transition-transform shadow-[0_0_20px_rgba(255,0,128,0.3)]" onClick={() => { setAuthDest('bookings'); go('auth'); }}>Sign In</button>
        </div>
      </div>
    );

    const userPaidBookings = bookings.filter(bk => bk.userId === user.email);
    const userFreeBookings = freeBookings.filter(bk => bk.userId === user.email);
    const allUserBookings = [...userPaidBookings, ...userFreeBookings].sort((a, b) => new Date(b.bookingDate) - new Date(a.bookingDate));

    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen bg-darkBg px-4 md:px-8 py-6 pb-24">
        <button className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 px-4 py-2 rounded-full text-white/50 hover:text-white transition-colors text-sm font-semibold mb-8 shadow-lg" onClick={() => go('home')}>← Back to Home</button>
        
        <div className="mb-10">
          <h1 className="text-4xl font-black text-white mb-2 flex items-center gap-3"><Ticket className="text-primary"/> My Bookings</h1>
          <p className="text-white/50 font-medium">{user.name} <span className="mx-2">•</span> {allUserBookings.length} booking{allUserBookings.length !== 1 ? 's' : ''}</p>
        </div>
        
        {allUserBookings.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 bg-white/5 border border-white/10 rounded-3xl backdrop-blur-md max-w-lg mx-auto text-center shadow-xl">
            <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mb-6"><Ticket size={40} className="text-white/20" /></div>
            <h2 className="text-2xl font-bold text-white mb-2">No Bookings Yet</h2>
            <p className="text-white/50 font-medium mb-8">Book your first ticket now!</p>
            <button className="bg-gradient-to-r from-primary to-secondary text-white font-bold py-3 px-8 rounded-xl hover:scale-105 transition-transform shadow-[0_0_20px_rgba(255,0,128,0.3)]" onClick={() => go('home')}>Browse Movies</button>
          </div>
        ) : (
          <div className="max-w-4xl mx-auto space-y-12">
            
            <div>
              <h3 className="text-xl font-bold text-white flex items-center gap-2 mb-6 text-primary"><CreditCard size={20}/> Paid Bookings</h3>
              {userPaidBookings.length === 0 ? (
                <p className="text-white/40 font-medium italic p-6 bg-white/5 rounded-2xl border border-white/5 text-center">No paid bookings yet</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {userPaidBookings.map(bk => {
                    const status = getTicketStatus(bk);
                    const isExpired = status.label === 'Expired';
                    return (
                      <motion.div whileHover={{ y: -5 }} key={bk.id} className={`bg-white/5 backdrop-blur-md border rounded-3xl overflow-hidden flex flex-col transition-all shadow-xl ${isExpired ? 'border-white/5 opacity-70 grayscale-[50%]' : 'border-white/10 hover:border-white/20 hover:bg-white/10'}`}>
                        <div className="h-40 overflow-hidden relative border-b border-white/10">
                          <img src={bk.movie.poster} alt={bk.movie.title} className="w-full h-full object-cover opacity-60 mix-blend-screen scale-110 blur-sm" />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent"></div>
                          <div className="absolute inset-x-6 bottom-4">
                            <h3 className="text-lg lg:text-xl font-black text-white truncate drop-shadow-md leading-tight">{bk.movie.title}</h3>
                            <div className="text-xs font-mono text-primary font-bold mt-1 tracking-wider drop-shadow-md">ID: {bk.id}</div>
                          </div>
                          <div className="absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-bold text-white shadow-lg backdrop-blur-md border border-white/20" style={{ background: status.color + 'cc' }}>{status.label}</div>
                        </div>
                        
                        <div className="p-6 flex-1 flex flex-col">
                          <div className="grid grid-cols-2 gap-y-4 gap-x-2 text-sm mb-6">
                            <div className="flex gap-2 text-white/70"><MapPin size={16} className="text-primary shrink-0 opacity-70"/><div><div className="text-xs text-white/40 font-bold uppercase mb-0.5">Theater</div><div className="font-semibold">{bk.theater.name}</div></div></div>
                            <div className="flex gap-2 text-white/70"><Calendar size={16} className="text-primary shrink-0 opacity-70"/><div><div className="text-xs text-white/40 font-bold uppercase mb-0.5">Date</div><div className="font-semibold">{bk.showDate}</div></div></div>
                            <div className="flex gap-2 text-white/70"><Clock size={16} className="text-primary shrink-0 opacity-70"/><div><div className="text-xs text-white/40 font-bold uppercase mb-0.5">Time</div><div className="font-semibold">{bk.show.time}</div></div></div>
                            <div className="flex gap-2 text-white/70"><Ticket size={16} className="text-primary shrink-0 opacity-70"/><div><div className="text-xs text-white/40 font-bold uppercase mb-0.5">Seats</div><div className="font-semibold">{bk.seats.map((s, idx) => idx < bk.freeTickets ? `${s.id}🎁` : s.id).join(', ')}</div></div></div>
                          </div>

                          <div className="flex flex-col gap-2 mt-auto text-xs font-bold">
                            {bk.snacks?.length > 0 && <div className="bg-primary/10 text-primary px-3 py-2 rounded-lg border border-primary/20 flex justify-between items-center"><span>🍿 {bk.snacks.length} Snacks Added</span><span>₹{bk.snacksTotal}</span></div>}
                            {bk.freeTickets > 0 && <div className="bg-green-500/10 text-green-400 px-3 py-2 rounded-lg border border-green-500/20 flex justify-between items-center"><span>🎁 {bk.freeTickets} Free Tickets</span><span>Saved ₹{bk.freeTickets * Math.round(bk.show.price * (bk.seats[0]?.cfg?.mult || 1))}</span></div>}
                            {bk.discountAmt > 0 && <div className="bg-green-500/10 text-green-400 px-3 py-2 rounded-lg border border-green-500/20 flex justify-between items-center"><span>🏷️ {bk.appliedOffer?.label}</span><span>Saved ₹{bk.discountAmt}</span></div>}
                            {bk.creditsEarned > 0 && <div className="bg-amber-500/10 text-amber-500 px-3 py-2 rounded-lg border border-amber-500/20 flex items-center gap-1.5"><Star size={12}/> Earned {bk.creditsEarned} credits</div>}
                          </div>
                        </div>

                        <div className="p-6 pt-0 mt-2">
                          <div className="flex justify-between items-center border-t border-white/10 pt-4 mb-4">
                            <span className="text-sm text-white/50 font-medium">Total Paid</span>
                            <strong className="text-xl font-black text-white">₹{bk.grandTotal}</strong>
                          </div>
                          <div className="flex gap-3">
                            <button className="flex-1 bg-white/5 hover:bg-white/10 text-white text-sm font-bold py-2.5 rounded-xl border border-white/10 transition-colors" onClick={() => setSelectedTicket(bk)}>View Ticket</button>
                            <button className="flex-1 bg-white/5 hover:bg-white/10 text-white text-sm font-bold py-2.5 rounded-xl border border-white/10 transition-colors" onClick={() => downloadTicket(bk)}>Download</button>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>

            <div>
              <h3 className="text-xl font-bold text-white flex items-center gap-2 mb-6 text-green-500"><Tag size={20}/> Free Ticket Bookings</h3>
              {userFreeBookings.length === 0 ? (
                <p className="text-white/40 font-medium italic p-6 bg-white/5 rounded-2xl border border-white/5 text-center">No free tickets booked yet</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {userFreeBookings.map((bk, idx) => (
                    <motion.div whileHover={{ y: -5 }} key={bk.id || idx} className="bg-white/5 backdrop-blur-md border border-green-500/30 rounded-3xl overflow-hidden flex flex-col transition-all shadow-xl hover:bg-white/10 relative">
                      <div className="absolute top-0 left-0 w-1.5 h-full bg-gradient-to-b from-green-400 to-emerald-600 z-10"></div>
                      <div className="p-6 ml-1 flex gap-5 drop-shadow-lg border-b border-white/10">
                        <div className="w-24 h-32 rounded-xl overflow-hidden shrink-0 shadow-lg border border-white/10 relative">
                          <img src={bk.movie?.poster || 'https://images.unsplash.com/photo-1542204165-65bf26472b9b?auto=format&fit=crop&q=80&w=200'} alt={bk.movie?.title || 'Free Ticket'} className="w-full h-full object-cover" />
                          <div className="absolute bottom-0 left-0 right-0 bg-green-500 text-white text-[10px] font-black uppercase tracking-wider text-center py-1">Free</div>
                        </div>
                        <div className="flex flex-col py-1">
                          <h3 className="text-lg font-black text-white mb-1 leading-tight">{bk.movie?.title || 'Any Movie Ticket'}</h3>
                          <div className="text-xs font-mono text-green-400 font-bold tracking-wider mb-4 opacity-80">ID: {bk.id}</div>
                          <div className="flex flex-col gap-1.5 text-xs text-white/60 font-medium">
                            <div className="flex items-center gap-2"><MapPin size={12}/> {bk.theater?.name || 'Any Theater'}</div>
                            <div className="flex items-center gap-2"><Calendar size={12}/> {bk.showDate || 'Flexible'} • {bk.show?.time || 'Any Show'}</div>
                          </div>
                        </div>
                      </div>
                      <div className="px-6 pb-6 pt-4 ml-1 mt-auto">
                        <div className="bg-green-500/10 text-green-400 text-xs font-bold px-3 py-2 rounded-lg border border-green-500/20 flex items-center gap-2 mb-4"><Star size={12}/> Used 80 loyalty credits</div>
                        <div className="flex justify-between items-center">
                          <div>
                            <div className="text-[10px] text-white/50 font-bold uppercase">Total Paid</div>
                            <div className="text-xl font-black text-green-400">₹0 <span className="text-[10px] text-white/40 uppercase tracking-wider ml-1">(Free)</span></div>
                          </div>
                          <button className="bg-green-500 hover:bg-green-600 text-white text-sm font-bold py-2.5 px-6 rounded-xl transition-colors shadow-[0_0_15px_rgba(34,197,94,0.4)]" onClick={() => showSnackbar('🎉 Enjoy your free movie! Show this at the counter', 'success')}>Redeem Now</button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>

          </div>
        )}
      </motion.div>
    );
  };

  /* ══════════════════════════════════════════════════════════════
     ALL THEATERS VIEW
     ══════════════════════════════════════════════════════════════ */
  const AllTheatersView = () => (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen bg-darkBg px-4 md:px-8 py-6 pb-24">
      <button className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 px-4 py-2 rounded-full text-white/50 hover:text-white transition-colors text-sm font-semibold mb-8 shadow-lg" onClick={() => go('home')}>← Back to Home</button>
      <div className="mb-10 text-center max-w-2xl mx-auto">
        <h1 className="text-3xl md:text-5xl font-black text-white mb-3">Theaters in <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">{city}</span></h1>
        <p className="text-white/50 font-medium text-lg">Find the best cinematic experiences near you</p>
      </div>
      
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {ALL_THEATERS && ALL_THEATERS.length > 0 ? (
          ALL_THEATERS.map(t => (
            <motion.div whileHover={{ y: -5 }} key={t.id} className="bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl p-6 flex flex-col items-center text-center shadow-xl hover:bg-white/10 hover:border-white/20 transition-all group relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <div className="absolute bottom-0 left-0 w-32 h-32 bg-secondary/20 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
              
              <div className="text-5xl mb-4 drop-shadow-lg relative z-10">{t.icon || '🎬'}</div>
              <h3 className="text-xl font-black text-white mb-2 relative z-10 group-hover:text-primary transition-colors">{t.name}</h3>
              <div className="flex items-center gap-2 text-white/50 text-sm font-medium mb-1 relative z-10"><MapPin size={14} className="text-primary"/> {t.location}</div>
              <div className="text-xs text-white/40 mb-4 relative z-10">{t.distance} away</div>
              
              <div className="flex items-center gap-2 bg-amber-500/10 text-amber-500 px-3 py-1 rounded-full text-sm font-bold border border-amber-500/20 mb-6 relative z-10">
                <Star size={14} fill="currentColor" /> {t.rating} <span className="opacity-50 text-xs font-medium">/ 5</span> • <span className="opacity-80 text-xs">{t.screens} Screens</span>
              </div>
              
              <div className="flex flex-wrap justify-center gap-2 mb-8 relative z-10">
                {t.facilities?.map(f => <span key={f} className="text-xs font-bold text-white/70 bg-white/10 px-3 py-1.5 rounded-lg border border-white/5">{f}</span>)}
              </div>
              
              <button className="w-full mt-auto bg-white/5 hover:bg-gradient-to-r hover:from-primary hover:to-secondary text-white font-bold py-3 rounded-xl border border-white/10 hover:border-transparent transition-all relative z-10" onClick={() => go('home')}>View Movies Here</button>
            </motion.div>
          ))
        ) : (
          <div className="col-span-full py-20 text-center bg-white/5 rounded-3xl border border-white/10 backdrop-blur-md">
            <p className="text-white/40 font-medium text-lg">No theaters available in your location</p>
          </div>
        )}
      </div>
    </motion.div>
  );

  /* ══════════════════════════════════════════════════════════════
     OFFERS VIEW
     ══════════════════════════════════════════════════════════════ */
  const OffersView = () => (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen bg-darkBg px-4 md:px-8 py-6 pb-24">
      <button className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 px-4 py-2 rounded-full text-white/50 hover:text-white transition-colors text-sm font-semibold mb-8 shadow-lg" onClick={() => go('home')}>← Back to Home</button>
      <div className="mb-10 text-center max-w-2xl mx-auto">
        <h1 className="text-3xl md:text-5xl font-black text-white mb-3">Offers &amp; <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-500">Discounts</span></h1>
        <p className="text-white/50 font-medium text-lg">Save more on every booking with our exclusive deals.</p>
      </div>

      <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
        {OFFERS_PAGE && OFFERS_PAGE.length > 0 ? (
          OFFERS_PAGE.map(o => (
            <motion.div whileHover={{ scale: 1.02 }} key={o.id} className="bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl p-6 flex gap-6 shadow-xl hover:bg-white/10 hover:border-white/20 transition-all overflow-hidden relative">
              <div className="absolute -right-10 -top-10 w-32 h-32 bg-gradient-to-br from-amber-500 to-orange-500 rounded-full blur-3xl opacity-20"></div>
              
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center text-3xl shadow-lg shrink-0 text-white border border-white/20 relative z-10">
                {o.icon}
              </div>
              <div className="flex-1 relative z-10 flex flex-col">
                <div className="flex justify-between items-start gap-2 mb-2">
                  <h3 className="text-xl font-bold text-white leading-tight">{o.title}</h3>
                  <div className="bg-green-500/20 text-green-400 text-[10px] font-black uppercase tracking-wider px-2 py-1 rounded-lg border border-green-500/30 whitespace-nowrap shrink-0">{o.discount} OFF</div>
                </div>
                <p className="text-white/50 text-sm font-medium mb-4 leading-relaxed">{o.desc}</p>
                
                <div className="mt-auto">
                  <div className="flex items-center justify-between bg-black/50 p-2 pl-4 rounded-xl border border-white/10 mb-3">
                    <span className="font-mono text-amber-400 font-bold tracking-widest text-lg">{o.code}</span>
                    <button className="bg-white/10 hover:bg-white/20 text-white text-xs font-bold px-4 py-2 rounded-lg transition-colors flex items-center gap-2" onClick={() => onCopy(o.code)}>
                      {copied === o.code ? <><Check size={14} className="text-green-400" /> Copied</> : <><Copy size={14} /> Copy</>}
                    </button>
                  </div>
                  <div className="flex justify-between items-center text-xs font-bold text-white/40 uppercase tracking-widest">
                    <span>Valid till: <span className="text-white/70 ml-1">{o.validity}</span></span>
                    <span>Min spend: <span className="text-white/70 ml-1">₹{o.min}</span></span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))
        ) : (
          <div className="col-span-full py-20 text-center bg-white/5 rounded-3xl border border-white/10 backdrop-blur-md">
            <p className="text-white/40 font-medium text-lg">No offers available right now</p>
          </div>
        )}
      </div>
    </motion.div>
  );

  /* ══════════════════════════════════════════════════════════════
     EDIT PROFILE VIEW
     ══════════════════════════════════════════════════════════════ */
  const EditProfileView = () => (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen bg-darkBg px-4 md:px-8 py-6">
      <button className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 px-4 py-2 rounded-full text-white/50 hover:text-white transition-colors text-sm font-semibold mb-8 shadow-lg" onClick={() => go('profile')}>← Back to Profile</button>
      
      <div className="max-w-md mx-auto">
        <h2 className="text-3xl font-black text-white mb-2 text-center">Edit Profile</h2>
        <p className="text-white/50 font-medium text-center mb-8">Update your personal information</p>

        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-secondary"></div>
          
          <div className="flex flex-col gap-5">
            {[
              { field: 'name',  label: 'Full Name', type: 'text', placeholder: 'John Doe' },
              { field: 'email', label: 'Email Address', type: 'email', placeholder: 'you@example.com' },
              { field: 'phone', label: 'Mobile Number', type: 'tel', prefix: true, maxLength: 10, placeholder: '9876543210' },
            ].map(({ field, label, type, prefix, maxLength, placeholder }) => (
              <div key={field} className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-white/60 uppercase tracking-widest pl-1">{label}</label>
                <div className={`relative flex items-center rounded-xl bg-black/50 border transition-all ${editErrors[field] ? 'border-red-500' : editForm[field] && !editErrors[field] ? 'border-green-500' : 'border-white/10 focus-within:border-primary'}`}>
                  {prefix && <span className="text-white/40 font-bold pl-4 border-r border-white/10 pr-3 py-3.5 text-sm">+91</span>}
                  <input className="w-full bg-transparent border-none outline-none py-3.5 px-4 text-white placeholder-white/20 text-sm font-medium" type={type} maxLength={maxLength} placeholder={placeholder} value={editForm[field] || ''} onChange={e => chgEdit(field, e.target.value)} />
                  {editForm[field] && !editErrors[field] && <CheckCircle size={18} className="text-green-500 absolute right-4" />}
                  {editErrors[field] && <AlertCircle size={18} className="text-red-500 absolute right-4" />}
                </div>
                {editErrors[field] && <p className="text-red-400 text-xs font-bold pl-1 flex items-center gap-1 mt-0.5"><AlertCircle size={12} />{editErrors[field]}</p>}
              </div>
            ))}
          </div>

          <div className="flex gap-4 mt-8 pt-6 border-t border-white/10">
            <button className="flex-1 bg-white/5 hover:bg-white/10 text-white font-bold py-3.5 rounded-xl border border-white/10 transition-colors" onClick={() => go('profile')}>Cancel</button>
            <button className="flex-1 bg-gradient-to-r from-primary to-secondary text-white font-black py-3.5 rounded-xl shadow-[0_5px_20px_rgba(255,0,128,0.3)] hover:shadow-[0_10px_30px_rgba(255,0,128,0.5)] hover:scale-105 transition-all" onClick={saveProfile}>Save Changes</button>
          </div>
        </div>
      </div>
    </motion.div>
  );

  /* ══════════════════════════════════════════════════════════════
     WATCHLIST VIEW
     ══════════════════════════════════════════════════════════════ */
  const WatchlistView = () => (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen bg-darkBg px-4 md:px-8 py-6 pb-24">
      <button className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 px-4 py-2 rounded-full text-white/50 hover:text-white transition-colors text-sm font-semibold mb-8 shadow-lg" onClick={() => go('profile')}>← Back to Profile</button>
      
      <div className="mb-10">
        <h2 className="text-4xl font-black text-white mb-2 flex items-center gap-3"><Heart className="text-primary" fill="currentColor" /> My Watchlist</h2>
        <p className="text-white/50 font-medium">Movies you want to watch ({favs.length})</p>
      </div>

      {favs.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 bg-white/5 border border-white/10 rounded-3xl backdrop-blur-md max-w-lg mx-auto text-center shadow-xl mt-12">
          <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mb-6"><Heart size={40} className="text-white/20" /></div>
          <h2 className="text-2xl font-bold text-white mb-2">Your watchlist is empty</h2>
          <p className="text-white/50 font-medium mb-8">Add movies here to keep track of what you want to watch</p>
          <button className="bg-gradient-to-r from-primary to-secondary text-white font-bold py-3 px-8 rounded-xl hover:scale-105 transition-transform shadow-[0_0_20px_rgba(255,0,128,0.3)]" onClick={() => go('home')}>Browse Movies</button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6">
          {favs.map(movieId => {
            const m = MOVIES.find(mv => mv.id === movieId);
            if (!m) return null;
            return (
              <motion.div whileHover={{ y: -5, scale: 1.02 }} key={m.id} className="bg-white/5 border border-white/10 rounded-xl overflow-hidden cursor-pointer group shadow-xl" onClick={() => { setMovie(m); go('detail'); }}>
                <div className="relative aspect-[2/3] overflow-hidden">
                  <img src={m.poster} alt={m.title} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-80 group-hover:opacity-60 transition-opacity"></div>
                  
                  {/* Remove Button Overlay */}
                  <button onClick={e => { e.stopPropagation(); toggleFav(m.id); }} className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/60 backdrop-blur-md border border-white/10 flex items-center justify-center text-white/60 hover:text-red-500 hover:bg-white/10 hover:border-red-500/50 transition-all z-20 group/btn shadow-lg" title="Remove from Watchlist">
                    <X size={16} className="group-hover/btn:scale-110 transition-transform"/>
                  </button>
                  
                  <div className="absolute bottom-3 left-3 right-3 text-white">
                    <div className="flex items-center gap-1.5 text-xs font-bold mb-1 shadow-black drop-shadow-md">
                      <Star size={12} fill="#eab308" color="#eab308" />
                      <span>{m.rating}</span>
                    </div>
                  </div>
                </div>
                <div className="p-3 bg-black/40">
                  <h4 className="font-bold text-sm text-white truncate group-hover:text-primary transition-colors">{m.title}</h4>
                  <div className="text-xs text-white/50 font-medium truncate mt-0.5">{m.genre}</div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </motion.div>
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
      <div className="min-h-screen bg-darkBg px-4 md:px-8 py-6 pb-24">
        <button className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 px-4 py-2 rounded-full text-white/50 hover:text-white transition-colors text-sm font-semibold mb-8 shadow-lg" onClick={() => go('home')}>← Back to Home</button>
        <div className="flex flex-col items-center justify-center p-12 bg-white/5 border border-white/10 rounded-3xl backdrop-blur-md max-w-lg mx-auto text-center shadow-xl mt-12">
          <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mb-6"><User size={40} className="text-white/20" /></div>
          <h2 className="text-2xl font-bold text-white mb-2">Not Logged In</h2>
          <p className="text-white/50 font-medium mb-8">Please sign in to view your profile</p>
          <button className="bg-gradient-to-r from-primary to-secondary text-white font-bold py-3 px-8 rounded-xl hover:scale-105 transition-transform shadow-[0_0_20px_rgba(255,0,128,0.3)]" onClick={() => { setAuthDest(null); go('auth'); }}>Sign In</button>
        </div>
      </div>
    );
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen bg-darkBg px-4 md:px-8 py-6 pb-24">
        <button className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 px-4 py-2 rounded-full text-white/50 hover:text-white transition-colors text-sm font-semibold mb-8 shadow-lg" onClick={() => go('home')}>← Back to Home</button>
        
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-[1fr_2fr] gap-8">
          
          {/* Left Column: Profile Info */}
          <div className="flex flex-col gap-6">
            
            {/* Main Profile Card */}
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 text-center relative overflow-hidden shadow-2xl">
              <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-br from-primary/30 via-transparent to-secondary/30 blur-2xl"></div>
              
              <div className="relative z-10">
                <div className="w-28 h-28 mx-auto bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center text-5xl font-black text-white shadow-[0_0_30px_rgba(255,0,128,0.4)] mb-6 ring-4 ring-white/10">
                  {user.name[0].toUpperCase()}
                </div>
                <h1 className="text-3xl font-black text-white mb-1">{user.name}</h1>
                <p className="text-white/40 text-sm font-bold uppercase tracking-widest mb-6">Member since {user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }) : 'Jan 2024'}</p>
                
                <button className="flex items-center justify-center gap-2 w-full bg-red-500/10 hover:bg-red-500/20 text-red-500 font-bold py-3 rounded-xl transition-colors border border-red-500/20" onClick={onLogout}>
                  <LogOut size={16} /> Sign Out
                </button>
              </div>
            </div>

            {/* Loyalty Credits Card */}
            <div className="bg-gradient-to-br from-amber-500/10 to-orange-500/10 border border-amber-500/30 rounded-3xl p-6 shadow-[0_0_20px_rgba(245,158,11,0.1)] relative overflow-hidden">
              <div className="absolute right-0 top-0 w-32 h-32 bg-amber-500/20 blur-3xl rounded-full"></div>
              <div className="flex justify-between items-center mb-4 relative z-10">
                <h2 className="text-lg font-bold text-amber-500 flex items-center gap-2"><Star size={18} fill="currentColor"/> Loyalty Credits</h2>
                <div className="text-[10px] font-black uppercase bg-amber-500/20 text-amber-500 px-2 py-1 rounded-md">Wallet</div>
              </div>
              <div className="text-4xl font-black text-white mb-2 relative z-10">{credits} C</div>
              <p className="text-amber-500/70 text-xs font-semibold relative z-10">Use 80 credits for 1 free ticket automatically</p>
            </div>

            {/* Quick Actions Card */}
            <div className="bg-white/5 border border-white/10 rounded-3xl p-6 flex flex-col gap-3">
              <h2 className="text-sm font-bold text-white/50 uppercase tracking-widest mb-1 pl-1">Actions</h2>
              <button className="flex items-center gap-3 bg-black/40 hover:bg-white/10 border border-white/5 p-4 rounded-2xl text-white font-semibold transition-colors group" onClick={() => go('editProfile')}>
                <div className="p-2 bg-blue-500/20 text-blue-400 rounded-lg group-hover:scale-110 transition-transform"><User size={18} /></div>
                Edit Profile Info
                <ChevronRight size={16} className="ml-auto text-white/30 group-hover:text-white/70 transition-colors" />
              </button>
              <button className="flex items-center gap-3 bg-black/40 hover:bg-white/10 border border-white/5 p-4 rounded-2xl text-white font-semibold transition-colors group" onClick={() => go('watchlist')}>
                <div className="p-2 bg-pink-500/20 text-pink-400 rounded-lg group-hover:scale-110 transition-transform"><Heart size={18} /></div>
                My Watchlist <span className="text-xs bg-white/10 px-2 py-0.5 rounded-full ml-1">{favs.length}</span>
                <ChevronRight size={16} className="ml-auto text-white/30 group-hover:text-white/70 transition-colors" />
              </button>
              <button className="flex items-center gap-3 bg-black/40 hover:bg-white/10 border border-white/5 p-4 rounded-2xl text-white font-semibold transition-colors group" onClick={() => go('bookings')}>
                <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-lg group-hover:scale-110 transition-transform"><Ticket size={18} /></div>
                Booking History <span className="text-xs bg-white/10 px-2 py-0.5 rounded-full ml-1">{allUserBookings.length}</span>
                <ChevronRight size={16} className="ml-auto text-white/30 group-hover:text-white/70 transition-colors" />
              </button>
            </div>
            
          </div>

          {/* Right Column: Stats & Detailed Info */}
          <div className="flex flex-col gap-6">
            
            {/* Quick Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white/5 border border-white/10 rounded-3xl p-5 flex flex-col items-center justify-center text-center">
                <div className="text-3xl font-black text-white mb-1">{allUserBookings.length}</div>
                <div className="text-xs text-white/50 font-bold uppercase tracking-wider">Bookings</div>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-3xl p-5 flex flex-col items-center justify-center text-center">
                <div className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary mb-1">₹{spent}</div>
                <div className="text-xs text-white/50 font-bold uppercase tracking-wider">Spent</div>
              </div>
              <div className="bg-green-500/10 border border-green-500/20 rounded-3xl p-5 flex flex-col items-center justify-center text-center">
                <div className="text-3xl font-black text-green-400 mb-1">{totalFreeTickets}</div>
                <div className="text-xs text-green-500/70 font-bold uppercase tracking-wider">Free Tickets 🎁</div>
              </div>
              <div className="bg-blue-500/10 border border-blue-500/20 rounded-3xl p-5 flex flex-col items-center justify-center text-center">
                <div className="text-3xl font-black text-blue-400 mb-1">₹{saved}</div>
                <div className="text-xs text-blue-500/70 font-bold uppercase tracking-wider">Saved 🏷️</div>
              </div>
            </div>

            {/* Detailed Info Card */}
            <div className="bg-black/50 border border-white/10 rounded-3xl p-8 shadow-2xl flex-1 backdrop-blur-md">
              <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2"><User size={20} className="text-primary"/> Personal Information</h2>
              
              <div className="flex flex-col gap-4 mb-10">
                {[['Email', user.email || '—'], ['Phone', user.phone || 'Not set'], ['Location', city]].map(([l, v]) => (
                  <div key={l} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
                    <span className="text-white/50 text-sm font-bold uppercase tracking-wider mb-1 sm:mb-0">{l}</span>
                    <span className="text-white font-medium">{v}</span>
                  </div>
                ))}
              </div>

              <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2"><Ticket size={20} className="text-secondary"/> Account Statistics</h2>
              <div className="bg-white/5 rounded-2xl border border-white/5 overflow-hidden">
                <div className="flex justify-between items-center p-4 border-b border-white/5">
                  <span className="text-white/70 text-sm font-medium">Total Credits Earned</span>
                  <span className="font-bold text-amber-500 bg-amber-500/10 px-2 py-1 rounded-md text-sm">+{totalCreditsEarned}</span>
                </div>
                <div className="flex justify-between items-center p-4 border-b border-white/5">
                  <span className="text-white/70 text-sm font-medium">Total Credits Used</span>
                  <span className="font-bold text-red-400 bg-red-400/10 px-2 py-1 rounded-md text-sm">-{totalCreditsUsed}</span>
                </div>
                <div className="flex justify-between items-center p-4 border-b border-white/5">
                  <span className="text-white/70 text-sm font-medium drop-shadow-sm flex items-center gap-1.5"><Ticket size={14}/> Free Tickets Redeemed</span>
                  <span className="font-bold text-green-400 bg-green-500/10 px-2 py-1 rounded-md text-sm">{totalFreeTickets}</span>
                </div>
                <div className="flex justify-between items-center p-4">
                  <span className="text-white/70 text-sm font-medium flex items-center gap-1.5"><ShoppingBag size={14}/> Snacks Spent</span>
                  <span className="font-bold text-white">₹{totalSnacksSpent}</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </motion.div>
    );
  };
