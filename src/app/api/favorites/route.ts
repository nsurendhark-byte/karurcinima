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
  const db = getDb();
  const rows = db.prepare("SELECT movie_id FROM user_favorites WHERE user_id = ?").all(user.id) as { movie_id: string }[];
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

  const db = getDb();
  const existing = db
    .prepare("SELECT 1 FROM user_favorites WHERE user_id = ? AND movie_id = ?")
    .get(user.id, parsed.data.movieId);

  if (existing) {
    db.prepare("DELETE FROM user_favorites WHERE user_id = ? AND movie_id = ?").run(user.id, parsed.data.movieId);
    return NextResponse.json({ favorited: false });
  }

  db.prepare("INSERT INTO user_favorites (user_id, movie_id) VALUES (?, ?)").run(user.id, parsed.data.movieId);
  return NextResponse.json({ favorited: true });
}
