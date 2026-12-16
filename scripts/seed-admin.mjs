import { DatabaseSync } from "node:sqlite";
import crypto from "node:crypto";
import path from "node:path";
import fs from "node:fs";
import bcrypt from "bcryptjs";

const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD;
const name = process.env.ADMIN_NAME?.trim() || "Karur Cinemas Admin";

if (!email || !password) {
  console.error("Set ADMIN_EMAIL and ADMIN_PASSWORD environment variables before running seed-admin.");
  process.exit(1);
}

const dataDir = path.join(process.cwd(), "data");
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const db = new DatabaseSync(path.join(dataDir, "karur-cinemas.db"));
const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
const hash = bcrypt.hashSync(password, 10);

if (existing) {
  db.prepare("UPDATE users SET password_hash = ?, role = 'admin', name = ? WHERE email = ?").run(hash, name, email);
  console.log(`Updated admin user ${email}.`);
} else {
  db.prepare(
    "INSERT INTO users (id, name, email, mobile, password_hash, role, mobile_verified) VALUES (?, ?, ?, ?, ?, 'admin', 1)"
  ).run(`usr-${crypto.randomUUID()}`, name, email, "04324232408", hash);
  console.log(`Created admin user ${email}.`);
}
