import Link from "next/link";
import { notFound } from "next/navigation";
import { Calendar, Clock, Film, MapPin, Ticket, UserCheck } from "lucide-react";
import { getMovieBySlug, getShowtimes } from "@/lib/queries";
import { MoviePoster } from "@/components/MoviePoster";

export const dynamic = "force-dynamic";

export default async function MovieDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const movie = await getMovieBySlug(slug);
  if (!movie) notFound();

  const showtimes = await getShowtimes({ movieId: movie.id });

  // Group showtimes by date -> cinema group
  const byDate = new Map<string, typeof showtimes>();
  for (const st of showtimes) {
    const arr = byDate.get(st.show_date) || [];
    arr.push(st);
    byDate.set(st.show_date, arr);
  }
  const dates = Array.from(byDate.keys()).sort();

  return (
    <div className="pb-16">
      {/* Backdrop Hero */}
      <section
        className="relative border-b border-white/10"
        style={{
          backgroundImage: movie.backdrop_url
            ? `linear-gradient(180deg, rgba(8,9,12,0.55) 0%, #08090C 100%), url(${movie.backdrop_url})`
            : `radial-gradient(circle at 70% 25%, ${movie.accent_color}33, transparent 55%), linear-gradient(180deg, #12141E 0%, #08090C 100%)`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-12 items-start">
            <div className="md:col-span-4 lg:col-span-3 max-w-[260px]">
              <MoviePoster movie={movie} size="lg" className="aspect-[2/3] shadow-2xl" />
            </div>

            <div className="md:col-span-8 lg:col-span-9 space-y-5">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-md bg-cinema-gold px-2.5 py-1 font-bold text-black">
                  {movie.status === "COMING_SOON" ? "COMING SOON" : "NOW SHOWING"}
                </span>
                <span className="rounded-md border border-white/15 bg-white/5 px-2.5 py-1 font-semibold text-white">
                  {movie.certification}
                </span>
                <span className="rounded-md border border-white/15 bg-white/5 px-2.5 py-1 text-white">
                  {movie.language}
                </span>
              </div>

              <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-white">
                {movie.title}
              </h1>

              <div className="flex flex-wrap items-center gap-4 text-sm text-cinema-muted">
                <span>{movie.genre}</span>
                <span>·</span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-cinema-gold" />
                  {movie.runtime_minutes} mins
                </span>
                <span>·</span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-cinema-gold" />
                  Release: {movie.release_date}
                </span>
              </div>

              <p className="max-w-3xl text-sm sm:text-base leading-relaxed text-white/80">
                {movie.synopsis}
              </p>

              <div className="grid gap-4 sm:grid-cols-2 max-w-2xl pt-2">
                <div className="rounded-xl border border-white/10 bg-black/40 p-3.5 text-xs">
                  <p className="text-cinema-muted uppercase tracking-wider font-semibold">Director</p>
                  <p className="mt-1 font-medium text-white inline-flex items-center gap-1.5">
                    <UserCheck className="h-3.5 w-3.5 text-cinema-gold" />
                    {movie.director}
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 bg-black/40 p-3.5 text-xs">
                  <p className="text-cinema-muted uppercase tracking-wider font-semibold">Cast & Crew</p>
                  <p className="mt-1 font-medium text-white">{movie.cast.join(", ")}</p>
                </div>
              </div>

              {showtimes.length > 0 && (
                <div className="pt-2">
                  <a
                    href="#showtimes"
                    className="inline-flex items-center gap-2 rounded-xl bg-cinema-gold px-6 py-3.5 text-sm font-bold text-black hover:bg-cinema-goldHover transition"
                  >
                    <Ticket className="h-4 w-4" />
                    <span>Book Tickets Below</span>
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Trailer & Showtimes */}
      <div id="showtimes" className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8 space-y-12">
        {movie.trailer_url && (
          <div>
            <h2 className="mb-4 font-display text-xl font-bold text-white inline-flex items-center gap-2">
              <Film className="h-5 w-5 text-cinema-gold" />
              <span>Official Trailer</span>
            </h2>
            <div className="aspect-video max-w-3xl overflow-hidden rounded-2xl border border-white/10 bg-black">
              <iframe src={movie.trailer_url} title={`${movie.title} trailer`} className="h-full w-full" allowFullScreen />
            </div>
          </div>
        )}

        <div>
          <h2 className="font-display text-2xl font-extrabold text-white">
            Available Cinemas & Showtimes
          </h2>
          <p className="mt-1 text-sm text-cinema-muted">
            Select a date and showtime to choose your exact seats.
          </p>

          {dates.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-white/10 bg-cinema-charcoal p-8 text-center text-sm text-cinema-muted">
              {movie.status === "COMING_SOON"
                ? "Advance showtimes have not been opened yet for this upcoming release."
                : "No scheduled showtimes currently available. Administrators can add showtimes in Admin → Showtimes."}
            </div>
          ) : (
            <div className="mt-6 space-y-6">
              {dates.map((date) => {
                const slots = byDate.get(date) || [];
                const byGroup = new Map<string, typeof slots>();
                for (const s of slots) {
                  const arr = byGroup.get(s.group_id) || [];
                  arr.push(s);
                  byGroup.set(s.group_id, arr);
                }

                return (
                  <div key={date} className="rounded-2xl border border-white/10 bg-cinema-charcoal p-5">
                    <div className="mb-4 flex items-center gap-2 border-b border-white/10 pb-3">
                      <Calendar className="h-4 w-4 text-cinema-gold" />
                      <h3 className="font-display text-base font-bold text-white">{date}</h3>
                    </div>

                    <div className="space-y-4">
                      {Array.from(byGroup.entries()).map(([groupId, groupSlots]) => {
                        const first = groupSlots[0];
                        return (
                          <div
                            key={groupId}
                            className="flex flex-col gap-3 rounded-xl border border-white/10 bg-cinema-black/60 p-4 lg:flex-row lg:items-center lg:justify-between"
                          >
                            <div>
                              <Link
                                href={`/cinemas/${first.group_slug}`}
                                className="font-display text-base font-bold text-white hover:text-cinema-gold"
                              >
                                {first.group_name}
                              </Link>
                              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-cinema-muted">
                                <MapPin className="h-3.5 w-3.5 text-cinema-gold" />
                                <span>{first.group_address}</span>
                              </p>
                            </div>

                            <div className="flex flex-wrap gap-2.5">
                              {groupSlots.map((slot) => (
                                <Link
                                  key={slot.id}
                                  href={`/book/${slot.id}`}
                                  className="group rounded-xl border border-cinema-gold/30 bg-cinema-charcoal px-4 py-2.5 text-left hover:border-cinema-gold hover:bg-cinema-gold hover:text-black transition"
                                >
                                  <p className="text-sm font-bold">{slot.show_time}</p>
                                  <p className="text-[11px] opacity-80">
                                    {slot.screen_name} · ₹{slot.base_price}+
                                  </p>
                                </Link>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
