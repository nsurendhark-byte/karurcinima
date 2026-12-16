import crypto from "node:crypto";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { setSessionCookie } from "@/lib/auth";

const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  email: z.string().trim().email("Enter a valid email address"),
  mobile: z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid input" }, { status: 400 });
    }

    const db = await getDb();
    const email = parsed.data.email.toLowerCase();
    const existing = await db.queryOne("SELECT id FROM users WHERE email = ?", [email]);
    if (existing) {
      return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
    }

    const userId = `usr-${crypto.randomUUID()}`;
    const hash = await bcrypt.hash(parsed.data.password, 10);

    await db.execute(
      "INSERT INTO users (id, name, email, mobile, password_hash, role, mobile_verified) VALUES (?, ?, ?, ?, ?, 'customer', 0)",
      [userId, parsed.data.name, email, parsed.data.mobile, hash]
    );

    await setSessionCookie(userId, "customer");
    return NextResponse.json({
      user: {
        id: userId,
        name: parsed.data.name,
        email,
        mobile: parsed.data.mobile,
        role: "customer",
        mobile_verified: 0,
      },
    });
  } catch {
    return NextResponse.json({ error: "Unable to create account." }, { status: 500 });
  }
}
