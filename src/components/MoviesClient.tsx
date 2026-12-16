"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Heart, Search, SlidersHorizontal } from "lucide-react";
import type { Movie } from "@/lib/types";
import { MoviePoster } from "./MoviePoster";

export function MoviesClient({ initialMovies }: { initialMovies: Movie[] }) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"ALL" | "NOW_SHOWING" | "COMING_SOON">("ALL");
  const [language, setLanguage] = useState("ALL");
  const [genre, setGenre] = useState("ALL");
  const [favorites, setFavorites] = useState<string[]>([]);

  useEffect(() => {
    fetch("/api/favorites")
      .then((r) => (r.ok ? r.json() : { movieIds: [] }))
      .then((d) => {
        if (Array.isArray(d.movieIds) && d.movieIds.length > 0) {
          setFavorites(d.movieIds);
        } else {
          const local = localStorage.getItem("kc_favorites");
          if (local) setFavorites(JSON.parse(local));
        }
      })
      .catch(() => {});
  }, []);

  async function toggleFavorite(movieId: string) {
    const next = favorites.includes(movieId)
      ? favorites.filter((id) => id !== movieId)
      : [...favorites, movieId];
    setFavorites(next);
    localStorage.setItem("kc_favorites", JSON.stringify(next));
    await fetch("/api/favorites", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ movieId }),
    }).catch(() => {});
  }

  const languages = useMemo(() => {
    const set = new Set<string>();
    initialMovies.forEach((m) =>
      m.language.split("/").forEach((part) => set.add(part.trim()))
    );
    return ["ALL", ...Array.from(set)];
  }, [initialMovies]);

  const genres = useMemo(() => {
    const set = new Set<string>();
    initialMovies.forEach((m) =>
      m.genre.split("/").forEach((part) => set.add(part.trim()))
    );
    return ["ALL", ...Array.from(set)];
  }, [initialMovies]);

  const filtered = useMemo(() => {
    return initialMovies.filter((m) => {
      if (status !== "ALL" && m.status !== status) return false;
      if (language !== "ALL" && !m.language.toLowerCase().includes(language.toLowerCase())) return false;
      if (genre !== "ALL" && !m.genre.toLowerCase().includes(genre.toLowerCase())) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        if (
          !m.title.toLowerCase().includes(q) &&
          !m.genre.toLowerCase().includes(q) &&
          !m.language.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [initialMovies, status, language, genre, search]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-cinema-gold">Karur Lineup</p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold text-white">
            All Movies
          </h1>
          <p className="mt-1 text-sm text-cinema-muted">
            Browse Now Showing & Coming Soon titles across all Karur Cinemas screens.
          </p>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-cinema-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by title, language, genre..."
            className="w-full rounded-xl border border-white/15 bg-cinema-charcoal py-2.5 pl-10 pr-4 text-sm text-white placeholder-cinema-muted focus:border-cinema-gold focus:outline-none"
          />
        </div>
      </div>

      {/* Filters */}
      <div className="mb-8 flex flex-wrap items-center gap-3 rounded-2xl border border-white/10 bg-cinema-charcoal/70 p-4">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-cinema-gold mr-2">
          <SlidersHorizontal className="h-4 w-4" />
          <span>Filters:</span>
        </div>

        {(["ALL", "NOW_SHOWING", "COMING_SOON"] as const).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatus(st)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              status === st
                ? "bg-cinema-gold text-black"
                : "border border-white/10 bg-cinema-black text-cinema-muted hover:text-white"
            }`}
          >
            {st === "ALL" ? "All" : st === "NOW_SHOWING" ? "Now Showing" : "Coming Soon"}
          </button>
        ))}

        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="rounded-lg border border-white/10 bg-cinema-black px-3 py-1.5 text-xs text-white focus:border-cinema-gold focus:outline-none"
          aria-label="Filter by language"
        >
          {languages.map((l) => (
            <option key={l} value={l}>
              {l === "ALL" ? "All Languages" : l}
            </option>
          ))}
        </select>

        <select
          value={genre}
          onChange={(e) => setGenre(e.target.value)}
          className="rounded-lg border border-white/10 bg-cinema-black px-3 py-1.5 text-xs text-white focus:border-cinema-gold focus:outline-none"
          aria-label="Filter by genre"
        >
          {genres.map((g) => (
            <option key={g} value={g}>
              {g === "ALL" ? "All Genres" : g}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-cinema-charcoal p-12 text-center text-sm text-cinema-muted">
          No movies match your selected filters.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {filtered.map((movie) => {
            const isFav = favorites.includes(movie.id);
            return (
              <div
                key={movie.id}
                className="group relative flex flex-col rounded-2xl border border-white/10 bg-cinema-charcoal/80 p-2.5 hover:border-cinema-gold/40 transition"
              >
                <button
                  type="button"
                  onClick={() => toggleFavorite(movie.id)}
                  aria-label="Save favourite"
                  className="absolute right-4 top-4 z-10 rounded-full bg-black/65 p-1.5 text-white hover:scale-110 transition"
                >
                  <Heart
                    className={`h-4 w-4 ${isFav ? "fill-cinema-red text-cinema-red" : "text-white/80"}`}
                  />
                </button>
                <Link href={`/movies/${movie.slug}`}>
                  <MoviePoster movie={movie} className="aspect-[2/3]" />
                </Link>
                <div className="mt-3 flex-1 px-1">
                  <Link href={`/movies/${movie.slug}`}>
                    <h2 className="font-display text-sm font-bold text-white group-hover:text-cinema-gold line-clamp-1">
                      {movie.title}
                    </h2>
                  </Link>
                  <p className="mt-0.5 text-xs text-cinema-muted line-clamp-1">
                    {movie.language} · {movie.genre}
                  </p>
                </div>
                <Link
                  href={`/movies/${movie.slug}`}
                  className="mt-3 block rounded-lg border border-white/15 bg-white/5 py-2 text-center text-xs font-semibold text-white group-hover:bg-cinema-gold group-hover:text-black group-hover:border-cinema-gold transition"
                >
                  {movie.status === "COMING_SOON" ? "View Details" : "Book Tickets"}
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
