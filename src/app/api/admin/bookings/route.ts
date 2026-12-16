import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { releaseExpiredHolds } from "@/lib/queries";

export async function GET(req: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  await releaseExpiredHolds();
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim().toLowerCase() || "";
  const db = await getDb();

  let bookings = await db.queryAll<Record<string, unknown>>(
    `SELECT
      b.*,
      st.show_date,
      st.show_time,
      m.title AS movie_title,
      sc.name AS screen_name,
      tg.name AS group_name
    FROM bookings b
    JOIN showtimes st ON st.id = b.showtime_id
    JOIN movies m ON m.id = st.movie_id
    JOIN screens sc ON sc.id = st.screen_id
    JOIN theatre_groups tg ON tg.id = sc.group_id
    ORDER BY b.created_at DESC`
  );

  if (q) {
    bookings = bookings.filter(
      (b) =>
        String(b.booking_code).toLowerCase().includes(q) ||
        String(b.customer_name).toLowerCase().includes(q) ||
        String(b.customer_mobile).toLowerCase().includes(q)
    );
  }

  const tickets = await db.queryAll("SELECT * FROM support_tickets ORDER BY created_at DESC");

  return NextResponse.json({ bookings, tickets });
}

export async function PATCH(req: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const body = await req.json();
  const db = await getDb();

  if (body.type === "ticket" && body.id) {
    const status = ["OPEN", "IN_REVIEW", "RESOLVED"].includes(body.status) ? body.status : "IN_REVIEW";
    await db.execute("UPDATE support_tickets SET status = ? WHERE id = ?", [status, String(body.id)]);
    return NextResponse.json({ ok: true });
  }

  if (body.type === "booking_cancel" && body.id) {
    await db.transaction(async (tx) => {
      await tx.execute("UPDATE bookings SET status = 'CANCELLED_BY_MGMT', payment_status = 'REFUND_REQUIRED' WHERE id = ?", [
        String(body.id),
      ]);
      await tx.execute("DELETE FROM booked_seats WHERE booking_id = ?", [String(body.id)]);
    });
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Invalid update request." }, { status: 400 });
}
