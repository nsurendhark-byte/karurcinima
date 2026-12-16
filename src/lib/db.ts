import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "karur-cinemas.db");

declare global {
  // eslint-disable-next-line no-var
  var __karurDb: DatabaseSync | undefined;
  // eslint-disable-next-line no-var
  var __karurDbInit: boolean | undefined;
}

export function getDb(): DatabaseSync {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!global.__karurDb) {
    global.__karurDb = new DatabaseSync(DB_PATH);
    global.__karurDb.exec("PRAGMA journal_mode = WAL;");
    global.__karurDb.exec("PRAGMA foreign_keys = ON;");
  }
  if (!global.__karurDbInit) {
    initSchema(global.__karurDb);
    seedDatabase(global.__karurDb);
    global.__karurDbInit = true;
  }
  return global.__karurDb;
}

function initSchema(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      mobile TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
      mobile_verified INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS password_resets (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      token_hash TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      used_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS theatre_groups (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      address TEXT NOT NULL,
      landmark TEXT NOT NULL,
      city TEXT NOT NULL DEFAULT 'Karur',
      pincode TEXT NOT NULL,
      phone TEXT NOT NULL,
      maps_url TEXT NOT NULL,
      description TEXT NOT NULL,
      photo_url TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS screens (
      id TEXT PRIMARY KEY,
      group_id TEXT NOT NULL REFERENCES theatre_groups(id) ON DELETE CASCADE,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      projection TEXT NOT NULL,
      sound TEXT NOT NULL,
      screen_type TEXT NOT NULL,
      facilities_json TEXT NOT NULL,
      total_rows INTEGER NOT NULL DEFAULT 10,
      seats_per_row INTEGER NOT NULL DEFAULT 16,
      supports_couple_seats INTEGER NOT NULL DEFAULT 0,
      active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS movies (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      language TEXT NOT NULL,
      genre TEXT NOT NULL,
      certification TEXT NOT NULL,
      runtime_minutes INTEGER NOT NULL,
      release_date TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'NOW_SHOWING' CHECK (status IN ('NOW_SHOWING', 'COMING_SOON', 'ARCHIVED')),
      synopsis TEXT NOT NULL,
      director TEXT NOT NULL,
      cast_json TEXT NOT NULL,
      trailer_url TEXT,
      poster_url TEXT,
      backdrop_url TEXT,
      is_featured INTEGER NOT NULL DEFAULT 0,
      is_trending INTEGER NOT NULL DEFAULT 0,
      is_recommended INTEGER NOT NULL DEFAULT 0,
      accent_color TEXT NOT NULL DEFAULT '#F5B82E',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS showtimes (
      id TEXT PRIMARY KEY,
      movie_id TEXT NOT NULL REFERENCES movies(id) ON DELETE CASCADE,
      screen_id TEXT NOT NULL REFERENCES screens(id) ON DELETE CASCADE,
      show_date TEXT NOT NULL,
      show_time TEXT NOT NULL,
      format TEXT NOT NULL DEFAULT '2D',
      base_price INTEGER NOT NULL,
      gold_price INTEGER NOT NULL,
      recliner_price INTEGER NOT NULL,
      couple_price INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'SCHEDULED' CHECK (status IN ('SCHEDULED', 'CANCELLED')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS offers (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      discount_type TEXT NOT NULL CHECK (discount_type IN ('FLAT', 'PERCENT')),
      discount_value INTEGER NOT NULL,
      min_amount INTEGER NOT NULL DEFAULT 0,
      max_discount INTEGER NOT NULL DEFAULT 0,
      valid_from TEXT NOT NULL,
      valid_until TEXT NOT NULL,
      eligibility TEXT NOT NULL,
      active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id TEXT PRIMARY KEY,
      booking_code TEXT NOT NULL UNIQUE,
      user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
      showtime_id TEXT NOT NULL REFERENCES showtimes(id) ON DELETE CASCADE,
      customer_name TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      customer_mobile TEXT NOT NULL,
      seats_json TEXT NOT NULL,
      subtotal INTEGER NOT NULL,
      convenience_fee INTEGER NOT NULL,
      tax_amount INTEGER NOT NULL,
      discount_amount INTEGER NOT NULL DEFAULT 0,
      coupon_code TEXT,
      total_amount INTEGER NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('PENDING_PAYMENT', 'CONFIRMED', 'FAILED', 'CANCELLED_BY_MGMT', 'EXPIRED')),
      payment_provider TEXT,
      payment_order_id TEXT,
      payment_id TEXT,
      payment_status TEXT NOT NULL DEFAULT 'AWAITING_GATEWAY',
      qr_payload TEXT,
      hold_expires_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      confirmed_at TEXT
    );

    CREATE TABLE IF NOT EXISTS booked_seats (
      showtime_id TEXT NOT NULL REFERENCES showtimes(id) ON DELETE CASCADE,
      seat_label TEXT NOT NULL,
      booking_id TEXT NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
      status TEXT NOT NULL CHECK (status IN ('HELD', 'CONFIRMED')),
      expires_at TEXT,
      PRIMARY KEY (showtime_id, seat_label)
    );

    CREATE TABLE IF NOT EXISTS user_favorites (
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      movie_id TEXT NOT NULL REFERENCES movies(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (user_id, movie_id)
    );

    CREATE TABLE IF NOT EXISTS support_tickets (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      mobile TEXT NOT NULL,
      transaction_id TEXT,
      category TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'IN_REVIEW', 'RESOLVED')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}

function formatLocalDate(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function seedDatabase(db: DatabaseSync) {
  const groupCount = db.prepare("SELECT COUNT(*) as c FROM theatre_groups").get() as { c: number };
  if (groupCount.c === 0) {
    const insertGroup = db.prepare(`
      INSERT INTO theatre_groups (id, slug, name, address, landmark, city, pincode, phone, maps_url, description, photo_url)
      VALUES (?, ?, ?, ?, ?, 'Karur', ?, ?, ?, ?, NULL)
    `);
    const insertScreen = db.prepare(`
      INSERT INTO screens (id, group_id, slug, name, projection, sound, screen_type, facilities_json, total_rows, seats_per_row, supports_couple_seats, active)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    `);

    const groups = [
      {
        id: "grp-ajantha-ellora",
        slug: "ajantha-ellora",
        name: "Ajantha Ellora",
        address: "19/A, Coimbatore Road, Sengunthapuram",
        landmark: "Near Sengunthapuram Signal",
        pincode: "639001",
        phone: "04324-232408",
        mapsUrl: "https://www.google.com/maps/search/?api=1&query=Ajantha+Ellora+Theatres+Coimbatore+Road+Karur+639001",
        description: "Twin-screen multiplex on Coimbatore Road equipped with 4K digital projection, Dolby Atmos surround sound, Harkness screens, and full air-conditioning.",
        screens: [
          {
            id: "scr-ajantha",
            slug: "ajantha-4k-dolby-atmos",
            name: "Ajantha 4K Dolby Atmos",
            projection: "4K Digital Projection",
            sound: "Dolby Atmos",
            screenType: "Harkness Screen",
            facilities: ["4K Projection", "Dolby Atmos", "Harkness Screen", "Full AC", "Luxury Seating", "Self-Service Kiosk"],
            rows: 10,
            cols: 16,
            couple: 1,
          },
          {
            id: "scr-ellora",
            slug: "ellora-4k-dolby-atmos",
            name: "Ellora 4K Dolby Atmos",
            projection: "4K Digital Projection",
            sound: "Dolby Atmos",
            screenType: "Harkness Screen",
            facilities: ["4K Projection", "Dolby Atmos", "Harkness Screen", "Full AC", "Luxury Seating", "Self-Service Kiosk"],
            rows: 10,
            cols: 14,
            couple: 0,
          },
        ],
      },
      {
        id: "grp-thinnappa",
        slug: "thinnappa-theatres",
        name: "Thinnappa Theatres",
        address: "37, Aarthi Complex, West Pradhakshanam Road",
        landmark: "Walkable distance from Karur Bus Stand",
        pincode: "639001",
        phone: "04324-232747",
        mapsUrl: "https://www.google.com/maps/search/?api=1&query=Thinnappa+Theatres+Aarthi+Complex+Karur+639001",
        description: "Flagship twin-screen destination in Aarthi Complex featuring Karur's RGB Laser Atmos presentation alongside 4K Dolby Atmos.",
        screens: [
          {
            id: "scr-thinnappa-1",
            slug: "thinnappa-screen-1-4k-dolby-atmos",
            name: "Thinnappa Screen 1 4K Dolby Atmos",
            projection: "4K Digital Projection",
            sound: "Dolby Atmos",
            screenType: "Harkness Screen",
            facilities: ["4K Projection", "Dolby Atmos", "Harkness Screen", "Full AC", "Luxury Seating", "Self-Service Kiosk"],
            rows: 10,
            cols: 16,
            couple: 1,
          },
          {
            id: "scr-thinnappa-2",
            slug: "thinnappa-screen-2-rgb-laser-atmos",
            name: "Thinnappa Screen 2 RGB Laser Atmos",
            projection: "RGB Laser Projection",
            sound: "Dolby Atmos",
            screenType: "Harkness High-Gain Screen",
            facilities: ["RGB Laser", "Dolby Atmos", "Harkness Screen", "Full AC", "Luxury Seating", "Self-Service Kiosk"],
            rows: 10,
            cols: 16,
            couple: 1,
          },
        ],
      },
      {
        id: "grp-kalaiarangam-kavithalaya",
        slug: "kalaiarangam-kavithalaya",
        name: "Kalaiarangam Kavithalaya",
        address: "75, Rathinam Salai",
        landmark: "Near Karur Railway Station",
        pincode: "639001",
        phone: "04324-232598",
        mapsUrl: "https://www.google.com/maps/search/?api=1&query=Kalaiarangam+Kavithalaya+75+Rathinam+Salai+Karur+639001",
        description: "Centrally located cinema complex near Karur Railway Station combining 4K Dolby Atmos auditorium Kalaiarangam and Kavithalaya screen.",
        screens: [
          {
            id: "scr-kalaiarangam",
            slug: "kalaiarangam-4k-dolby-atmos",
            name: "Kalaiarangam 4K Dolby Atmos",
            projection: "4K Digital Projection",
            sound: "Dolby Atmos",
            screenType: "Harkness Screen",
            facilities: ["4K Projection", "Dolby Atmos", "Harkness Screen", "Full AC", "Luxury Seating"],
            rows: 10,
            cols: 16,
            couple: 0,
          },
          {
            id: "scr-kavithalaya",
            slug: "kavithalaya",
            name: "Kavithalaya",
            projection: "Digital Cinema Projection",
            sound: "Digital Surround",
            screenType: "Cinema Screen",
            facilities: ["Full AC", "Luxury Seating", "Self-Service Kiosk"],
            rows: 9,
            cols: 14,
            couple: 0,
          },
        ],
      },
      {
        id: "grp-amutha-ponamutha",
        slug: "amutha-ponamutha",
        name: "Amutha Ponamutha",
        address: "16, Rathinam Salai, Neelimedu",
        landmark: "Rathinam Salai, Neelimedu",
        pincode: "639001",
        phone: "KarurCinemas@gmail.com",
        mapsUrl: "https://www.google.com/maps/search/?api=1&query=Amutha+Ponamutha+Theatres+16+Rathinam+Salai+Karur+639001",
        description: "Popular Neelimedu cinema complex offering 4K Dolby Atmos and Dolby Atmos auditoriums with plush seating and fast kiosk ticketing.",
        screens: [
          {
            id: "scr-amutha",
            slug: "amutha-4k-dolby-atmos",
            name: "Amutha 4K Dolby Atmos",
            projection: "4K Digital Projection",
            sound: "Dolby Atmos",
            screenType: "Harkness Screen",
            facilities: ["4K Projection", "Dolby Atmos", "Harkness Screen", "Full AC", "Luxury Seating", "Self-Service Kiosk"],
            rows: 10,
            cols: 16,
            couple: 0,
          },
          {
            id: "scr-ponamutha",
            slug: "ponamutha-dolby-atmos",
            name: "Ponamutha Dolby Atmos",
            projection: "Digital 4K/2K Projection",
            sound: "Dolby Atmos",
            screenType: "Harkness Screen",
            facilities: ["Dolby Atmos", "Harkness Screen", "Full AC", "Luxury Seating"],
            rows: 9,
            cols: 14,
            couple: 0,
          },
        ],
      },
    ];

    for (const g of groups) {
      insertGroup.run(g.id, g.slug, g.name, g.address, g.landmark, g.pincode, g.phone, g.mapsUrl, g.description);
      for (const s of g.screens) {
        insertScreen.run(
          s.id,
          g.id,
          s.slug,
          s.name,
          s.projection,
          s.sound,
          s.screenType,
          JSON.stringify(s.facilities),
          s.rows,
          s.cols,
          s.couple
        );
      }
    }
  }

  const movieCount = db.prepare("SELECT COUNT(*) as c FROM movies").get() as { c: number };
  if (movieCount.c === 0) {
    const insertMovie = db.prepare(`
      INSERT INTO movies (
        id, slug, title, language, genre, certification, runtime_minutes, release_date,
        status, synopsis, director, cast_json, trailer_url, poster_url, backdrop_url,
        is_featured, is_trending, is_recommended, accent_color
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, NULL, NULL, ?, ?, ?, ?)
    `);

    const movies = [
      {
        id: "mov-love-bite",
        slug: "love-bite",
        title: "Love Bite",
        language: "Tamil",
        genre: "Romantic Drama",
        certification: "UA",
        runtime: 138,
        releaseDate: formatLocalDate(-7),
        status: "NOW_SHOWING",
        synopsis: "Listed on Karur Cinemas for Ellora 4K Dolby Atmos. Official cast, synopsis, and trailer links can be updated directly from the Karur Cinemas Admin CMS.",
        director: "Update via Admin CMS",
        cast: ["Cast details configurable in Admin CMS"],
        featured: 1,
        trending: 1,
        recommended: 1,
        accent: "#E5243B",
        screenIds: ["scr-ellora"],
        formats: ["2D · 4K Atmos"],
      },
      {
        id: "mov-arivu",
        slug: "arivu",
        title: "Arivu",
        language: "Tamil",
        genre: "Drama / Thriller",
        certification: "UA",
        runtime: 142,
        releaseDate: formatLocalDate(-5),
        status: "NOW_SHOWING",
        synopsis: "Listed on Karur Cinemas for Ajantha 4K Dolby Atmos. Official metadata and trailer links are managed via the Karur Cinemas Admin CMS.",
        director: "Update via Admin CMS",
        cast: ["Cast details configurable in Admin CMS"],
        featured: 1,
        trending: 1,
        recommended: 1,
        accent: "#F5B82E",
        screenIds: ["scr-ajantha"],
        formats: ["2D · 4K Atmos"],
      },
      {
        id: "mov-arikomban",
        slug: "arikomban",
        title: "Arikomban",
        language: "Tamil",
        genre: "Action / Adventure",
        certification: "UA",
        runtime: 146,
        releaseDate: formatLocalDate(-10),
        status: "NOW_SHOWING",
        synopsis: "Listed on Karur Cinemas for Ellora 4K Dolby Atmos. Official synopsis, cast, and trailer URL can be updated in the Admin CMS.",
        director: "Update via Admin CMS",
        cast: ["Cast details configurable in Admin CMS"],
        featured: 1,
        trending: 1,
        recommended: 0,
        accent: "#3B82F6",
        screenIds: ["scr-ellora"],
        formats: ["2D · 4K Atmos"],
      },
      {
        id: "mov-mr-bhaarath",
        slug: "mr-bhaarath",
        title: "Mr Bhaarath",
        language: "Tamil",
        genre: "Family / Drama",
        certification: "U",
        runtime: 134,
        releaseDate: formatLocalDate(-12),
        status: "NOW_SHOWING",
        synopsis: "Listed on Karur Cinemas for Kalaiarangam 4K Dolby Atmos. Update full synopsis, cast, and trailer via Admin CMS.",
        director: "Update via Admin CMS",
        cast: ["Cast details configurable in Admin CMS"],
        featured: 0,
        trending: 1,
        recommended: 1,
        accent: "#10B981",
        screenIds: ["scr-kalaiarangam"],
        formats: ["2D · 4K Atmos"],
      },
      {
        id: "mov-nova",
        slug: "nova",
        title: "Nova",
        language: "Tamil",
        genre: "Sci-Fi / Thriller",
        certification: "UA",
        runtime: 130,
        releaseDate: formatLocalDate(-4),
        status: "NOW_SHOWING",
        synopsis: "Listed on Karur Cinemas for Amutha 4K Dolby Atmos. Full cast, crew, and trailer configuration available in Admin CMS.",
        director: "Update via Admin CMS",
        cast: ["Cast details configurable in Admin CMS"],
        featured: 1,
        trending: 1,
        recommended: 1,
        accent: "#8B5CF6",
        screenIds: ["scr-amutha"],
        formats: ["2D · 4K Atmos"],
      },
      {
        id: "mov-family-boy",
        slug: "family-boy",
        title: "Family Boy",
        language: "Tamil",
        genre: "Comedy / Family",
        certification: "UA",
        runtime: 128,
        releaseDate: formatLocalDate(-6),
        status: "NOW_SHOWING",
        synopsis: "Listed on Karur Cinemas for Ponamutha Dolby Atmos. Update cast and official trailer details in Admin CMS.",
        director: "Update via Admin CMS",
        cast: ["Cast details configurable in Admin CMS"],
        featured: 0,
        trending: 0,
        recommended: 1,
        accent: "#F59E0B",
        screenIds: ["scr-ponamutha"],
        formats: ["2D · Atmos"],
      },
      {
        id: "mov-america-aavi",
        slug: "america-aavi",
        title: "America Aavi",
        language: "Tamil",
        genre: "Horror Comedy",
        certification: "UA",
        runtime: 126,
        releaseDate: formatLocalDate(-9),
        status: "NOW_SHOWING",
        synopsis: "Listed on Karur Cinemas for Ponamutha Dolby Atmos. Update synopsis and trailer metadata in Admin CMS.",
        director: "Update via Admin CMS",
        cast: ["Cast details configurable in Admin CMS"],
        featured: 0,
        trending: 0,
        recommended: 0,
        accent: "#EC4899",
        screenIds: ["scr-ponamutha"],
        formats: ["2D · Atmos"],
      },
      {
        id: "mov-sai-padananda",
        slug: "sai-padananda",
        title: "Sai Padananda",
        language: "Tamil",
        genre: "Devotional / Drama",
        certification: "UA",
        runtime: 132,
        releaseDate: formatLocalDate(-14),
        status: "NOW_SHOWING",
        synopsis: "Listed on Karur Cinemas for Kavithalaya screen. Update metadata and show schedules in Admin CMS.",
        director: "Update via Admin CMS",
        cast: ["Cast details configurable in Admin CMS"],
        featured: 0,
        trending: 0,
        recommended: 0,
        accent: "#D97706",
        screenIds: ["scr-kavithalaya"],
        formats: ["2D"],
      },
      {
        id: "mov-happy-returns",
        slug: "happy-returns",
        title: "Happy Returns",
        language: "Tamil",
        genre: "Drama",
        certification: "UA",
        runtime: 124,
        releaseDate: formatLocalDate(-8),
        status: "NOW_SHOWING",
        synopsis: "Listed on Karur Cinemas for Kavithalaya screen. Update full credits and trailer via Admin CMS.",
        director: "Update via Admin CMS",
        cast: ["Cast details configurable in Admin CMS"],
        featured: 0,
        trending: 0,
        recommended: 1,
        accent: "#06B6D4",
        screenIds: ["scr-kavithalaya"],
        formats: ["2D"],
      },
      {
        id: "mov-makkal-kavalan",
        slug: "makkal-kavalan",
        title: "Makkal Kavalan",
        language: "Tamil",
        genre: "Action / Drama",
        certification: "UA",
        runtime: 148,
        releaseDate: formatLocalDate(-3),
        status: "NOW_SHOWING",
        synopsis: "Listed on Karur Cinemas for Thinnappa Screen 1 4K Dolby Atmos. Update cast, synopsis, and trailer URL in Admin CMS.",
        director: "Update via Admin CMS",
        cast: ["Cast details configurable in Admin CMS"],
        featured: 1,
        trending: 1,
        recommended: 1,
        accent: "#EF4444",
        screenIds: ["scr-thinnappa-1"],
        formats: ["2D · 4K Atmos"],
      },
      {
        id: "mov-train",
        slug: "train",
        title: "Train",
        language: "Tamil",
        genre: "Mystery / Thriller",
        certification: "UA",
        runtime: 140,
        releaseDate: formatLocalDate(-2),
        status: "NOW_SHOWING",
        synopsis: "Listed on Karur Cinemas for Thinnappa Screen 2 RGB Laser Atmos. Update full movie metadata via Admin CMS.",
        director: "Update via Admin CMS",
        cast: ["Cast details configurable in Admin CMS"],
        featured: 1,
        trending: 1,
        recommended: 1,
        accent: "#F5B82E",
        screenIds: ["scr-thinnappa-2"],
        formats: ["2D · RGB Laser Atmos"],
      },
      {
        id: "mov-ramayana-3d",
        slug: "ramayana-3d",
        title: "Ramayana 3D",
        language: "Tamil",
        genre: "Epic / Animation 3D",
        certification: "U",
        runtime: 150,
        releaseDate: formatLocalDate(-1),
        status: "NOW_SHOWING",
        synopsis: "Listed on Karur Cinemas for Amutha 4K Dolby Atmos. Experience 3D presentation on Harkness screen with Dolby Atmos.",
        director: "Update via Admin CMS",
        cast: ["Cast details configurable in Admin CMS"],
        featured: 1,
        trending: 1,
        recommended: 1,
        accent: "#F97316",
        screenIds: ["scr-amutha"],
        formats: ["3D · 4K Atmos"],
      },
      {
        id: "mov-avengers-doomsday",
        slug: "avengers-doomsday",
        title: "Avengers: Doomsday",
        language: "English / Tamil",
        genre: "Action / Sci-Fi",
        certification: "TBA",
        runtime: 165,
        releaseDate: formatLocalDate(30),
        status: "COMING_SOON",
        synopsis: "Listed in Karur Cinemas Coming Soon lineup. Release date, certifications, and advance bookings will open once announced by theatre management.",
        director: "Announced Release",
        cast: ["Upcoming release metadata via Admin CMS"],
        featured: 1,
        trending: 1,
        recommended: 1,
        accent: "#22C55E",
        screenIds: [],
        formats: ["RGB Laser Atmos", "4K Dolby Atmos"],
      },
    ];

    const insertShow = db.prepare(`
      INSERT INTO showtimes (id, movie_id, screen_id, show_date, show_time, format, base_price, gold_price, recliner_price, couple_price, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'SCHEDULED')
    `);

    const slotTemplates = ["10:30 AM", "02:15 PM", "06:30 PM", "09:45 PM"];

    for (const m of movies) {
      insertMovie.run(
        m.id,
        m.slug,
        m.title,
        m.language,
        m.genre,
        m.certification,
        m.runtime,
        m.releaseDate,
        m.status,
        m.synopsis,
        m.director,
        JSON.stringify(m.cast),
        m.featured,
        m.trending,
        m.recommended,
        m.accent
      );

      if (m.status === "NOW_SHOWING") {
        for (let dayOffset = 0; dayOffset < 4; dayOffset++) {
          const showDate = formatLocalDate(dayOffset);
          for (const screenId of m.screenIds) {
            const isLaser = screenId === "scr-thinnappa-2";
            const isKavithalaya = screenId === "scr-kavithalaya";
            const basePrice = isKavithalaya ? 110 : isLaser ? 160 : 140;
            const goldPrice = isKavithalaya ? 140 : isLaser ? 200 : 180;
            const reclinerPrice = isKavithalaya ? 180 : isLaser ? 260 : 230;
            const couplePrice = screenId === "scr-ajantha" || screenId === "scr-thinnappa-1" || screenId === "scr-thinnappa-2" ? reclinerPrice * 2 : 0;

            slotTemplates.forEach((time, idx) => {
              const showId = `sh-${m.slug}-${screenId}-${dayOffset}-${idx}`;
              insertShow.run(
                showId,
                m.id,
                screenId,
                showDate,
                time,
                m.formats[0],
                basePrice,
                goldPrice,
                reclinerPrice,
                couplePrice
              );
            });
          }
        }
      }
    }
  }

  const offerCount = db.prepare("SELECT COUNT(*) as c FROM offers").get() as { c: number };
  if (offerCount.c === 0) {
    const insertOffer = db.prepare(`
      INSERT INTO offers (id, code, title, description, discount_type, discount_value, min_amount, max_discount, valid_from, valid_until, eligibility, active)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    `);
    insertOffer.run(
      "off-karur-first",
      "KARUR50",
      "Flat ₹50 Off First Online Booking",
      "Applicable on minimum ticket subtotal of ₹300 across Ajantha Ellora, Thinnappa, Kalaiarangam Kavithalaya, and Amutha Ponamutha.",
      "FLAT",
      50,
      300,
      50,
      formatLocalDate(-5),
      formatLocalDate(90),
      "Valid once per registered mobile/email on online bookings."
    );
    insertOffer.run(
      "off-laser-atmos",
      "LASER15",
      "15% Off RGB Laser Atmos Shows",
      "Save 15% (up to ₹90) on Thinnappa Screen 2 RGB Laser Atmos showtimes.",
      "PERCENT",
      15,
      250,
      90,
      formatLocalDate(-5),
      formatLocalDate(60),
      "Valid on weekday Morning and Afternoon shows."
    );
    insertOffer.run(
      "off-family-combo",
      "FAMILY100",
      "₹100 Off 4+ Tickets",
      "Ideal for family outings across all Karur Cinemas screens when booking ₹600 or more.",
      "FLAT",
      100,
      600,
      100,
      formatLocalDate(-5),
      formatLocalDate(60),
      "Minimum booking subtotal ₹600."
    );
  }

  // Seed admin only if explicitly provided via environment variables (never hardcoded!)
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;
  const adminName = process.env.ADMIN_NAME?.trim() || "Karur Cinemas Admin";
  if (adminEmail && adminPassword) {
    const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(adminEmail) as { id: string } | undefined;
    if (!existing) {
      const hash = bcrypt.hashSync(adminPassword, 10);
      db.prepare(
        "INSERT INTO users (id, name, email, mobile, password_hash, role, mobile_verified) VALUES (?, ?, ?, ?, ?, 'admin', 1)"
      ).run(`usr-${crypto.randomUUID()}`, adminName, adminEmail, "04324232408", hash);
    }
  }
}
