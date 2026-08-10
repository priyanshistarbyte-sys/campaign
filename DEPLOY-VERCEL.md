# Deploy to Vercel (with external MySQL)

Vercel hosts the React frontend + the Express API (as a serverless function).
Vercel has **no MySQL**, so the database must be a separate managed MySQL service.

---

## 1. Create an external MySQL database

Pick any managed MySQL provider and create a database, e.g.:

- **Railway** → New Project → *Add MySQL* (gives host/port/user/password/db)
- **Aiven for MySQL** (free trial)
- **Clever Cloud** MySQL add-on
- Your own hosting's MySQL (cPanel, VPS, etc.) — as long as it's reachable from the internet
- Any host that gives you: `HOST`, `PORT`, `USER`, `PASSWORD`, `DATABASE`

> Most managed MySQL requires **TLS/SSL** — note that; we enable it with `DB_SSL=true`.

### Import the schema
Load [`deploy/schema.sql`](deploy/schema.sql) into that database (via the provider's
web console, or `mysql -h HOST -u USER -p DBNAME < deploy/schema.sql`).
Leave the `users` table empty — the app's first screen will create your admin.

---

## 2. Push the code to GitHub

```bash
cd C:\project\campaign
git add .
git commit -m "Vercel-ready: single app + serverless API"
git push
```

(If not yet on a remote: create a GitHub repo and `git remote add origin <url>` first.)

---

## 3. Import the project into Vercel

1. Go to **vercel.com → Add New → Project**, and import the GitHub repo.
2. Framework preset: **Other** (the included `vercel.json` already defines the build).
3. Leave build/output settings default — `vercel.json` handles them.

---

## 4. Set Environment Variables (Vercel → Project → Settings → Environment Variables)

| Name | Value |
|------|-------|
| `DB_HOST` | your MySQL host |
| `DB_PORT` | usually `3306` |
| `DB_USER` | your MySQL user |
| `DB_PASSWORD` | your MySQL password |
| `DB_NAME` | your database name |
| `DB_SSL` | `true` (most managed MySQL need this) |
| `DB_SSL_REJECT` | `false` *only if* the provider uses a self-signed cert |
| `JWT_SECRET` | a long random string (e.g. 40+ chars) |
| `JWT_EXPIRES` | `8h` |

Add them for **Production** (and Preview if you want). Then **Deploy**.

---

## 5. First run

1. Open your Vercel URL — it serves the app.
2. You'll see **"Create the first admin account"** → set your name + 6-digit PIN. That's your admin.
3. Others can then use **Create an account** on the login screen to self-register.
4. Health check: `https://<your-app>.vercel.app/api/health` → `{"ok":true,"db":"up"}`.

---

## Notes
- The frontend calls the API via same-origin `/api/...`, so no API URL config is needed.
- Uploaded images/videos in the campaign grid are **draft references only** (names), not stored on Vercel — file storage/publishing is a later phase.
- To change any secret later, update the env var in Vercel and redeploy.
- Local development is unchanged: `npm run dev` in `server/` and `client/`.
