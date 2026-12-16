import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getPaymentGatewayStatus } from "@/lib/payments";

export async function GET() {
  const db = getDb();
  const counts = db
    .prepare(
      `SELECT
        (SELECT COUNT(*) FROM movies WHERE status != 'ARCHIVED') AS movies,
        (SELECT COUNT(*) FROM screens WHERE active = 1) AS screens,
        (SELECT COUNT(*) FROM showtimes WHERE status = 'SCHEDULED') AS showtimes`
    )
    .get() as { movies: number; screens: number; showtimes: number };

  return NextResponse.json({
    ok: true,
    counts,
    paymentGateway: getPaymentGatewayStatus(),
  });
}
