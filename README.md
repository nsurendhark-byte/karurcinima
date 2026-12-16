# Karur Cinemas 2.0

A full-stack **Next.js (App Router) + TypeScript + Tailwind CSS** movie discovery and online ticket-booking platform for **Karur Cinemas** (Karur Cines Associates), covering all 4 Karur theatre complexes and 8 screens:

- **Ajantha Ellora** (`Ajantha 4K Dolby Atmos`, `Ellora 4K Dolby Atmos`) — 19/A, Coimbatore Road, Karur
- **Thinnappa Theatres** (`Thinnappa Screen 1 4K Dolby Atmos`, `Thinnappa Screen 2 RGB Laser Atmos`) — 37, Aarthi Complex, West Pradhakshanam Road, Karur
- **Kalaiarangam Kavithalaya** (`Kalaiarangam 4K Dolby Atmos`, `Kavithalaya`) — 75, Rathinam Salai, Karur
- **Amutha Ponamutha** (`Amutha 4K Dolby Atmos`, `Ponamutha Dolby Atmos`) — 16, Rathinam Salai, Neelimedu, Karur

> **Why GitHub / GitHub Pages shows this README:** GitHub repositories display `README.md` on the repository page, and GitHub Pages only hosts static HTML/CSS/JS. Because Karur Cinemas 2.0 uses Next.js Server Components, API routes, authentication, seat locking, and server-side payment verification, deploy it to **Vercel** (not GitHub Pages).

## Official Source & Payment Verification Policy
- `https://www.karurcinemas.com/` is Karur Cinemas' official authorized online ticket-booking source.
- This platform **never simulates confirmed payments**. Bookings start as `PENDING_PAYMENT` seat holds (`booked_seats` table locked for 10 minutes via ACID database transactions) and transition to `CONFIRMED` with a QR pass only after server-side payment gateway signature verification (`src/lib/payments.ts`).

## Database Architecture (Local SQLite + Production PostgreSQL)
- **Local Development:** Automatically uses Node's built-in SQLite (`data/karur-cinemas.db`) when `DATABASE_URL` / `POSTGRES_URL` is unset.
- **Vercel / Production:** Uses **PostgreSQL** (`pg`) via `DATABASE_URL` or `POSTGRES_URL` (e.g. Neon, Supabase, or Vercel Postgres) because Vercel Serverless Functions have a read-only filesystem and ephemeral `/tmp` storage.
- **Migrating existing local SQLite data to PostgreSQL:**
  ```bash
  # With DATABASE_URL set in .env.local or shell:
  npm run migrate:postgres
  ```

## Local Development

1. Copy `.env.example` to `.env.local` and set `AUTH_SECRET` (32+ chars), plus optional `ADMIN_EMAIL` / `ADMIN_PASSWORD`.
2. Install, optionally seed an admin user, and start the dev server:
   ```bash
   npm install
   npm run seed
   npm run dev
   ```
3. Open [http://localhost:3000](http://localhost:3000).

## Production Build & Vercel Deployment

1. Import `https://github.com/nsurendhark-byte/karurcinima` in [Vercel](https://vercel.com/new).
2. Framework Preset: **Next.js** (Build Command: `npm run build`, Install Command: `npm install`).
3. Connect a **PostgreSQL** integration (e.g., Neon or Supabase) so `DATABASE_URL` or `POSTGRES_URL` is set automatically.
4. Add Environment Variables in Vercel Project Settings:
   - `AUTH_SECRET` (required, 32+ random characters)
   - `DATABASE_URL` (or `POSTGRES_URL`)
   - `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` (for initial admin account bootstrap)
   - `PAYMENT_GATEWAY_PROVIDER`, `PAYMENT_KEY_ID`, `PAYMENT_KEY_SECRET`, `PAYMENT_WEBHOOK_SECRET` (when connecting live/sandbox gateway)
5. Deploy — future pushes to `main` on GitHub will automatically trigger Vercel deployments.
