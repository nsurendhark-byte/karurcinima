"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Calendar, Film, MapPin, Ticket } from "lucide-react";
import type { Movie, ShowtimeWithContext, TheatreGroup } from "@/lib/types";

export function ShowtimesClient({
  showtimes,
  movies,
  groups,
}: {
  showtimes: ShowtimeWithContext[];
  movies: Movie[];
  groups: TheatreGroup[];
}) {
  const dates = useMemo(() => {
    const s = new Set<string>();
    showtimes.forEach((st) => s.add(st.show_date));
    return Array.from(s).sort();
  }, [showtimes]);

  const [selectedDate, setSelectedDate] = useState(dates[0] || "");
  const [selectedMovieId, setSelectedMovieId] = useState("ALL");
  const [selectedGroupId, setSelectedGroupId] = useState("ALL");

  const filtered = useMemo(() => {
    return showtimes.filter((st) => {
      if (selectedDate && st.show_date !== selectedDate) return false;
      if (selectedMovieId !== "ALL" && st.movie_id !== selectedMovieId) return false;
      if (selectedGroupId !== "ALL" && st.group_id !== selectedGroupId) return false;
      return true;
    });
  }, [showtimes, selectedDate, selectedMovieId, selectedGroupId]);

  const byMovie = useMemo(() => {
    const map = new Map<string, ShowtimeWithContext[]>();
    for (const st of filtered) {
      const arr = map.get(st.movie_id) || [];
      arr.push(st);
      map.set(st.movie_id, arr);
    }
    return Array.from(map.entries());
  }, [filtered]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-cinema-gold">Daily Schedule</p>
        <h1 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold text-white">
          Showtimes in Karur
        </h1>
      </div>

      {/* Date Strip & Filters */}
      <div className="rounded-2xl border border-white/10 bg-cinema-charcoal p-4 space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Calendar className="h-4 w-4 text-cinema-gold mr-1" />
          {dates.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setSelectedDate(d)}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                selectedDate === d
                  ? "bg-cinema-gold text-black"
                  : "border border-white/10 bg-cinema-black text-cinema-muted hover:text-white"
              }`}
            >
              {d}
            </button>
          ))}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <select
            value={selectedMovieId}
            onChange={(e) => setSelectedMovieId(e.target.value)}
            className="rounded-xl border border-white/10 bg-cinema-black px-3.5 py-2.5 text-sm text-white focus:border-cinema-gold focus:outline-none"
            aria-label="Filter showtimes by movie"
          >
            <option value="ALL">All Movies</option>
            {movies
              .filter((m) => m.status === "NOW_SHOWING")
              .map((m) => (
                <option key={m.id} value={m.id}>
                  {m.title} ({m.language})
                </option>
              ))}
          </select>

          <select
            value={selectedGroupId}
            onChange={(e) => setSelectedGroupId(e.target.value)}
            className="rounded-xl border border-white/10 bg-cinema-black px-3.5 py-2.5 text-sm text-white focus:border-cinema-gold focus:outline-none"
            aria-label="Filter showtimes by cinema"
          >
            <option value="ALL">All Theatre Groups</option>
            {groups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {byMovie.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-cinema-charcoal p-10 text-center text-sm text-cinema-muted">
          No showtimes match the selected filters.
        </div>
      ) : (
        <div className="space-y-5">
          {byMovie.map(([movieId, slots]) => {
            const first = slots[0];
            return (
              <div
                key={movieId}
                className="rounded-2xl border border-white/10 bg-cinema-charcoal p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2.5">
                    <Film className="h-5 w-5 text-cinema-gold" />
                    <Link
                      href={`/movies/${first.movie_slug}`}
                      className="font-display text-xl font-bold text-white hover:text-cinema-gold"
                    >
                      {first.movie_title}
                    </Link>
                    <span className="rounded bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-white">
                      {first.movie_certification}
                    </span>
                    <span className="text-xs text-cinema-muted">{first.movie_language}</span>
                  </div>
                  <span className="text-xs text-cinema-muted">{first.movie_runtime} mins</span>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {slots.map((slot) => (
                    <Link
                      key={slot.id}
                      href={`/book/${slot.id}`}
                      className="group rounded-xl border border-cinema-gold/25 bg-cinema-black/70 p-3.5 hover:border-cinema-gold hover:bg-cinema-gold hover:text-black transition"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-base font-extrabold">{slot.show_time}</span>
                        <Ticket className="h-4 w-4 text-cinema-gold group-hover:text-black" />
                      </div>
                      <p className="mt-1 text-xs font-semibold">{slot.screen_name}</p>
                      <p className="mt-0.5 flex items-center gap-1 text-[11px] opacity-75">
                        <MapPin className="h-3 w-3" />
                        <span>{slot.group_name}</span>
                      </p>
                      <p className="mt-2 text-[11px] font-semibold opacity-90">
                        {slot.format} · From ₹{slot.base_price}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
