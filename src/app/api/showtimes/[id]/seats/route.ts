import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getShowtimeById, releaseExpiredHolds } from "@/lib/queries";
import { generateSeatLayout } from "@/lib/seats";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  await releaseExpiredHolds();

  const showtime = await getShowtimeById(id);
  if (!showtime || showtime.status !== "SCHEDULED") {
    return NextResponse.json({ error: "Showtime not found or cancelled." }, { status: 404 });
  }

  const db = await getDb();
  const occupiedRows = await db.queryAll<{ seat_label: string; status: "HELD" | "CONFIRMED" }>(
    "SELECT seat_label, status FROM booked_seats WHERE showtime_id = ?",
    [id]
  );

  const occupiedMap: Record<string, "HELD" | "CONFIRMED"> = {};
  for (const row of occupiedRows) {
    occupiedMap[row.seat_label] = row.status;
  }

  const layout = generateSeatLayout(
    showtime.total_rows,
    showtime.seats_per_row,
    Boolean(showtime.supports_couple_seats),
    {
      base_price: showtime.base_price,
      gold_price: showtime.gold_price,
      recliner_price: showtime.recliner_price,
      couple_price: showtime.couple_price,
    }
  );

  return NextResponse.json({
    showtime,
    seats: layout.map((s) => ({
      ...s,
      state: occupiedMap[s.label] || "AVAILABLE",
    })),
  });
}
