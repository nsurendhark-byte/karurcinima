import crypto from "node:crypto";
import path from "node:path";
import fs from "node:fs";
import bcrypt from "bcryptjs";
import { Pool } from "pg";

const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD;
const name = process.env.ADMIN_NAME?.trim() || "Karur Cinemas Admin";

if (!email || !password) {
  console.error("Set ADMIN_EMAIL and ADMIN_PASSWORD environment variables before running seed-admin.");
  process.exit(1);
}

const hash = bcrypt.hashSync(password, 10);
const pgUrl = process.env.DATABASE_URL?.trim() || process.env.POSTGRES_URL?.trim();

if (pgUrl) {
  const needsSsl = !pgUrl.includes("localhost") && !pgUrl.includes("127.0.0.1") && !pgUrl.includes("sslmode=disable");
  const pool = new Pool({
    connectionString: pgUrl,
    ssl: needsSsl ? { rejectUnauthorized: false } : undefined,
  });
  try {
    const existing = await pool.query("SELECT id FROM users WHERE email = $1", [email]);
    if (existing.rows.length > 0) {
      await pool.query("UPDATE users SET password_hash = $1, role = 'admin', name = $2 WHERE email = $3", [hash, name, email]);
      console.log(`Updated Postgres admin user ${email}.`);
    } else {
      await pool.query(
        "INSERT INTO users (id, name, email, mobile, password_hash, role, mobile_verified) VALUES ($1, $2, $3, $4, $5, 'admin', 1)",
        [`usr-${crypto.randomUUID()}`, name, email, "04324232408", hash]
      );
      console.log(`Created Postgres admin user ${email}.`);
    }
  } finally {
    await pool.end();
  }
} else {
  const { DatabaseSync } = await import("node:sqlite");
  const dataDir = path.join(process.cwd(), "data");
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
  const db = new DatabaseSync(path.join(dataDir, "karur-cinemas.db"));
  const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
  if (existing) {
    db.prepare("UPDATE users SET password_hash = ?, role = 'admin', name = ? WHERE email = ?").run(hash, name, email);
    console.log(`Updated SQLite admin user ${email}.`);
  } else {
    db.prepare(
      "INSERT INTO users (id, name, email, mobile, password_hash, role, mobile_verified) VALUES (?, ?, ?, ?, ?, 'admin', 1)"
    ).run(`usr-${crypto.randomUUID()}`, name, email, "04324232408", hash);
    console.log(`Created SQLite admin user ${email}.`);
  }
}
