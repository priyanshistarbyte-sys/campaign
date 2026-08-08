import { Router } from 'express';
import { q, q1 } from '../db.js';
import { requireAuth } from '../auth.js';

const router = Router();
router.use(requireAuth);

// Editable columns on meta_accounts (the credential vault).
const FIELDS = [
  'name', 'username', 'password', 'auth', 'email', 'email_password',
  'recovery_email', 'recovery_password', 'bm', 'ad_account_ids', 'page_url', 'notes',
];

const normTags = (raw) =>
  String(raw || '').split(',').map((s) => s.trim()).filter(Boolean).join(',');

function sanitize(body) {
  const d = {};
  for (const f of FIELDS) d[f] = String(body?.[f] ?? '').trim();
  d.bm = normTags(body?.bm);
  d.ad_account_ids = normTags(body?.ad_account_ids);
  return d;
}

// ── List (with optional search) ──
router.get('/', async (req, res) => {
  const search = String(req.query.q || '').trim().toLowerCase();
  let rows = await q('SELECT * FROM meta_accounts ORDER BY name, id');
  if (search) {
    rows = rows.filter((a) =>
      `${a.name}${a.username}${a.email}${a.bm}${a.ad_account_ids}`.toLowerCase().includes(search)
    );
  }
  res.json({ accounts: rows });
});

router.get('/:id', async (req, res) => {
  const row = await q1('SELECT * FROM meta_accounts WHERE id = ?', [req.params.id]);
  if (!row) return res.status(404).json({ error: 'Account not found.' });
  res.json({ account: row });
});

// ── Create ──
router.post('/', async (req, res) => {
  const d = sanitize(req.body);
  if (!d.name) return res.status(422).json({ error: 'Name is required.' });
  const now = new Date();
  const cols = [...FIELDS, 'owner_user_id', 'api_token', 'created_at', 'updated_at'];
  const vals = [...FIELDS.map((f) => d[f]), req.user.uid, String(req.body?.api_token ?? '').trim(), now, now];
  const ph = vals.map(() => '?').join(',');
  const [r] = await q(`INSERT INTO meta_accounts (\`${cols.join('`,`')}\`) VALUES (${ph})`, vals).then((x) => [x]);
  res.json({ ok: true, id: r.insertId, msg: `Account '${d.name}' added.` });
});

// ── Update ──
router.put('/:id', async (req, res) => {
  const id = Number(req.params.id);
  const d = sanitize(req.body);
  if (!id || !d.name) return res.status(422).json({ error: 'Name is required.' });
  const sets = FIELDS.map((f) => `\`${f}\`=?`);
  const vals = FIELDS.map((f) => d[f]);
  const tok = String(req.body?.api_token ?? '').trim();
  if (tok !== '') { sets.push('`api_token`=?'); vals.push(tok); }
  sets.push('`updated_at`=?'); vals.push(new Date());
  vals.push(id);
  await q(`UPDATE meta_accounts SET ${sets.join(',')} WHERE id=?`, vals);
  res.json({ ok: true, msg: 'Account updated.' });
});

// ── Toggle active ──
router.post('/:id/toggle', async (req, res) => {
  await q('UPDATE meta_accounts SET active = 1 - active WHERE id = ?', [req.params.id]);
  res.json({ ok: true, msg: 'Status toggled.' });
});

// ── Delete ──
router.delete('/:id', async (req, res) => {
  await q('DELETE FROM meta_accounts WHERE id = ?', [req.params.id]);
  res.json({ ok: true, msg: 'Account deleted.' });
});

export default router;
