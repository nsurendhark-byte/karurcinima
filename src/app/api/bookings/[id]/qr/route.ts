import { NextResponse } from "next/server";
import QRCode from "qrcode";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getDb();
  const booking = db
    .prepare("SELECT id, user_id, booking_code, status, qr_payload FROM bookings WHERE id = ?")
    .get(id) as
    | { id: string; user_id: string | null; booking_code: string; status: string; qr_payload: string | null }
    | undefined;

  if (!booking || (booking.user_id !== user.id && user.role !== "admin")) {
    return NextResponse.json({ error: "Booking not found." }, { status: 404 });
  }
  if (booking.status !== "CONFIRMED" || !booking.qr_payload) {
    return NextResponse.json({ error: "QR ticket is only issued after verified payment confirmation." }, { status: 400 });
  }

  const qrDataUrl = await QRCode.toDataURL(booking.qr_payload, {
    width: 240,
    margin: 2,
    color: { dark: "#08090C", light: "#FFFFFF" },
  });
  return NextResponse.json({ qrDataUrl, bookingCode: booking.booking_code });
}
