import React, { useState } from 'react';
import { Eye, EyeOff, CheckCircle, AlertCircle, Shield, ChevronRight, Film } from 'lucide-react';
import { lsGet, lsSet, okEmail, okPhone } from './utils.js';

/* ─── Password strength ─────────────────────────────────────── */
function pwStr(pw) {
  if (!pw) return { score: 0, label: '', color: 'transparent' };
  let sc = 0;
  if (pw.length >= 6)  sc++;
  if (pw.length >= 10) sc++;
  if (/[A-Z]/.test(pw)) sc++;
  if (/\d/.test(pw))    sc++;
  if (/[^A-Za-z0-9]/.test(pw)) sc++;
  return [
    { score:0, label:'',          color:'transparent' },
    { score:1, label:'Very Weak', color:'#ef4444' },
    { score:2, label:'Weak',      color:'#f97316' },
    { score:3, label:'Fair',      color:'#eab308' },
    { score:4, label:'Strong',    color:'#22c55e' },
    { score:5, label:'Very Strong', color:'#10b981' },
  ][Math.min(sc, 5)];
}

export default function AuthPage({ onLogin, authDest, go }) {
  const [tab,    setTab]    = useState('login');
  const [showP,  setShowP]  = useState(false);
  const [showP2, setShowP2] = useState(false);
  const [busy,   setBusy]   = useState(false);
  const [ok,     setOk]     = useState('');

  const [lf, setLf] = useState({ email: '', password: '' });
  const [le, setLe] = useState({});
  const [rf, setRf] = useState({ name:'', email:'', phone:'', password:'', confirm:'' });
  const [re, setRe] = useState({});

  const vlL = (f,v) => {
    if (f==='email')    return !v?'Email required':!okEmail(v)?'Invalid email':'';
    if (f==='password') return !v?'Password required':v.length<6?'Min 6 chars':'';
    return '';
  };
  const vlR = (f,v) => {
    if (f==='name')     return !v?'Name required':v.trim().length<2?'Min 2 chars':'';
    if (f==='email')    return !v?'Email required':!okEmail(v)?'Invalid email':'';
    if (f==='phone')    return v&&!okPhone(v)?'Invalid 10-digit number':'';
    if (f==='password') {
      if (!v) return 'Password required';
      if (v.length<6) return 'Min 6 chars';
      if (!/[A-Z]/.test(v)) return 'Need 1 uppercase';
      if (!/\d/.test(v))    return 'Need 1 number';
      return '';
    }
    if (f==='confirm') return !v?'Confirm password':v!==rf.password?'Passwords don\'t match':'';
    return '';
  };

  const chgL = (f,v) => { setLf(p=>({...p,[f]:v})); if(le[f]) setLe(p=>({...p,[f]:vlL(f,v)})); };
  const chgR = (f,v) => { setRf(p=>({...p,[f]:v})); if(re[f]) setRe(p=>({...p,[f]:vlR(f,v)})); };

  const submitLogin = () => {
    const errs={};
    Object.keys(lf).forEach(f=>{const e=vlL(f,lf[f]);if(e)errs[f]=e;});
    setLe(errs);
    if(Object.keys(errs).length)return;
    setBusy(true);
    setTimeout(()=>{
      const users=lsGet('cb_users',[]);
      const found=users.find(u=>u.email.toLowerCase()===lf.email.toLowerCase().trim()&&u.password===lf.password);
      if(!found){setLe({password:'Incorrect email or password.'});setBusy(false);return;}
      setOk(`Welcome back, ${found.name.split(' ')[0]}! 🎬`);
      setTimeout(()=>onLogin(found),900);
    },700);
  };

  const submitReg = () => {
    const errs={};
    Object.keys(rf).forEach(f=>{const e=vlR(f,rf[f]);if(e)errs[f]=e;});
    setRe(errs);
    if(Object.keys(errs).length)return;
    setBusy(true);
    setTimeout(()=>{
      const users=lsGet('cb_users',[]);
      if(users.find(u=>u.email.toLowerCase()===rf.email.toLowerCase().trim())){
        setRe({email:'Account already exists.'});setBusy(false);return;
      }
      const nu={
        name:rf.name.trim(),email:rf.email.toLowerCase().trim(),
        phone:rf.phone.trim(),password:rf.password,
        createdAt:new Date().toISOString(),
      };
      lsSet('cb_users',[...users,nu]);
      setOk(`Account created! Welcome, ${nu.name.split(' ')[0]}! 🎉`);
      setTimeout(()=>onLogin(nu),900);
    },700);
  };

  const pws = pwStr(rf.password);

  /* Success screen */
  if (ok) return (
    <div style={{
      display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',
      minHeight:'65vh',textAlign:'center',padding:'2rem',animation:'fadeIn 0.3s ease',
    }}>
      <div style={{
        width:78,height:78,background:'linear-gradient(135deg,#22c55e,#10b981)',
        borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',
        fontSize:'2.2rem',marginBottom:'1.2rem',animation:'pulse 1s infinite',
        boxShadow:'0 0 30px rgba(34,197,94,0.4)',
      }}>✓</div>
      <h2 style={{fontSize:'1.55rem',fontWeight:800,marginBottom:'0.35rem'}}>{ok}</h2>
      <p style={{color:'var(--text-3)',display:'flex',alignItems:'center',gap:'6px'}}>
        Redirecting <span style={{animation:'pulse 1s infinite'}}>...</span>
      </p>
    </div>
  );

  return (
    <div className="auth-page">
      <button className="back-btn" onClick={() => go(authDest==='theaters'?'detail':'home')}>
        ← Back
      </button>

      <div className="auth-wrap">
        {/* ── Brand Panel ── */}
        <div className="auth-brand">
          <div className="auth-brand-logo">🎬 CineBook</div>
          <h1 className="auth-brand-h">
            Your Cinema,<br/>
            <span className="gt">Your Way.</span>
          </h1>
          <p className="auth-brand-p">
            Book tickets, track your watchlist, and never miss a show. Join thousands of movie lovers.
          </p>
          {['Instant booking confirmation','Exclusive credits & offers','Digital QR e-tickets','Full booking history'].map(f => (
            <div key={f} className="auth-feat">
              <CheckCircle size={17} color="#22c55e" style={{flexShrink:0}} />
              {f}
            </div>
          ))}
        </div>

        {/* ── Form Panel ── */}
        <div className="auth-panel">
          {/* Tabs */}
          <div className="auth-tabs">
            <button className={`at ${tab==='login'?'active':''}`} onClick={()=>{setTab('login');setLe({});}}>Sign In</button>
            <button className={`at ${tab==='register'?'active':''}`} onClick={()=>{setTab('register');setRe({});}}>Create Account</button>
            <div className="at-bar" style={{transform:tab==='register'?'translateX(100%)':'translateX(0)'}} />
          </div>

          {tab === 'login' ? (
            <div className="af">
              <h2 className="af-title">Welcome back</h2>
              <p className="af-sub">Sign in to your CineBook account</p>

              <div className="fg">
                <label className="fl">Email <span className="req">*</span></label>
                <div className={`iw ${le.email?'err':lf.email&&!le.email?'suc':''}`}>
                  <input className="fi" type="email" placeholder="you@example.com" value={lf.email}
                    onChange={e=>chgL('email',e.target.value)} onKeyDown={e=>e.key==='Enter'&&submitLogin()} />
                  {lf.email&&!le.email&&<CheckCircle size={15} className="ic suc"/>}
                  {le.email&&<AlertCircle size={15} className="ic err"/>}
                </div>
                {le.email&&<p className="fe"><AlertCircle size={11}/>{le.email}</p>}
              </div>

              <div className="fg">
                <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:6}}>
                  <label className="fl" style={{margin:0}}>Password <span className="req">*</span></label>
                  <span className="forgot" onClick={()=>alert('Password reset link sent! (Demo)')}>Forgot?</span>
                </div>
                <div className={`iw ${le.password?'err':''}`}>
                  <input className="fi" type={showP?'text':'password'} placeholder="Your password"
                    value={lf.password} onChange={e=>chgL('password',e.target.value)}
                    onKeyDown={e=>e.key==='Enter'&&submitLogin()}
                    style={{paddingRight:'2.8rem'}} />
                  <button className="eye" type="button" onClick={()=>setShowP(p=>!p)}>
                    {showP?<EyeOff size={17}/>:<Eye size={17}/>}
                  </button>
                </div>
                {le.password&&<p className="fe"><AlertCircle size={11}/>{le.password}</p>}
              </div>

              <button className="auth-btn" onClick={submitLogin} disabled={busy}>
                {busy&&<span className="spin"/>}{busy?'Signing in…':'Sign In →'}
              </button>

              <div className="auth-or"><span>or</span></div>
              <p className="auth-sw">No account? <button className="auth-sw-btn" onClick={()=>setTab('register')}>Create one free</button></p>
              <div className="demo-note">
                <Shield size={13}/> Register first, then sign in
              </div>
            </div>
          ) : (
            <div className="af">
              <h2 className="af-title">Create account</h2>
              <p className="af-sub">Join CineBook — it's free!</p>

              {[
                {field:'name',  label:'Full Name',  type:'text',   placeholder:'John Doe'},
                {field:'email', label:'Email',       type:'email',  placeholder:'you@example.com'},
              ].map(({field,label,type,placeholder}) => (
                <div key={field} className="fg">
                  <label className="fl">{label} <span className="req">*</span></label>
                  <div className={`iw ${re[field]?'err':rf[field]&&!re[field]?'suc':''}`}>
                    <input className="fi" type={type} placeholder={placeholder}
                      value={rf[field]} onChange={e=>chgR(field,e.target.value)} />
                    {rf[field]&&!re[field]&&<CheckCircle size={15} className="ic suc"/>}
                    {re[field]&&<AlertCircle size={15} className="ic err"/>}
                  </div>
                  {re[field]&&<p className="fe"><AlertCircle size={11}/>{re[field]}</p>}
                </div>
              ))}

              <div className="fg">
                <label className="fl">Mobile <span className="opt">(optional)</span></label>
                <div className={`iw ${re.phone?'err':rf.phone&&!re.phone?'suc':''}`}>
                  <span className="pfx">+91</span>
                  <input className="fi pfxd" type="tel" placeholder="9876543210" maxLength={10}
                    value={rf.phone} onChange={e=>chgR('phone',e.target.value)} />
                  {rf.phone&&!re.phone&&<CheckCircle size={15} className="ic suc"/>}
                </div>
                {re.phone&&<p className="fe"><AlertCircle size={11}/>{re.phone}</p>}
              </div>

              <div className="fg">
                <label className="fl">Password <span className="req">*</span></label>
                <div className={`iw ${re.password?'err':''}`}>
                  <input className="fi" type={showP?'text':'password'}
                    placeholder="Min 6 chars, 1 uppercase, 1 number"
                    value={rf.password} onChange={e=>chgR('password',e.target.value)}
                    style={{paddingRight:'2.8rem'}} />
                  <button className="eye" type="button" onClick={()=>setShowP(p=>!p)}>
                    {showP?<EyeOff size={17}/>:<Eye size={17}/>}
                  </button>
                </div>
                {rf.password&&(
                  <div className="pws-row">
                    <div className="pws-bars">
                      {[1,2,3,4,5].map(i=>(
                        <div key={i} className="pws-bar" style={{background:i<=pws.score?pws.color:'rgba(255,255,255,0.1)'}} />
                      ))}
                    </div>
                    {pws.label&&<span style={{fontSize:'0.7rem',fontWeight:800,color:pws.color}}>{pws.label}</span>}
                  </div>
                )}
                {re.password&&<p className="fe"><AlertCircle size={11}/>{re.password}</p>}
              </div>

              <div className="fg">
                <label className="fl">Confirm Password <span className="req">*</span></label>
                <div className={`iw ${re.confirm?'err':rf.confirm&&!re.confirm?'suc':''}`}>
                  <input className="fi" type={showP2?'text':'password'}
                    placeholder="Re-enter password"
                    value={rf.confirm} onChange={e=>chgR('confirm',e.target.value)}
                    onKeyDown={e=>e.key==='Enter'&&submitReg()}
                    style={{paddingRight:'2.8rem'}} />
                  <button className="eye" type="button" onClick={()=>setShowP2(p=>!p)}>
                    {showP2?<EyeOff size={17}/>:<Eye size={17}/>}
                  </button>
                </div>
                {re.confirm&&<p className="fe"><AlertCircle size={11}/>{re.confirm}</p>}
              </div>

              <button className="auth-btn" onClick={submitReg} disabled={busy}>
                {busy&&<span className="spin"/>}{busy?'Creating Account…':'Create Account →'}
              </button>

              <p className="auth-terms">
                By registering you agree to our <span className="al">Terms</span> &amp; <span className="al">Privacy</span>
              </p>
              <p className="auth-sw">Already have an account? <button className="auth-sw-btn" onClick={()=>setTab('login')}>Sign in</button></p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}