import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';

const COPY = {
  verify:   { sub: 'Sign in with your PIN',        cta: 'Sign in' },
  setup:    { sub: 'Create the first admin account', cta: 'Create admin' },
  register: { sub: 'Create your account',           cta: 'Register' },
};

export default function Login() {
  const { login, setup, register } = useAuth();
  const nav = useNavigate();
  const [mode, setMode] = useState('verify');      // 'verify' | 'setup' | 'register'
  const [hasUsers, setHasUsers] = useState(true);
  const [name, setName] = useState('');
  const [pin, setPin] = useState('');
  const [pin2, setPin2] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api('/auth/status')
      .then(({ hasUsers }) => { setHasUsers(hasUsers); setMode(hasUsers ? 'verify' : 'setup'); })
      .catch(() => {});
  }, []);

  const needsConfirm = mode !== 'verify';   // setup + register both confirm the PIN

  const switchMode = (m) => { setMode(m); setErr(''); setPin(''); setPin2(''); };

  const submit = async (e) => {
    e.preventDefault();
    setErr(''); setBusy(true);
    try {
      if (mode === 'setup') await setup(name, pin, pin2);
      else if (mode === 'register') await register(name, pin, pin2);
      else await login(name, pin);
      nav('/');
    } catch (e) { setErr(e.message); }
    finally { setBusy(false); }
  };

  return (
    <div className="login-wrap">
      <form className="login-card" onSubmit={submit}>
        <div className="login-brand">📊 AdLedger Campaign</div>
        <div className="login-sub">{COPY[mode].sub}</div>

        {err && <div className="alert error">{err}</div>}

        <label>Name</label>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" autoFocus />

        <label>PIN {needsConfirm && <small>(exactly 6 digits)</small>}</label>
        <input value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
               type="password" inputMode="numeric" maxLength={6} placeholder="••••••" />

        {needsConfirm && (
          <>
            <label>Confirm PIN</label>
            <input value={pin2} onChange={(e) => setPin2(e.target.value.replace(/\D/g, ''))}
                   type="password" inputMode="numeric" maxLength={6} placeholder="••••••" />
          </>
        )}

        <button className="btn primary full" disabled={busy}>
          {busy ? 'Please wait…' : COPY[mode].cta}
        </button>

        {/* Toggle between sign-in and self-registration (only once an admin exists) */}
        {hasUsers && (
          <div className="login-toggle">
            {mode === 'verify' ? (
              <>New here? <button type="button" onClick={() => switchMode('register')}>Create an account</button></>
            ) : mode === 'register' ? (
              <>Already have an account? <button type="button" onClick={() => switchMode('verify')}>Sign in</button></>
            ) : null}
          </div>
        )}
      </form>
    </div>
  );
}
