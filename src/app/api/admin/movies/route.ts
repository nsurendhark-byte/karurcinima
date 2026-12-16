import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getAllMovies } from "@/lib/queries";

const movieSchema = z.object({
  title: z.string().trim().min(1),
  language: z.string().trim().min(1),
  genre: z.string().trim().min(1),
  certification: z.string().trim().min(1),
  runtime_minutes: z.number().int().positive(),
  release_date: z.string().min(4),
  status: z.enum(["NOW_SHOWING", "COMING_SOON", "ARCHIVED"]),
  synopsis: z.string().trim().min(5),
  director: z.string().trim().min(1),
  cast: z.array(z.string()).default([]),
  trailer_url: z.string().trim().optional().nullable(),
  poster_url: z.string().trim().optional().nullable(),
  backdrop_url: z.string().trim().optional().nullable(),
  is_featured: z.boolean().default(false),
  is_trending: z.boolean().default(false),
  is_recommended: z.boolean().default(false),
  accent_color: z.string().trim().default("#F5B82E"),
});

function toSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export async function GET() {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  return NextResponse.json({ movies: await getAllMovies(true) });
}

export async function POST(req: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = movieSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid movie payload" }, { status: 400 });
  }

  const db = await getDb();
  const id = `mov-${crypto.randomUUID().slice(0, 8)}`;
  const baseSlug = toSlug(parsed.data.title) || id;
  const slugConflict = await db.queryOne("SELECT id FROM movies WHERE slug = ?", [baseSlug]);
  const slug = slugConflict ? `${baseSlug}-${id.slice(-4)}` : baseSlug;

  await db.execute(
    `INSERT INTO movies (
      id, slug, title, language, genre, certification, runtime_minutes, release_date,
      status, synopsis, director, cast_json, trailer_url, poster_url, backdrop_url,
      is_featured, is_trending, is_recommended, accent_color
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      slug,
      parsed.data.title,
      parsed.data.language,
      parsed.data.genre,
      parsed.data.certification,
      parsed.data.runtime_minutes,
      parsed.data.release_date,
      parsed.data.status,
      parsed.data.synopsis,
      parsed.data.director,
      JSON.stringify(parsed.data.cast),
      parsed.data.trailer_url || null,
      parsed.data.poster_url || null,
      parsed.data.backdrop_url || null,
      parsed.data.is_featured ? 1 : 0,
      parsed.data.is_trending ? 1 : 0,
      parsed.data.is_recommended ? 1 : 0,
      parsed.data.accent_color,
    ]
  );

  return NextResponse.json({ ok: true, id, slug });
}

export async function PATCH(req: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const body = await req.json();
  const id = String(body.id || "");
  if (!id) {
    return NextResponse.json({ error: "Movie id is required." }, { status: 400 });
  }
  const parsed = movieSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update payload." }, { status: 400 });
  }

  const db = await getDb();
  const existing = await db.queryOne<Record<string, string | number | null>>(
    "SELECT * FROM movies WHERE id = ?",
    [id]
  );
  if (!existing) {
    return NextResponse.json({ error: "Movie not found." }, { status: 404 });
  }

  await db.execute(
    `UPDATE movies SET
      title = ?, language = ?, genre = ?, certification = ?, runtime_minutes = ?,
      release_date = ?, status = ?, synopsis = ?, director = ?, cast_json = ?,
      trailer_url = ?, poster_url = ?, backdrop_url = ?,
      is_featured = ?, is_trending = ?, is_recommended = ?, accent_color = ?
    WHERE id = ?`,
    [
      parsed.data.title ?? existing.title,
      parsed.data.language ?? existing.language,
      parsed.data.genre ?? existing.genre,
      parsed.data.certification ?? existing.certification,
      parsed.data.runtime_minutes ?? existing.runtime_minutes,
      parsed.data.release_date ?? existing.release_date,
      parsed.data.status ?? existing.status,
      parsed.data.synopsis ?? existing.synopsis,
      parsed.data.director ?? existing.director,
      parsed.data.cast ? JSON.stringify(parsed.data.cast) : existing.cast_json,
      parsed.data.trailer_url !== undefined ? parsed.data.trailer_url : existing.trailer_url,
      parsed.data.poster_url !== undefined ? parsed.data.poster_url : existing.poster_url,
      parsed.data.backdrop_url !== undefined ? parsed.data.backdrop_url : existing.backdrop_url,
      parsed.data.is_featured !== undefined ? (parsed.data.is_featured ? 1 : 0) : existing.is_featured,
      parsed.data.is_trending !== undefined ? (parsed.data.is_trending ? 1 : 0) : existing.is_trending,
      parsed.data.is_recommended !== undefined ? (parsed.data.is_recommended ? 1 : 0) : existing.is_recommended,
      parsed.data.accent_color ?? existing.accent_color,
      id,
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
  if (!id) {
    return NextResponse.json({ error: "Movie id is required." }, { status: 400 });
  }
  const db = await getDb();
  await db.execute("DELETE FROM movies WHERE id = ?", [id]);
  return NextResponse.json({ ok: true });
}
