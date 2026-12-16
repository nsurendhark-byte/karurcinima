import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";

const offerSchema = z.object({
  code: z.string().trim().min(3).max(24),
  title: z.string().trim().min(3),
  description: z.string().trim().min(5),
  discount_type: z.enum(["FLAT", "PERCENT"]),
  discount_value: z.number().int().positive(),
  min_amount: z.number().int().nonnegative().default(0),
  max_discount: z.number().int().nonnegative().default(0),
  valid_from: z.string().min(4),
  valid_until: z.string().min(4),
  eligibility: z.string().trim().min(3),
});

export async function GET() {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const db = await getDb();
  return NextResponse.json({ offers: await db.queryAll("SELECT * FROM offers ORDER BY valid_until DESC") });
}

export async function POST(req: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const body = await req.json();
  const parsed = offerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid offer payload." }, { status: 400 });
  }
  const db = await getDb();
  const id = `off-${crypto.randomUUID().slice(0, 8)}`;
  await db.execute(
    `INSERT INTO offers (id, code, title, description, discount_type, discount_value, min_amount, max_discount, valid_from, valid_until, eligibility, active)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
    [
      id,
      parsed.data.code.toUpperCase(),
      parsed.data.title,
      parsed.data.description,
      parsed.data.discount_type,
      parsed.data.discount_value,
      parsed.data.min_amount,
      parsed.data.max_discount,
      parsed.data.valid_from,
      parsed.data.valid_until,
      parsed.data.eligibility,
    ]
  );
  return NextResponse.json({ ok: true, id });
}

export async function PATCH(req: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const body = await req.json();
  if (!body.id) return NextResponse.json({ error: "Offer id required." }, { status: 400 });
  const db = await getDb();
  await db.execute("UPDATE offers SET active = ? WHERE id = ?", [body.active ? 1 : 0, String(body.id)]);
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Offer id required." }, { status: 400 });
  const db = await getDb();
  await db.execute("DELETE FROM offers WHERE id = ?", [id]);
  return NextResponse.json({ ok: true });
}
