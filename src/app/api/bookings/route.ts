import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getPaymentGatewayStatus } from "@/lib/payments";
import { getShowtimeById, releaseExpiredHolds } from "@/lib/queries";
import { computeBookingTotals, generateSeatLayout } from "@/lib/seats";
import type { Offer } from "@/lib/types";

const createBookingSchema = z.object({
  showtimeId: z.string().min(1),
  seatLabels: z.array(z.string().min(1)).min(1).max(10),
  customerName: z.string().trim().min(2),
  customerEmail: z.string().trim().email(),
  customerMobile: z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
  couponCode: z.string().trim().optional().nullable(),
});

export async function GET() {
  await releaseExpiredHolds();
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in to view your bookings." }, { status: 401 });
  }

  const db = await getDb();
  const bookings = await db.queryAll(
    `SELECT
      b.*,
      st.show_date,
      st.show_time,
      st.format,
      m.title AS movie_title,
      m.slug AS movie_slug,
      m.language AS movie_language,
      m.certification AS movie_certification,
      sc.name AS screen_name,
      tg.name AS group_name,
      tg.address AS group_address
    FROM bookings b
    JOIN showtimes st ON st.id = b.showtime_id
    JOIN movies m ON m.id = st.movie_id
    JOIN screens sc ON sc.id = st.screen_id
    JOIN theatre_groups tg ON tg.id = sc.group_id
    WHERE b.user_id = ?
    ORDER BY b.created_at DESC`,
    [user.id]
  );

  return NextResponse.json({ bookings });
}

export async function POST(req: Request) {
  await releaseExpiredHolds();
  const user = await getCurrentUser();

  try {
    const body = await req.json();
    const parsed = createBookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid booking details." },
        { status: 400 }
      );
    }

    const { showtimeId, seatLabels, customerName, customerEmail, customerMobile, couponCode } = parsed.data;
    const uniqueSeats = [...new Set(seatLabels)];

    const showtime = await getShowtimeById(showtimeId);
    if (!showtime || showtime.status !== "SCHEDULED") {
      return NextResponse.json({ error: "Selected showtime is unavailable." }, { status: 404 });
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

    const seatMap = new Map(layout.map((s) => [s.label, s]));
    const selectedSeatDefs = uniqueSeats.map((lbl) => seatMap.get(lbl)).filter(Boolean);
    if (selectedSeatDefs.length !== uniqueSeats.length) {
      return NextResponse.json({ error: "One or more selected seats do not exist on this screen." }, { status: 400 });
    }

    const rawSubtotal = selectedSeatDefs.reduce((sum, s) => sum + (s?.price || 0), 0);
    const db = await getDb();

    let discountAmount = 0;
    let appliedCode: string | null = null;
    if (couponCode) {
      const code = couponCode.toUpperCase();
      const offer = await db.queryOne<Offer>("SELECT * FROM offers WHERE code = ? AND active = 1", [code]);
      const today = new Date().toISOString().slice(0, 10);
      if (offer && today >= offer.valid_from && today <= offer.valid_until && rawSubtotal >= offer.min_amount) {
        discountAmount =
          offer.discount_type === "FLAT"
            ? offer.discount_value
            : Math.round((rawSubtotal * offer.discount_value) / 100);
        if (offer.max_discount > 0) discountAmount = Math.min(discountAmount, offer.max_discount);
        discountAmount = Math.min(discountAmount, rawSubtotal);
        appliedCode = offer.code;
      }
    }

    const totals = computeBookingTotals(
      selectedSeatDefs.map((s) => s!.price),
      discountAmount
    );

    const bookingId = `bkg-${crypto.randomUUID()}`;
    const bookingCode = `KC-${crypto.randomBytes(3).toString("hex").toUpperCase()}-${Date.now().toString().slice(-4)}`;
    const holdExpiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();
    const createdAt = new Date().toISOString();
    const gateway = getPaymentGatewayStatus();

    const conflictSeat = await db.transaction(async (tx) => {
      for (const lbl of uniqueSeats) {
        const conflict = await tx.queryOne<{ seat_label: string }>(
          "SELECT seat_label FROM booked_seats WHERE showtime_id = ? AND seat_label = ?",
          [showtimeId, lbl]
        );
        if (conflict) {
          return lbl;
        }
      }

      await tx.execute(
        `INSERT INTO bookings (
          id, booking_code, user_id, showtime_id, customer_name, customer_email, customer_mobile,
          seats_json, subtotal, convenience_fee, tax_amount, discount_amount, coupon_code,
          total_amount, status, payment_provider, payment_status, hold_expires_at, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING_PAYMENT', ?, ?, ?, ?)`,
        [
          bookingId,
          bookingCode,
          user?.id ?? null,
          showtimeId,
          customerName,
          customerEmail.toLowerCase(),
          customerMobile,
          JSON.stringify(selectedSeatDefs.map((s) => ({ label: s!.label, category: s!.category, price: s!.price }))),
          totals.subtotal,
          totals.convenienceFee,
          totals.taxAmount,
          totals.discountAmount,
          appliedCode,
          totals.totalAmount,
          gateway.provider,
          gateway.configured ? "PENDING_GATEWAY_ORDER" : "GATEWAY_NOT_CONFIGURED",
          holdExpiresAt,
          createdAt,
        ]
      );

      for (const lbl of uniqueSeats) {
        await tx.execute(
          "INSERT INTO booked_seats (showtime_id, seat_label, booking_id, status, expires_at) VALUES (?, ?, ?, 'HELD', ?)",
          [showtimeId, lbl, bookingId, holdExpiresAt]
        );
      }

      return null;
    });

    if (conflictSeat) {
      return NextResponse.json(
        { error: `Seat ${conflictSeat} was just reserved by another guest. Please select different seats.` },
        { status: 409 }
      );
    }

    return NextResponse.json({
      booking: {
        id: bookingId,
        booking_code: bookingCode,
        status: "PENDING_PAYMENT",
        payment_status: gateway.configured ? "PENDING_GATEWAY_ORDER" : "GATEWAY_NOT_CONFIGURED",
        hold_expires_at: holdExpiresAt,
        totals,
        seats: selectedSeatDefs,
      },
      paymentGateway: gateway,
    });
  } catch {
    return NextResponse.json({ error: "Unable to create seat hold." }, { status: 500 });
  }
}
