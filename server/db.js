import mysql from 'mysql2/promise';
import 'dotenv/config';

// Build a connection pool to the MySQL database. Managed/cloud MySQL usually
// requires TLS — enable it with DB_SSL=true (set DB_SSL_REJECT=false only if the
// provider uses a self-signed cert and you accept the risk).
function makePool() {
  const ssl = process.env.DB_SSL === 'true'
    ? { rejectUnauthorized: process.env.DB_SSL_REJECT !== 'false' }
    : undefined;

  return mysql.createPool({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'campaigns',
    waitForConnections: true,
    connectionLimit: Number(process.env.DB_POOL || 5),
    namedPlaceholders: false,
    charset: 'utf8mb4',
    ...(ssl ? { ssl } : {}),
  });
}

// Reuse one pool across warm serverless invocations (Vercel keeps the module
// cached between requests) so we don't exhaust the database's connection limit.
export const pool = globalThis.__campaignPool || (globalThis.__campaignPool = makePool());

// Small helpers so route code stays terse.
export async function q(sql, params = []) {
  const [rows] = await pool.query(sql, params);
  return rows;
}
export async function q1(sql, params = []) {
  const rows = await q(sql, params);
  return rows[0] || null;
}
