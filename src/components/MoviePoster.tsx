import type { Movie } from "@/lib/types";
import { Film } from "lucide-react";

interface MoviePosterProps {
  movie: Movie;
  className?: string;
  size?: "sm" | "md" | "lg";
}

export function MoviePoster({ movie, className = "", size = "md" }: MoviePosterProps) {
  if (movie.poster_url) {
    return (
      <div className={`relative overflow-hidden rounded-xl bg-cinema-slate border border-cinema-border ${className}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={movie.poster_url}
          alt={`${movie.title} poster`}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
    );
  }

  const accent = movie.accent_color || "#F5B82E";
  const titleSize =
    size === "lg" ? "text-2xl sm:text-3xl" : size === "sm" ? "text-base" : "text-xl";

  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-white/10 bg-cinema-charcoal flex flex-col justify-between p-4 select-none ${className}`}
      style={{
        backgroundImage: `radial-gradient(circle at 80% 15%, ${accent}38, transparent 55%), radial-gradient(circle at 15% 85%, rgba(229, 36, 59, 0.2), transparent 50%), linear-gradient(160deg, #161923 0%, #090A0F 100%)`,
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="rounded-md bg-black/50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white/90 border border-white/10">
          {movie.certification}
        </span>
        <span className="rounded-md bg-white/5 px-2 py-0.5 text-[10px] font-medium text-cinema-muted border border-white/10">
          {movie.language}
        </span>
      </div>

      <div className="my-auto py-4">
        <div
          className="mb-3 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-black/40"
          style={{ color: accent }}
        >
          <Film className="h-4 w-4" />
        </div>
        <h3 className={`font-display font-extrabold tracking-tight text-white leading-tight ${titleSize}`}>
          {movie.title}
        </h3>
        <p className="mt-1.5 text-xs text-cinema-muted line-clamp-1">{movie.genre}</p>
      </div>

      <div className="flex items-center justify-between border-t border-white/10 pt-2.5 text-[11px] text-cinema-muted">
        <span>{movie.runtime_minutes} min</span>
        <span className="font-semibold text-cinema-gold">
          {movie.status === "COMING_SOON" ? "Coming Soon" : "Now Showing"}
        </span>
      </div>
    </div>
  );
}
