import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import 'dotenv/config';
import { q, q1 } from './db.js';

const SECRET  = process.env.JWT_SECRET || 'dev-secret';
const EXPIRES = process.env.JWT_EXPIRES || '8h';

export function signToken(user) {
  return jwt.sign(
    { uid: user.id, name: user.name, is_admin: !!user.is_admin },
    SECRET,
    { expiresIn: EXPIRES }
  );
}

// Express middleware — requires a valid Bearer token; attaches req.user.
export function requireAuth(req, res, next) {
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Not authenticated.' });
  try {
    req.user = jwt.verify(token, SECRET);
    next();
  } catch {
    return res.status(401).json({ error: 'Session expired — please log in again.' });
  }
}

export function requireAdmin(req, res, next) {
  if (!req.user?.is_admin) return res.status(403).json({ error: 'Admin only.' });
  next();
}

// bcryptjs verifies PHP's $2y$ hashes, but normalise the prefix to be safe.
function verifyPin(pin, hash) {
  if (!hash) return false;
  const normalized = hash.startsWith('$2y$') ? '$2a$' + hash.slice(4) : hash;
  return bcrypt.compareSync(pin, normalized);
}

export async function hasUsers() {
  const row = await q1('SELECT COUNT(*) AS c FROM users');
  return Number(row.c) > 0;
}

// Login by name + 6-digit PIN (matches the users table's bcrypt pin_hash).
export async function attemptLogin(name, pin) {
  const user = await q1('SELECT * FROM users WHERE name = ? AND active = 1', [name.trim()]);
  if (!user || !verifyPin(pin, user.pin_hash)) return null;
  return user;
}

// First-run setup — creates the initial admin.
export async function setupFirstUser(name, pin) {
  const hash = bcrypt.hashSync(pin, 10);
  const now = new Date();
  const [res] = await q(
    'INSERT INTO users (name, pin_hash, is_admin, active, data_scope, created_at, updated_at) VALUES (?,?,1,1,\'all\',?,?)',
    [name.trim(), hash, now, now]
  ).then((r) => [r]);
  const id = res.insertId;
  return await q1('SELECT * FROM users WHERE id = ?', [id]);
}

// Self-service registration — creates a regular (non-admin) user.
export async function registerUser(name, pin) {
  const hash = bcrypt.hashSync(pin, 10);
  const now = new Date();
  const [res] = await q(
    'INSERT INTO users (name, pin_hash, is_admin, active, data_scope, created_at, updated_at) VALUES (?,?,0,1,\'own\',?,?)',
    [name.trim(), hash, now, now]
  ).then((r) => [r]);
  return await q1('SELECT * FROM users WHERE id = ?', [res.insertId]);
}

// True if a user with this name already exists (case-insensitive via table collation).
export async function nameTaken(name) {
  const row = await q1('SELECT id FROM users WHERE name = ?', [name.trim()]);
  return !!row;
}
