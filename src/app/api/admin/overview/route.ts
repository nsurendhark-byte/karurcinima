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

  await releaseExpiredHolds();
  const db = await getDb();
  const todayPrefix = `${new Date().toISOString().slice(0, 10)}%`;

  const row = await db.queryOne<Record<string, unknown>>(
    `SELECT
      (SELECT COUNT(*) FROM bookings) AS totalBookings,
      (SELECT COUNT(*) FROM bookings WHERE created_at LIKE ?) AS todayBookings,
      (SELECT COALESCE(SUM(total_amount), 0) FROM bookings WHERE status = 'CONFIRMED') AS confirmedRevenue,
      (SELECT COUNT(*) FROM movies WHERE status != 'ARCHIVED') AS totalMovies,
      (SELECT COUNT(*) FROM screens WHERE active = 1) AS totalScreens,
      (SELECT COUNT(*) FROM showtimes WHERE status = 'SCHEDULED') AS upcomingShows,
      (SELECT COUNT(*) FROM support_tickets WHERE status != 'RESOLVED') AS openTickets`,
    [todayPrefix]
  );

  // Postgres lowercases unquoted column aliases (`totalbookings`), so normalize defensively.
  const metrics = {
    totalBookings: Number(row?.totalBookings ?? row?.totalbookings ?? 0),
    todayBookings: Number(row?.todayBookings ?? row?.todaybookings ?? 0),
    confirmedRevenue: Number(row?.confirmedRevenue ?? row?.confirmedrevenue ?? 0),
    totalMovies: Number(row?.totalMovies ?? row?.totalmovies ?? 0),
    totalScreens: Number(row?.totalScreens ?? row?.totalscreens ?? 0),
    upcomingShows: Number(row?.upcomingShows ?? row?.upcomingshows ?? 0),
    openTickets: Number(row?.openTickets ?? row?.opentickets ?? 0),
  };

  return NextResponse.json({
    metrics,
    paymentGateway: getPaymentGatewayStatus(),
  });
}
