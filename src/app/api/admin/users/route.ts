import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET() {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const db = await getDb();
  const users = await db.queryAll(
    `SELECT
      u.id, u.name, u.email, u.mobile, u.role, u.mobile_verified, u.created_at,
      (SELECT COUNT(*) FROM bookings b WHERE b.user_id = u.id) AS booking_count
    FROM users u
    ORDER BY u.created_at DESC`
  );

  return NextResponse.json({ users });
}
