import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getPaymentGatewayStatus } from "@/lib/payments";

export async function GET() {
  try {
    const db = await getDb();
    const counts = await db.queryOne<{ movies: number; screens: number; showtimes: number }>(
      `SELECT
        (SELECT COUNT(*) FROM movies WHERE status != 'ARCHIVED') AS movies,
        (SELECT COUNT(*) FROM screens WHERE active = 1) AS screens,
        (SELECT COUNT(*) FROM showtimes WHERE status = 'SCHEDULED') AS showtimes`
    );

    return NextResponse.json({
      ok: true,
      databaseDriver: db.driver,
      counts: {
        movies: Number(counts?.movies || 0),
        screens: Number(counts?.screens || 0),
        showtimes: Number(counts?.showtimes || 0),
      },
      paymentGateway: getPaymentGatewayStatus(),
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Database unavailable" },
      { status: 500 }
    );
  }
}
