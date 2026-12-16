import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { setSessionCookie } from "@/lib/auth";

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Enter valid email and password." }, { status: 400 });
    }

    const db = getDb();
    const email = parsed.data.email.toLowerCase();
    const user = db
      .prepare("SELECT id, name, email, mobile, password_hash, role, mobile_verified FROM users WHERE email = ?")
      .get(email) as
      | {
          id: string;
          name: string;
          email: string;
          mobile: string;
          password_hash: string;
          role: "customer" | "admin";
          mobile_verified: number;
        }
      | undefined;

    if (!user || !(await bcrypt.compare(parsed.data.password, user.password_hash))) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    await setSessionCookie(user.id, user.role);
    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        role: user.role,
        mobile_verified: user.mobile_verified,
      },
    });
  } catch {
    return NextResponse.json({ error: "Login failed." }, { status: 500 });
  }
}
