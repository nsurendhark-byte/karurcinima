# Karur Cinemas 2.0

A redesigned, responsive movie discovery and online ticket-booking platform for **Karur Cinemas** (Karur Cines Associates), covering all 4 Karur theatre complexes and 8 auditoriums:

- **Ajantha Ellora** (`Ajantha 4K Dolby Atmos`, `Ellora 4K Dolby Atmos`) — 19/A, Coimbatore Road, Karur
- **Thinnappa Theatres** (`Thinnappa Screen 1 4K Dolby Atmos`, `Thinnappa Screen 2 RGB Laser Atmos`) — 37, Aarthi Complex, West Pradhakshanam Road, Karur
- **Kalaiarangam Kavithalaya** (`Kalaiarangam 4K Dolby Atmos`, `Kavithalaya`) — 75, Rathinam Salai, Karur
- **Amutha Ponamutha** (`Amutha 4K Dolby Atmos`, `Ponamutha Dolby Atmos`) — 16, Rathinam Salai, Neelimedu, Karur

## Official Source & Payment Verification Policy
- `https://www.karurcinemas.com/` is Karur Cinemas' official authorized online ticket-booking source.
- This platform **never simulates confirmed payments**. Bookings start as `PENDING_PAYMENT` seat holds (`booked_seats` table locked for 10 minutes via SQLite `BEGIN IMMEDIATE` transactions) and transition to `CONFIRMED` with a QR pass only after server-side payment gateway signature verification (`src/lib/payments.ts`).

## Setup & Local Development

1. Copy `.env.example` to `.env.local` and configure:
   - `AUTH_SECRET` (random 32+ character string)
   - `ADMIN_EMAIL` & `ADMIN_PASSWORD` (for seeding your administrator account)
   - `PAYMENT_GATEWAY_PROVIDER`, `PAYMENT_KEY_ID`, `PAYMENT_KEY_SECRET`, `PAYMENT_WEBHOOK_SECRET` (when connecting a live/sandbox gateway)
2. Install dependencies and seed the admin account:
   ```bash
   npm install
   npm run seed
   npm run dev
   ```
3. Build for production:
   ```bash
   npm run build
   npm start
   ```
