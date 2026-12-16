import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getAllTheatreGroups } from "@/lib/queries";

export async function GET() {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  return NextResponse.json({ groups: await getAllTheatreGroups() });
}

export async function PATCH(req: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const body = await req.json();
  const db = await getDb();

  if (body.type === "group" && body.id) {
    await db.execute("UPDATE theatre_groups SET address = ?, phone = ?, description = ?, photo_url = ? WHERE id = ?", [
      String(body.address || ""),
      String(body.phone || ""),
      String(body.description || ""),
      body.photo_url ? String(body.photo_url) : null,
      String(body.id),
    ]);
    return NextResponse.json({ ok: true });
  }

  if (body.type === "screen" && body.id) {
    await db.execute(
      "UPDATE screens SET projection = ?, sound = ?, screen_type = ?, facilities_json = ?, active = ? WHERE id = ?",
      [
        String(body.projection || ""),
        String(body.sound || ""),
        String(body.screen_type || ""),
        JSON.stringify(Array.isArray(body.facilities) ? body.facilities : []),
        body.active ? 1 : 0,
        String(body.id),
      ]
    );
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Invalid theatre update request." }, { status: 400 });
}
