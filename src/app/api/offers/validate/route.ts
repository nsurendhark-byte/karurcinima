import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import type { Offer } from "@/lib/types";

const validateSchema = z.object({
  code: z.string().trim().min(2),
  subtotal: z.number().nonnegative(),
});

export async function POST(req: Request) {
  const body = await req.json();
  const parsed = validateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid coupon request." }, { status: 400 });
  }

  const db = getDb();
  const code = parsed.data.code.toUpperCase();
  const offer = db
    .prepare("SELECT * FROM offers WHERE code = ? AND active = 1")
    .get(code) as Offer | undefined;

  if (!offer) {
    return NextResponse.json({ error: "Promo code not found or inactive." }, { status: 404 });
  }

  const today = new Date().toISOString().slice(0, 10);
  if (today < offer.valid_from || today > offer.valid_until) {
    return NextResponse.json({ error: "This offer has expired or is not yet active." }, { status: 400 });
  }

  if (parsed.data.subtotal < offer.min_amount) {
    return NextResponse.json(
      { error: `Minimum ticket subtotal of ₹${offer.min_amount} required for ${offer.code}.` },
      { status: 400 }
    );
  }

  let discount =
    offer.discount_type === "FLAT"
      ? offer.discount_value
      : Math.round((parsed.data.subtotal * offer.discount_value) / 100);

  if (offer.max_discount > 0) {
    discount = Math.min(discount, offer.max_discount);
  }
  discount = Math.min(discount, parsed.data.subtotal);

  return NextResponse.json({
    valid: true,
    offer,
    discountAmount: discount,
  });
}
