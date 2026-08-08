import { useEffect, useMemo, useRef, useState } from 'react';
import { api } from '../api.js';

const BLANK = {
  name: '', username: '', password: '', auth: '', email: '', email_password: '',
  recovery_email: '', recovery_password: '', bm: '', ad_account_ids: '', page_url: '',
  notes: '', api_token: '',
};

export default function Accounts() {
  const [accounts, setAccounts] = useState([]);
  const [q, setQ] = useState('');
  const [flash, setFlash] = useState(null);
  const [editing, setEditing] = useState(null);   // account object or {} for new; null = closed
  const [busy, setBusy] = useState(false);

  const load = async () => {
    const { accounts } = await api('/accounts');
    setAccounts(accounts);
  };
  useEffect(() => { load().catch((e) => setFlash({ type: 'error', msg: e.message })); }, []);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return accounts;
    return accounts.filter((a) =>
      `${a.name}${a.username}${a.email}${a.bm}${a.ad_account_ids}`.toLowerCase().includes(s)
    );
  }, [accounts, q]);

  const openNew = () => setEditing({ ...BLANK });
  const openEdit = (a) => setEditing({ ...BLANK, ...a, api_token: '' });

  const save = async (e) => {
    e.preventDefault();
    setBusy(true); setFlash(null);
    try {
      const isEdit = !!editing.id;
      const res = isEdit
        ? await api(`/accounts/${editing.id}`, { method: 'PUT', body: editing })
        : await api('/accounts', { method: 'POST', body: editing });
      setFlash({ type: 'success', msg: res.msg });
      setEditing(null);
      await load();
    } catch (e) { setFlash({ type: 'error', msg: e.message }); }
    finally { setBusy(false); }
  };

  const toggle = async (a) => {
    await api(`/accounts/${a.id}/toggle`, { method: 'POST' });
    await load();
  };
  const remove = async (a) => {
    if (!confirm(`Delete account '${a.name}'? This cannot be undone.`)) return;
    await api(`/accounts/${a.id}`, { method: 'DELETE' });
    setFlash({ type: 'success', msg: 'Account deleted.' });
    await load();
  };

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Meta Accounts</h1>
          <p className="muted">Credential vault for your Meta ad accounts.</p>
        </div>
        <button className="btn primary" onClick={openNew}>+ Add Account</button>
      </div>

      {flash && <div className={`alert ${flash.type}`}>{flash.msg}</div>}

      <div className="toolbar">
        <input className="search" placeholder="Search name, email, BM, ad accounts…"
               value={q} onChange={(e) => setQ(e.target.value)} />
        <span className="muted">{filtered.length} account{filtered.length !== 1 ? 's' : ''}</span>
      </div>

      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>Name</th><th>Username</th><th>Email</th><th>BM</th>
              <th>Ad Accounts</th><th>Status</th><th className="right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr><td colSpan={7} className="empty">No accounts yet.</td></tr>
            )}
            {filtered.map((a) => (
              <tr key={a.id} className={a.active ? '' : 'dim'}>
                <td className="strong">{a.name}</td>
                <td>{a.username}</td>
                <td>{a.email}</td>
                <td className="tags">{(a.bm || '').split(',').filter(Boolean).map((t) => <span key={t} className="tag">{t}</span>)}</td>
                <td className="tags">{(a.ad_account_ids || '').split(',').filter(Boolean).map((t) => <span key={t} className="tag blue">{t}</span>)}</td>
                <td>
                  <button className={`pill ${a.active ? 'ok' : 'off'}`} onClick={() => toggle(a)} title="Toggle active">
                    {a.active ? 'Active' : 'Paused'}
                  </button>
                </td>
                <td className="right">
                  <button className="btn sm" onClick={() => openEdit(a)}>Edit</button>
                  <button className="btn sm danger" onClick={() => remove(a)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <AccountModal
          editing={editing} setEditing={setEditing} save={save} busy={busy}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}

// ── Reusable text field, with optional password reveal (eye toggle) ──
function Field({ label, k, editing, setEditing, reveal = false, span = 1, placeholder, hint }) {
  const [show, setShow] = useState(false);
  const set = (v) => setEditing({ ...editing, [k]: v });
  return (
    <div className="fld" style={{ gridColumn: `span ${span}` }}>
      <label>{label}{hint && <small className="fld-hint"> {hint}</small>}</label>
      <div className={`input-wrap ${reveal ? 'has-eye' : ''}`}>
        <input
          type={reveal && !show ? 'password' : 'text'}
          value={editing[k] ?? ''}
          placeholder={placeholder}
          onChange={(e) => set(e.target.value)}
        />
        {reveal && (
          <button type="button" className="eye" tabIndex={-1}
                  onClick={() => setShow((s) => !s)} title={show ? 'Hide' : 'Show'}>
            {show ? '🙈' : '👁'}
          </button>
        )}
      </div>
    </div>
  );
}

// ── Chip / tag input — stores a comma-joined string; Enter or "," adds ──
function TagField({ label, k, editing, setEditing, span = 1, placeholder }) {
  const [draft, setDraft] = useState('');
  const ref = useRef(null);
  const tags = String(editing[k] || '').split(',').map((t) => t.trim()).filter(Boolean);
  const commit = (list) => setEditing({ ...editing, [k]: list.join(',') });

  const add = () => {
    const v = draft.trim().replace(/,+$/, '');
    if (v && !tags.includes(v)) commit([...tags, v]);
    setDraft('');
  };
  // Split off completed tokens whenever a comma appears (typing or paste).
  const onChange = (e) => {
    const val = e.target.value;
    if (val.includes(',')) {
      const parts = val.split(',');
      const last = parts.pop();
      const merged = [...tags];
      for (const p of parts.map((s) => s.trim()).filter(Boolean)) {
        if (!merged.includes(p)) merged.push(p);
      }
      commit(merged);
      setDraft(last);
    } else {
      setDraft(val);
    }
  };
  const onKey = (e) => {
    if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add(); }
    else if (e.key === 'Backspace' && !draft && tags.length) commit(tags.slice(0, -1));
  };

  return (
    <div className="fld" style={{ gridColumn: `span ${span}` }}>
      <label>
        {label} <small className="fld-hint">— press <kbd>Enter</kbd> or <kbd>,</kbd> to add multiple</small>
      </label>
      <div className="tag-input" onClick={() => ref.current?.focus()}>
        {tags.map((t) => (
          <span key={t} className="chip">
            {t}
            <button type="button" onClick={() => commit(tags.filter((x) => x !== t))}>×</button>
          </span>
        ))}
        <input
          ref={ref} value={draft} placeholder={tags.length ? '' : placeholder}
          onChange={onChange} onKeyDown={onKey} onBlur={add}
        />
      </div>
    </div>
  );
}

function AccountModal({ editing, setEditing, save, busy, onClose }) {
  const isEdit = !!editing.id;
  const p = { editing, setEditing };
  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <form className="modal wide" onMouseDown={(e) => e.stopPropagation()} onSubmit={save}>
        <div className="modal-head">
          <h3><span className="head-ic">⊕</span> {isEdit ? `Edit Account — ${editing.name}` : 'Add New Account'}</h3>
          <button type="button" className="x" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          <section className="acc-section">
            <div className="acc-title">Identity</div>
            <div className="acc-grid cols-4">
              <Field label="Name *" k="name" {...p} placeholder="e.g. Payal Sarthi" />
              <Field label="Username / Phone" k="username" {...p} placeholder="61578267976102" />
              <Field label="Password" k="password" {...p} reveal placeholder="••••••••" />
              <Field label="Auth Code" k="auth" {...p} placeholder="RXOB B5PY 3GRZ …" />
            </div>
          </section>

          <section className="acc-section">
            <div className="acc-title">Email</div>
            <div className="acc-grid cols-3">
              <Field label="Email" k="email" {...p} placeholder="user@outlook.com" />
              <Field label="Email Password" k="email_password" {...p} reveal placeholder="••••••••" />
              <Field label="Recovery Email" k="recovery_email" {...p} placeholder="recovery@gmail.com" />
              <Field label="Recovery Password" k="recovery_password" {...p} reveal span={1} placeholder="••••••••" />
            </div>
          </section>

          <section className="acc-section">
            <div className="acc-title">Ad IDs &amp; Page</div>
            <div className="acc-grid cols-2">
              <TagField label="BM ID(s)" k="bm" {...p} placeholder="e.g. 915629501071368" />
              <TagField label="Ad Account ID(s)" k="ad_account_ids" {...p} placeholder="e.g. act_1234567890" />
              <Field label="Facebook Page URL" k="page_url" {...p} placeholder="https://www.facebook.com/profile.php?id=…" />
              <Field label="Notes" k="notes" {...p} placeholder="Optional notes" />
            </div>
          </section>

          <section className="acc-section">
            <div className="acc-title">
              API Sync <small className="fld-hint">— auto-pull daily spend from the Meta Graph API into this owner’s P&amp;L</small>
            </div>
            <div className="acc-grid cols-1">
              <Field
                label={<>API Token <small className="fld-hint">— System User token with <code>ads_read</code></small></>}
                k="api_token" {...p} reveal
                placeholder={isEdit ? 'Leave blank to keep current token' : 'EAAG…'}
              />
            </div>
          </section>
        </div>

        <div className="modal-foot">
          <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
          <button className="btn primary" disabled={busy}>
            {busy ? 'Saving…' : <>✔ {isEdit ? 'Save Changes' : 'Add Account'}</>}
          </button>
        </div>
      </form>
    </div>
  );
}
