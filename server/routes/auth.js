import { Router } from 'express';
import { attemptLogin, setupFirstUser, registerUser, nameTaken, signToken, requireAuth, hasUsers } from '../auth.js';

const router = Router();

// Whether any user exists yet (drives the login vs first-run setup screen).
router.get('/status', async (_req, res) => {
  res.json({ hasUsers: await hasUsers() });
});

router.post('/login', async (req, res) => {
  const { name = '', pin = '' } = req.body || {};
  if (!/^\d{4,6}$/.test(String(pin))) {
    return res.status(422).json({ error: 'PIN must be 4–6 digits.' });
  }
  const user = await attemptLogin(String(name), String(pin));
  if (!user) return res.status(401).json({ error: 'Invalid name or PIN.' });
  res.json({ token: signToken(user), user: { id: user.id, name: user.name, is_admin: !!user.is_admin } });
});

router.post('/setup', async (req, res) => {
  if (await hasUsers()) return res.status(409).json({ error: 'Setup already completed.' });
  const { name = '', pin = '', pin_confirm = '' } = req.body || {};
  if (!name.trim()) return res.status(422).json({ error: 'Please enter your name.' });
  if (!/^\d{6}$/.test(String(pin))) return res.status(422).json({ error: 'PIN must be exactly 6 digits.' });
  if (pin !== pin_confirm) return res.status(422).json({ error: 'PINs do not match.' });
  const user = await setupFirstUser(String(name), String(pin));
  res.json({ token: signToken(user), user: { id: user.id, name: user.name, is_admin: !!user.is_admin } });
});

// Self-service registration — anyone can create a regular (non-admin) account.
router.post('/register', async (req, res) => {
  const { name = '', pin = '', pin_confirm = '' } = req.body || {};
  if (!name.trim()) return res.status(422).json({ error: 'Please enter your name.' });
  if (!/^\d{6}$/.test(String(pin))) return res.status(422).json({ error: 'PIN must be exactly 6 digits.' });
  if (pin !== pin_confirm) return res.status(422).json({ error: 'PINs do not match.' });
  if (await nameTaken(name)) return res.status(409).json({ error: 'That name is already taken — choose another.' });
  try {
    const user = await registerUser(String(name), String(pin));
    res.json({ token: signToken(user), user: { id: user.id, name: user.name, is_admin: !!user.is_admin } });
  } catch (e) {
    // Unique-index race: surface a friendly message rather than a 500.
    if (e && e.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'That name is already taken — choose another.' });
    throw e;
  }
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: { id: req.user.uid, name: req.user.name, is_admin: !!req.user.is_admin } });
});

export default router;
