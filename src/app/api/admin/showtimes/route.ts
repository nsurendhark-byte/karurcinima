import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getShowtimes } from "@/lib/queries";

const createShowSchema = z.object({
  movie_id: z.string().min(1),
  screen_id: z.string().min(1),
  show_date: z.string().min(4),
  show_time: z.string().min(2),
  format: z.string().min(1),
  base_price: z.number().int().positive(),
  gold_price: z.number().int().positive(),
  recliner_price: z.number().int().positive(),
  couple_price: z.number().int().nonnegative().default(0),
});

export async function GET() {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  return NextResponse.json({ showtimes: await getShowtimes() });
}

export async function POST(req: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const body = await req.json();
  const parsed = createShowSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid showtime payload." }, { status: 400 });
  }
  const db = await getDb();
  const id = `sh-${crypto.randomUUID().slice(0, 8)}`;
  await db.execute(
    `INSERT INTO showtimes (id, movie_id, screen_id, show_date, show_time, format, base_price, gold_price, recliner_price, couple_price, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'SCHEDULED')`,
    [
      id,
      parsed.data.movie_id,
      parsed.data.screen_id,
      parsed.data.show_date,
      parsed.data.show_time,
      parsed.data.format,
      parsed.data.base_price,
      parsed.data.gold_price,
      parsed.data.recliner_price,
      parsed.data.couple_price,
    ]
  );
  return NextResponse.json({ ok: true, id });
}

export async function PATCH(req: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const body = await req.json();
  if (!body.id) return NextResponse.json({ error: "Showtime id required." }, { status: 400 });
  const db = await getDb();
  await db.execute(
    "UPDATE showtimes SET show_date = ?, show_time = ?, base_price = ?, gold_price = ?, recliner_price = ?, status = ? WHERE id = ?",
    [
      String(body.show_date),
      String(body.show_time),
      Number(body.base_price),
      Number(body.gold_price),
      Number(body.recliner_price),
      body.status === "CANCELLED" ? "CANCELLED" : "SCHEDULED",
      String(body.id),
    ]
  );
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Showtime id required." }, { status: 400 });
  const db = await getDb();
  await db.execute("DELETE FROM showtimes WHERE id = ?", [id]);
  return NextResponse.json({ ok: true });
}
