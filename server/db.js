import mysql from 'mysql2/promise';
import 'dotenv/config';

// Shared connection pool to the existing adledger_laravel database.
export const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'adledger_laravel',
  waitForConnections: true,
  connectionLimit: 10,
  namedPlaceholders: false,
  charset: 'utf8mb4',
});

// Small helpers so route code stays terse.
export async function q(sql, params = []) {
  const [rows] = await pool.query(sql, params);
  return rows;
}
export async function q1(sql, params = []) {
  const rows = await q(sql, params);
  return rows[0] || null;
}
