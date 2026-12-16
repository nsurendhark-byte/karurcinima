import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getPaymentGatewayStatus } from "@/lib/payments";
import { releaseExpiredHolds } from "@/lib/queries";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Admin authorization required." }, { status: 403 });
  }

  releaseExpiredHolds();
  const db = getDb();

  const metrics = db
    .prepare(
      `SELECT
        (SELECT COUNT(*) FROM bookings) AS totalBookings,
        (SELECT COUNT(*) FROM bookings WHERE date(created_at) = date('now')) AS todayBookings,
        (SELECT COALESCE(SUM(total_amount), 0) FROM bookings WHERE status = 'CONFIRMED') AS confirmedRevenue,
        (SELECT COUNT(*) FROM movies WHERE status != 'ARCHIVED') AS totalMovies,
        (SELECT COUNT(*) FROM screens WHERE active = 1) AS totalScreens,
        (SELECT COUNT(*) FROM showtimes WHERE status = 'SCHEDULED') AS upcomingShows,
        (SELECT COUNT(*) FROM support_tickets WHERE status != 'RESOLVED') AS openTickets`
    )
    .get();

  return NextResponse.json({
    metrics,
    paymentGateway: getPaymentGatewayStatus(),
  });
}
