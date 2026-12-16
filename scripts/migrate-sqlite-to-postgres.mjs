import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { Pool } from "pg";

const pgUrl = process.env.DATABASE_URL?.trim() || process.env.POSTGRES_URL?.trim();
if (!pgUrl) {
  console.error("Set DATABASE_URL or POSTGRES_URL before running migrate:postgres.");
  process.exit(1);
}

const sqlitePath = path.join(process.cwd(), "data", "karur-cinemas.db");
if (!fs.existsSync(sqlitePath)) {
  console.log("No local data/karur-cinemas.db found. The app will initialize and seed Postgres automatically on first request.");
  process.exit(0);
}

const sqlite = new DatabaseSync(sqlitePath);
const needsSsl = !pgUrl.includes("localhost") && !pgUrl.includes("127.0.0.1") && !pgUrl.includes("sslmode=disable");
const pool = new Pool({
  connectionString: pgUrl,
  ssl: needsSsl ? { rejectUnauthorized: false } : undefined,
});

const TABLES = [
  { name: "users", conflict: "id" },
  { name: "password_resets", conflict: "id" },
  { name: "theatre_groups", conflict: "id" },
  { name: "screens", conflict: "id" },
  { name: "movies", conflict: "id" },
  { name: "showtimes", conflict: "id" },
  { name: "offers", conflict: "id" },
  { name: "bookings", conflict: "id" },
  { name: "booked_seats", conflict: "showtime_id, seat_label" },
  { name: "user_favorites", conflict: "user_id, movie_id" },
  { name: "support_tickets", conflict: "id" },
];

try {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    for (const table of TABLES) {
      const rows = sqlite.prepare(`SELECT * FROM ${table.name}`).all();
      if (rows.length === 0) continue;
      const cols = Object.keys(rows[0]);
      const placeholders = cols.map((_, idx) => `$${idx + 1}`).join(", ");
      const sql = `INSERT INTO ${table.name} (${cols.join(", ")}) VALUES (${placeholders}) ON CONFLICT (${table.conflict}) DO NOTHING`;
      for (const row of rows) {
        await client.query(sql, cols.map((c) => row[c] ?? null));
      }
      console.log(`Migrated ${rows.length} row(s) from ${table.name}`);
    }
    await client.query("COMMIT");
    console.log("SQLite -> PostgreSQL migration completed.");
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
} finally {
  await pool.end();
}
