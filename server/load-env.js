// Load environment variables from server/.env — by ABSOLUTE path, so the app
// always picks up your database details no matter which directory it's started
// from. (On Vercel there is no .env file; the platform's Environment Variables
// are already in process.env, and dotenv simply leaves them untouched.)
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '.env') });
