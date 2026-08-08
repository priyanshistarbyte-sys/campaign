import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';

export default function Login() {
  const { login, setup } = useAuth();
  const nav = useNavigate();
  const [mode, setMode] = useState('verify');      // 'verify' | 'setup'
  const [name, setName] = useState('');
  const [pin, setPin] = useState('');
  const [pin2, setPin2] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api('/auth/status').then(({ hasUsers }) => setMode(hasUsers ? 'verify' : 'setup')).catch(() => {});
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setErr(''); setBusy(true);
    try {
      if (mode === 'setup') await setup(name, pin, pin2);
      else await login(name, pin);
      nav('/');
    } catch (e) { setErr(e.message); }
    finally { setBusy(false); }
  };

  return (
    <div className="login-wrap">
      <form className="login-card" onSubmit={submit}>
        <div className="login-brand">📊 AdLedger Campaign</div>
        <div className="login-sub">{mode === 'setup' ? 'Create the first admin account' : 'Sign in with your PIN'}</div>

        {err && <div className="alert error">{err}</div>}

        <label>Name</label>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" autoFocus />

        <label>PIN {mode === 'setup' && <small>(exactly 6 digits)</small>}</label>
        <input value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
               type="password" inputMode="numeric" maxLength={6} placeholder="••••••" />

        {mode === 'setup' && (
          <>
            <label>Confirm PIN</label>
            <input value={pin2} onChange={(e) => setPin2(e.target.value.replace(/\D/g, ''))}
                   type="password" inputMode="numeric" maxLength={6} placeholder="••••••" />
          </>
        )}

        <button className="btn primary full" disabled={busy}>
          {busy ? 'Please wait…' : (mode === 'setup' ? 'Create account' : 'Sign in')}
        </button>
      </form>
    </div>
  );
}
