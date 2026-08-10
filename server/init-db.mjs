// Create the schema on a remote/managed MySQL in one command.
//
//   1. Copy .env.remote.example  →  .env.remote  and fill in your DB details.
//   2. From the server/ folder run:   node init-db.mjs
//
// It connects to your database, creates it if needed, and runs deploy/schema.sql.
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mysql from 'mysql2/promise';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load credentials from server/.env.remote (falls back to existing env vars).
const envPath = path.join(__dirname, '.env.remote');
if (fs.existsSync(envPath)) dotenv.config({ path: envPath });
else console.warn('No .env.remote found — using existing environment variables.\n');

const {
  DB_HOST, DB_PORT = '3306', DB_USER, DB_PASSWORD = '', DB_NAME,
  DB_SSL, DB_SSL_REJECT,
} = process.env;

if (!DB_HOST || !DB_USER || !DB_NAME) {
  console.error('Missing DB_HOST, DB_USER, or DB_NAME. Fill them in server/.env.remote.');
  process.exit(1);
}

const ssl = DB_SSL === 'true' ? { rejectUnauthorized: DB_SSL_REJECT !== 'false' } : undefined;
const schema = fs.readFileSync(path.join(__dirname, '../deploy/schema.sql'), 'utf8');

const conn = await mysql.createConnection({
  host: DB_HOST, port: Number(DB_PORT), user: DB_USER, password: DB_PASSWORD,
  multipleStatements: true, ...(ssl ? { ssl } : {}),
});

try {
  console.log(`Connecting to ${DB_HOST}:${DB_PORT} …`);
  await conn.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
  await conn.query(`USE \`${DB_NAME}\``);
  await conn.query(schema);
  const [rows] = await conn.query('SHOW TABLES');
  console.log(`\n✅ Schema created in "${DB_NAME}". Tables:`);
  for (const r of rows) console.log('   • ' + Object.values(r)[0]);
  console.log('\nDone. Now set the same DB_* values as Environment Variables in Vercel.');
} catch (e) {
  console.error('\n❌ Failed:', e.code || '', e.message);
  if (String(e.message).toLowerCase().includes('ssl') || e.code === 'HANDSHAKE_SSL_ERROR') {
    console.error('Tip: TLS issue — set DB_SSL=true (and DB_SSL_REJECT=false if the cert is self-signed).');
  }
  process.exitCode = 1;
} finally {
  await conn.end();
}
