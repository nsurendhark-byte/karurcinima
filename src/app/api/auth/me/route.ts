import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

const profileSchema = z.object({
  name: z.string().trim().min(2).max(80),
  mobile: z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ user: null }, { status: 401 });
  }
  return NextResponse.json({ user });
}

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json();
  const parsed = profileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid profile data" }, { status: 400 });
  }
  const db = await getDb();
  await db.execute("UPDATE users SET name = ?, mobile = ? WHERE id = ?", [
    parsed.data.name,
    parsed.data.mobile,
    user.id,
  ]);
  return NextResponse.json({
    user: {
      ...user,
      name: parsed.data.name,
      mobile: parsed.data.mobile,
    },
  });
}
