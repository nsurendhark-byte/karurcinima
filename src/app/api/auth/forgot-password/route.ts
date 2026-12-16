import crypto from "node:crypto";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { getDb } from "@/lib/db";

const requestResetSchema = z.object({
  email: z.string().trim().email(),
});

const confirmResetSchema = z.object({
  token: z.string().min(10),
  newPassword: z.string().min(6),
});

export async function POST(req: Request) {
  const body = await req.json();
  const parsed = requestResetSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }

  const db = getDb();
  const user = db.prepare("SELECT id FROM users WHERE email = ?").get(parsed.data.email.toLowerCase()) as
    | { id: string }
    | undefined;

  if (user) {
    const rawToken = crypto.randomBytes(24).toString("hex");
    const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString();
    db.prepare(
      "INSERT INTO password_resets (id, user_id, token_hash, expires_at) VALUES (?, ?, ?, ?)"
    ).run(`rst-${crypto.randomUUID()}`, user.id, tokenHash, expiresAt);
    // In production, deliver rawToken via configured SMTP/SMS provider rather than returning it.
  }

  return NextResponse.json({
    ok: true,
    message:
      "If an account exists for that email, a reset request has been logged. Delivery requires configuring an email/SMS provider on the server.",
  });
}

export async function PUT(req: Request) {
  const body = await req.json();
  const parsed = confirmResetSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid reset token or password." }, { status: 400 });
  }

  const db = getDb();
  const tokenHash = crypto.createHash("sha256").update(parsed.data.token).digest("hex");
  const reset = db
    .prepare("SELECT id, user_id, expires_at, used_at FROM password_resets WHERE token_hash = ?")
    .get(tokenHash) as { id: string; user_id: string; expires_at: string; used_at: string | null } | undefined;

  if (!reset || reset.used_at || new Date(reset.expires_at).getTime() < Date.now()) {
    return NextResponse.json({ error: "Reset token is invalid or expired." }, { status: 400 });
  }

  const hash = await bcrypt.hash(parsed.data.newPassword, 10);
  db.exec("BEGIN IMMEDIATE");
  try {
    db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(hash, reset.user_id);
    db.prepare("UPDATE password_resets SET used_at = datetime('now') WHERE id = ?").run(reset.id);
    db.exec("COMMIT");
  } catch {
    db.exec("ROLLBACK");
    return NextResponse.json({ error: "Unable to reset password." }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
