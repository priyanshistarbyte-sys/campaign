import { Router } from 'express';
import { q, pool } from '../db.js';
import { requireAuth, requireAdmin } from '../auth.js';

const router = Router();
router.use(requireAuth, requireAdmin);

// Reference lists (mirrors the Laravel builder's dropdown data).
const OBJECTIVES = [
  { id: 'OUTCOME_TRAFFIC', name: 'Traffic' },
  { id: 'OUTCOME_ENGAGEMENT', name: 'Engagement' },
  { id: 'OUTCOME_LEADS', name: 'Leads' },
  { id: 'OUTCOME_SALES', name: 'Sales' },
  { id: 'OUTCOME_AWARENESS', name: 'Awareness' },
  { id: 'OUTCOME_APP_PROMOTION', name: 'App promotion' },
];
const CTAS = ['LEARN_MORE', 'SHOP_NOW', 'SIGN_UP', 'SUBSCRIBE', 'DOWNLOAD', 'GET_OFFER', 'CONTACT_US', 'BOOK_TRAVEL'];
const BID_STRATEGIES = [
  { id: 'LOWEST_COST_WITHOUT_CAP', name: 'Highest volume (auto)' },
  { id: 'LOWEST_COST_WITH_BID_CAP', name: 'Bid cap' },
  { id: 'COST_CAP', name: 'Cost cap' },
];

// GET /api/campaigns → drafts for this admin + reference data for the form.
router.get('/', async (req, res) => {
  const adAccounts = (await q(
    `SELECT act_id, name, account_id, meta_account_id FROM meta_ad_accounts WHERE active = 1 ORDER BY name`
  )).map((a) => ({
    act_id: a.act_id,
    ma: Number(a.meta_account_id),
    label: `${a.name || a.act_id} (${a.account_id})`.trim(),
  }));

  const pages = (await q(`SELECT page_id, name, meta_account_id, act_id FROM meta_pages ORDER BY name`))
    .map((p) => ({ id: p.page_id, name: p.name, ma: Number(p.meta_account_id), act: p.act_id || '' }));

  const pixels = (await q(`SELECT pixel_id, name, meta_account_id, act_id FROM meta_pixels ORDER BY name`))
    .map((x) => ({ id: x.pixel_id, name: x.name, ma: Number(x.meta_account_id), act: x.act_id }));

  const drafts = (await q(
    `SELECT id, status, data FROM meta_campaign_drafts WHERE owner_user_id = ? ORDER BY position, id`,
    [req.user.uid]
  )).map((d) => {
    let row = {};
    try { row = JSON.parse(d.data) || {}; } catch { row = {}; }
    return { ...row, _id: d.id, _status: d.status };
  });

  res.json({
    drafts, adAccounts, pages, pixels,
    objectives: OBJECTIVES, ctas: CTAS, bidStrategies: BID_STRATEGIES,
  });
});

// POST /api/campaigns → upsert this admin's grid (stable ids).
//   • rows with _id  → UPDATE in place
//   • rows without   → INSERT (new id)
//   • saved rows no longer present → DELETE
// Returns the persisted rows (with ids) so the client can sync.
router.post('/', async (req, res) => {
  const rows = Array.isArray(req.body?.rows) ? req.body.rows : [];
  const owner = req.user.uid;
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const keepIds = [];
    const out = [];
    let pos = 0;

    for (const raw of rows) {
      const { _id, _status, selected, ...data } = raw || {};
      const status = _status || 'draft';
      const json = JSON.stringify(data);
      const now = new Date();

      if (_id) {
        // UPDATE existing draft (scoped to owner so ids can't be hijacked).
        await conn.query(
          'UPDATE meta_campaign_drafts SET position = ?, status = ?, data = ?, updated_at = ? WHERE id = ? AND owner_user_id = ?',
          [pos, status, json, now, _id, owner]
        );
        keepIds.push(Number(_id));
        out.push({ ...data, _id: Number(_id), _status: status });
      } else {
        // INSERT new draft.
        const [r] = await conn.query(
          'INSERT INTO meta_campaign_drafts (owner_user_id, position, status, data, created_at, updated_at) VALUES (?,?,?,?,?,?)',
          [owner, pos, status, json, now, now]
        );
        keepIds.push(r.insertId);
        out.push({ ...data, _id: r.insertId, _status: status });
      }
      pos++;
    }

    // Remove any of this owner's drafts that weren't in the posted grid.
    if (keepIds.length) {
      await conn.query(
        `DELETE FROM meta_campaign_drafts WHERE owner_user_id = ? AND id NOT IN (${keepIds.map(() => '?').join(',')})`,
        [owner, ...keepIds]
      );
    } else {
      await conn.query('DELETE FROM meta_campaign_drafts WHERE owner_user_id = ?', [owner]);
    }

    await conn.commit();
    res.json({ ok: true, rows: out, msg: 'Draft saved.' });
  } catch (e) {
    await conn.rollback();
    res.status(500).json({ error: e.message });
  } finally {
    conn.release();
  }
});

// DELETE /api/campaigns/:id → remove a single draft (owner-scoped).
router.delete('/:id', async (req, res) => {
  const [r] = await q(
    'DELETE FROM meta_campaign_drafts WHERE id = ? AND owner_user_id = ?',
    [req.params.id, req.user.uid]
  ).then((x) => [x]);
  if (!r.affectedRows) return res.status(404).json({ error: 'Draft not found.' });
  res.json({ ok: true, msg: 'Campaign deleted.' });
});

export default router;
