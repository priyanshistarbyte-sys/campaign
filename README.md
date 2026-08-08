# AdLedger Campaign (React + Node/Express + MySQL)

A standalone React app replicating the **Login**, **Meta Accounts**, and **Meta Campaigns**
features from the Laravel `revenue_laravel` project. It reuses the existing
`adledger_laravel` MySQL database.

## Stack
- **client/** — React 18 + Vite (SPA)
- **server/** — Express + mysql2 + JWT auth
- **DB** — existing `adledger_laravel` (MySQL) — `users`, `meta_accounts`, `meta_campaign_drafts`, `meta_ad_accounts`, `meta_pages`, `meta_pixels`

## Setup

1. **Database** — make sure MySQL is running and `adledger_laravel` exists
   (import `adledger_laravel.sql` if needed). Edit `server/.env` if your DB
   host/user/password differ.

2. **API (server)**
   ```bash
   cd server
   npm install
   npm run dev        # http://localhost:4000
   ```

3. **Frontend (client)** — in a second terminal:
   ```bash
   cd client
   npm install
   npm run dev        # http://localhost:5173
   ```

Open **http://localhost:5173**. Log in with an existing user's **name + PIN**
(e.g. the `Priyanshi` admin). If the `users` table is empty, the first screen
lets you create the initial admin.

## Features
- **Login** — name + 6-digit PIN against `users.pin_hash` (bcrypt, incl. PHP `$2y$`), JWT session.
- **Accounts** — full CRUD over `meta_accounts` (add/edit/delete/toggle, search).
- **Meta Campaigns** — draft grid stored in `meta_campaign_drafts` (owner-scoped JSON).
  Dropdowns fill from `meta_ad_accounts` / `meta_pages` / `meta_pixels`.
  *Publishing to the Meta Marketing API is a later phase (drafts only), matching the Laravel app.*

## Notes
- The API and SPA share an origin in dev via Vite's `/api` proxy → `localhost:4000`.
- Change `JWT_SECRET` in `server/.env` before any real use.
