import { NextResponse } from "next/server";
import { getAllMovies } from "@/lib/queries";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim().toLowerCase() || "";
  const status = searchParams.get("status")?.trim() || "";
  const language = searchParams.get("language")?.trim().toLowerCase() || "";
  const genre = searchParams.get("genre")?.trim().toLowerCase() || "";

  let movies = await getAllMovies(false);
  if (status) {
    movies = movies.filter((m) => m.status === status);
  }
  if (language) {
    movies = movies.filter((m) => m.language.toLowerCase().includes(language));
  }
  if (genre) {
    movies = movies.filter((m) => m.genre.toLowerCase().includes(genre));
  }
  if (q) {
    movies = movies.filter(
      (m) =>
        m.title.toLowerCase().includes(q) ||
        m.genre.toLowerCase().includes(q) ||
        m.language.toLowerCase().includes(q)
    );
  }

  return NextResponse.json({ movies });
}
