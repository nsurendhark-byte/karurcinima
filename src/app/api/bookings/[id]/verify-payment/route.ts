import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { getPaymentGatewayStatus, verifyRazorpaySignature } from "@/lib/payments";
import { releaseExpiredHolds } from "@/lib/queries";

const verifySchema = z.object({
  paymentOrderId: z.string().min(1),
  paymentId: z.string().min(1),
  signature: z.string().min(1),
});

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  releaseExpiredHolds();
  const { id } = await context.params;
  const gateway = getPaymentGatewayStatus();

  if (!gateway.configured) {
    return NextResponse.json(
      { error: "Cannot verify payment: no authorized payment gateway is configured on the server." },
      { status: 503 }
    );
  }

  const body = await req.json();
  const parsed = verifySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Missing payment verification fields." }, { status: 400 });
  }

  const db = getDb();
  const booking = db.prepare("SELECT * FROM bookings WHERE id = ?").get(id) as
    | {
        id: string;
        booking_code: string;
        showtime_id: string;
        seats_json: string;
        total_amount: number;
        status: string;
        payment_order_id: string | null;
      }
    | undefined;

  if (!booking || booking.status !== "PENDING_PAYMENT") {
    return NextResponse.json({ error: "Booking is no longer eligible for payment verification." }, { status: 400 });
  }

  if (booking.payment_order_id !== parsed.data.paymentOrderId) {
    return NextResponse.json({ error: "Order ID mismatch." }, { status: 400 });
  }

  const valid =
    gateway.provider === "razorpay" &&
    verifyRazorpaySignature({
      orderId: parsed.data.paymentOrderId,
      paymentId: parsed.data.paymentId,
      signature: parsed.data.signature,
    });

  if (!valid) {
    db.prepare("UPDATE bookings SET status = 'FAILED', payment_status = 'SIGNATURE_INVALID' WHERE id = ?").run(id);
    db.prepare("DELETE FROM booked_seats WHERE booking_id = ?").run(id);
    return NextResponse.json({ error: "Payment signature verification failed." }, { status: 400 });
  }

  const qrPayload = JSON.stringify({
    code: booking.booking_code,
    showtimeId: booking.showtime_id,
    paymentId: parsed.data.paymentId,
    amount: booking.total_amount,
  });

  db.exec("BEGIN IMMEDIATE");
  try {
    db.prepare(
      `UPDATE bookings
       SET status = 'CONFIRMED', payment_id = ?, payment_status = 'PAID', qr_payload = ?, confirmed_at = datetime('now')
       WHERE id = ?`
    ).run(parsed.data.paymentId, qrPayload, id);

    db.prepare("UPDATE booked_seats SET status = 'CONFIRMED', expires_at = NULL WHERE booking_id = ?").run(id);
    db.exec("COMMIT");
  } catch {
    db.exec("ROLLBACK");
    return NextResponse.json({ error: "Failed to finalize confirmed booking." }, { status: 500 });
  }

  return NextResponse.json({
    ok: true,
    bookingCode: booking.booking_code,
    status: "CONFIRMED",
  });
}
