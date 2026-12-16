import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getPaymentGatewayStatus } from "@/lib/payments";
import { releaseExpiredHolds } from "@/lib/queries";

export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  releaseExpiredHolds();
  const { id } = await context.params;
  const gateway = getPaymentGatewayStatus();

  const db = getDb();
  const booking = db.prepare("SELECT * FROM bookings WHERE id = ?").get(id) as
    | {
        id: string;
        booking_code: string;
        total_amount: number;
        status: string;
        hold_expires_at: string;
      }
    | undefined;

  if (!booking) {
    return NextResponse.json({ error: "Booking hold not found." }, { status: 404 });
  }
  if (booking.status !== "PENDING_PAYMENT") {
    return NextResponse.json({ error: `Booking is already in state ${booking.status}.` }, { status: 400 });
  }

  if (!gateway.configured) {
    return NextResponse.json(
      {
        error: gateway.message,
        gatewayConfigured: false,
        bookingCode: booking.booking_code,
        officialUrl: "https://www.karurcinemas.com/",
      },
      { status: 503 }
    );
  }

  if (gateway.provider === "razorpay") {
    const auth = Buffer.from(`${process.env.PAYMENT_KEY_ID}:${process.env.PAYMENT_KEY_SECRET}`).toString("base64");
    const resp = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: booking.total_amount * 100,
        currency: "INR",
        receipt: booking.booking_code,
      }),
    });

    if (!resp.ok) {
      return NextResponse.json({ error: "Payment gateway rejected order creation." }, { status: 502 });
    }
    const order = (await resp.json()) as { id: string; amount: number; currency: string };
    db.prepare("UPDATE bookings SET payment_order_id = ?, payment_status = 'ORDER_CREATED' WHERE id = ?").run(
      order.id,
      booking.id
    );
    return NextResponse.json({
      gatewayConfigured: true,
      provider: "razorpay",
      keyId: gateway.keyId,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
    });
  }

  return NextResponse.json(
    {
      error: `Payment adapter for provider '${gateway.provider}' requires gateway-specific credentials and callback endpoints.`,
      gatewayConfigured: false,
    },
    { status: 501 }
  );
}
