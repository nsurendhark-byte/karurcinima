import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

const toggleSchema = z.object({
  movieId: z.string().min(1),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ movieIds: [] });
  }
  const db = await getDb();
  const rows = await db.queryAll<{ movie_id: string }>(
    "SELECT movie_id FROM user_favorites WHERE user_id = ?",
    [user.id]
  );
  return NextResponse.json({ movieIds: rows.map((r) => r.movie_id) });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in to save favourite movies." }, { status: 401 });
  }
  const body = await req.json();
  const parsed = toggleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid movie ID." }, { status: 400 });
  }

  const db = await getDb();
  const existing = await db.queryOne(
    "SELECT 1 as found FROM user_favorites WHERE user_id = ? AND movie_id = ?",
    [user.id, parsed.data.movieId]
  );

  if (existing) {
    await db.execute("DELETE FROM user_favorites WHERE user_id = ? AND movie_id = ?", [
      user.id,
      parsed.data.movieId,
    ]);
    return NextResponse.json({ favorited: false });
  }

  await db.execute("INSERT INTO user_favorites (user_id, movie_id) VALUES (?, ?)", [
    user.id,
    parsed.data.movieId,
  ]);
  return NextResponse.json({ favorited: true });
}
