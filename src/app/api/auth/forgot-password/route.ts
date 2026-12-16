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

  const db = await getDb();
  const user = await db.queryOne<{ id: string }>("SELECT id FROM users WHERE email = ?", [
    parsed.data.email.toLowerCase(),
  ]);

  if (user) {
    const rawToken = crypto.randomBytes(24).toString("hex");
    const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString();
    await db.execute(
      "INSERT INTO password_resets (id, user_id, token_hash, expires_at) VALUES (?, ?, ?, ?)",
      [`rst-${crypto.randomUUID()}`, user.id, tokenHash, expiresAt]
    );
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

  const db = await getDb();
  const tokenHash = crypto.createHash("sha256").update(parsed.data.token).digest("hex");
  const reset = await db.queryOne<{
    id: string;
    user_id: string;
    expires_at: string;
    used_at: string | null;
  }>("SELECT id, user_id, expires_at, used_at FROM password_resets WHERE token_hash = ?", [tokenHash]);

  if (!reset || reset.used_at || new Date(reset.expires_at).getTime() < Date.now()) {
    return NextResponse.json({ error: "Reset token is invalid or expired." }, { status: 400 });
  }

  const hash = await bcrypt.hash(parsed.data.newPassword, 10);
  const usedAt = new Date().toISOString();
  await db.transaction(async (tx) => {
    await tx.execute("UPDATE users SET password_hash = ? WHERE id = ?", [hash, reset.user_id]);
    await tx.execute("UPDATE password_resets SET used_at = ? WHERE id = ?", [usedAt, reset.id]);
  });

  return NextResponse.json({ ok: true });
}
