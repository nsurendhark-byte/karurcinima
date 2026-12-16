"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Film,
  MapPin,
  Play,
  Sparkles,
  Tag,
  Ticket,
  Volume2,
  Monitor,
  Armchair,
  ShieldCheck,
  ChevronDown,
  Copy,
  Check,
  X,
} from "lucide-react";
import type { Movie, Offer, ShowtimeWithContext, TheatreGroup } from "@/lib/types";
import { MoviePoster } from "./MoviePoster";

interface HomeClientProps {
  movies: Movie[];
  groups: TheatreGroup[];
  showtimes: ShowtimeWithContext[];
  offers: Offer[];
}

const FAQS = [
  {
    q: "Which is the official online booking source for Karur Cinemas?",
    a: "karurcinemas.com is the official authorized online ticket-booking source for Karur Cinemas. This redesigned platform connects only to configured payment gateway credentials and never simulates confirmed payments.",
  },
  {
    q: "What is the cancellation and refund policy?",
    a: "Karur Cinemas does not offer customer-initiated online or box-office cancellations; all sales are final. If management cancels or reschedules a show, online customers receive a full refund to their original payment method.",
  },
  {
    q: "What happens if money is deducted without a ticket confirmation?",
    a: "Check your booking history under My Bookings using your registered account, or reach out via the Contact page with your transaction reference. Auto-refunds for unconfirmed transactions are typically processed within 7 working days.",
  },
  {
    q: "Are children required to have a ticket?",
    a: "Yes. As per Karur Cinemas policy, children above the age of 3 years require a full ticket.",
  },
];

export function HomeClient({ movies, groups, showtimes, offers }: HomeClientProps) {
  const router = useRouter();
  const featuredMovies = useMemo(() => {
    const f = movies.filter((m) => m.is_featured === 1);
    return f.length > 0 ? f : movies.slice(0, 4);
  }, [movies]);

  const [heroIdx, setHeroIdx] = useState(0);
  const [activeTab, setActiveTab] = useState<"NOW_SHOWING" | "TRENDING" | "RECOMMENDED" | "COMING_SOON">("NOW_SHOWING");
  const [trailerMovie, setTrailerMovie] = useState<Movie | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Quick Booking state
  const nowShowing = useMemo(() => movies.filter((m) => m.status === "NOW_SHOWING"), [movies]);
  const [qbMovieId, setQbMovieId] = useState(nowShowing[0]?.id || "");
  const [qbGroupId, setQbGroupId] = useState("");
  const [qbDate, setQbDate] = useState("");
  const [qbShowId, setQbShowId] = useState("");

  useEffect(() => {
    if (featuredMovies.length <= 1) return;
    const timer = setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % featuredMovies.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [featuredMovies.length]);

  const heroMovie = featuredMovies[heroIdx] || movies[0];

  const qbFilteredByMovie = useMemo(
    () => showtimes.filter((s) => !qbMovieId || s.movie_id === qbMovieId),
    [showtimes, qbMovieId]
  );

  const qbCinemaOptions = useMemo(() => {
    const map = new Map<string, string>();
    qbFilteredByMovie.forEach((s) => map.set(s.group_id, s.group_name));
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [qbFilteredByMovie]);

  const qbDateOptions = useMemo(() => {
    const set = new Set<string>();
    qbFilteredByMovie
      .filter((s) => !qbGroupId || s.group_id === qbGroupId)
      .forEach((s) => set.add(s.show_date));
    return Array.from(set).sort();
  }, [qbFilteredByMovie, qbGroupId]);

  const qbSlotOptions = useMemo(() => {
    return qbFilteredByMovie.filter(
      (s) => (!qbGroupId || s.group_id === qbGroupId) && (!qbDate || s.show_date === qbDate)
    );
  }, [qbFilteredByMovie, qbGroupId, qbDate]);

  useEffect(() => {
    if (qbCinemaOptions.length > 0 && !qbCinemaOptions.some((c) => c.id === qbGroupId)) {
      setQbGroupId(qbCinemaOptions[0].id);
    }
  }, [qbCinemaOptions, qbGroupId]);

  useEffect(() => {
    if (qbDateOptions.length > 0 && !qbDateOptions.includes(qbDate)) {
      setQbDate(qbDateOptions[0]);
    }
  }, [qbDateOptions, qbDate]);

  useEffect(() => {
    if (qbSlotOptions.length > 0 && !qbSlotOptions.some((s) => s.id === qbShowId)) {
      setQbShowId(qbSlotOptions[0].id);
    } else if (qbSlotOptions.length === 0) {
      setQbShowId("");
    }
  }, [qbSlotOptions, qbShowId]);

  const filteredMovies = useMemo(() => {
    if (activeTab === "COMING_SOON") return movies.filter((m) => m.status === "COMING_SOON");
    if (activeTab === "TRENDING") return movies.filter((m) => m.status === "NOW_SHOWING" && m.is_trending === 1);
    if (activeTab === "RECOMMENDED") return movies.filter((m) => m.status === "NOW_SHOWING" && m.is_recommended === 1);
    return movies.filter((m) => m.status === "NOW_SHOWING");
  }, [movies, activeTab]);

  function copyCoupon(code: string) {
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 1800);
  }

  return (
    <div className="cinema-grid-bg">
      {/* HERO SECTION */}
      {heroMovie && (
        <section className="relative overflow-hidden border-b border-white/10">
          <div
            className="absolute inset-0 transition-all duration-700"
            style={{
              backgroundImage: heroMovie.backdrop_url
                ? `linear-gradient(90deg, #08090C 18%, rgba(8,9,12,0.75) 55%, rgba(8,9,12,0.92) 100%), url(${heroMovie.backdrop_url})`
                : `radial-gradient(circle at 75% 30%, ${heroMovie.accent_color}33, transparent 50%), radial-gradient(circle at 20% 80%, rgba(229,36,59,0.22), transparent 50%), linear-gradient(110deg, #08090C 10%, #11131A 60%, #08090C 100%)`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          />

          <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
            <div className="grid items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-8 space-y-5">
                <div className="inline-flex items-center gap-2 rounded-full border border-cinema-gold/30 bg-cinema-gold/10 px-3.5 py-1 text-xs font-semibold tracking-wide text-cinema-gold">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>
                    {heroMovie.status === "COMING_SOON" ? "COMING SOON IN KARUR" : "NOW SHOWING IN KARUR"}
                  </span>
                </div>

                <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white">
                  {heroMovie.title}
                </h1>

                <div className="flex flex-wrap items-center gap-2.5 text-xs sm:text-sm text-cinema-muted">
                  <span className="rounded-md border border-white/15 bg-white/5 px-2.5 py-1 font-semibold text-white">
                    {heroMovie.certification}
                  </span>
                  <span className="rounded-md border border-white/15 bg-white/5 px-2.5 py-1 text-white">
                    {heroMovie.language}
                  </span>
                  <span>{heroMovie.genre}</span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-cinema-gold" />
                    {heroMovie.runtime_minutes} mins
                  </span>
                </div>

                <p className="max-w-2xl text-sm sm:text-base leading-relaxed text-white/75">
                  {heroMovie.synopsis}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Link
                    href={`/movies/${heroMovie.slug}`}
                    className="inline-flex items-center gap-2 rounded-xl bg-cinema-gold px-6 py-3.5 text-sm font-bold text-black hover:bg-cinema-goldHover transition shadow-lg shadow-cinema-gold/20"
                  >
                    <Ticket className="h-4 w-4" />
                    <span>{heroMovie.status === "COMING_SOON" ? "View Details" : "Book Tickets"}</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => setTrailerMovie(heroMovie)}
                    className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-5 py-3.5 text-sm font-semibold text-white hover:bg-white/10 transition"
                  >
                    <Play className="h-4 w-4 text-cinema-gold" />
                    <span>Watch Trailer</span>
                  </button>
                </div>
              </div>

              <div className="hidden lg:block lg:col-span-4">
                <Link href={`/movies/${heroMovie.slug}`} className="group block max-w-[270px] ml-auto">
                  <MoviePoster
                    movie={heroMovie}
                    size="lg"
                    className="aspect-[2/3] shadow-2xl shadow-black/80 ring-1 ring-white/15 group-hover:ring-cinema-gold/50 transition"
                  />
                </Link>
              </div>
            </div>

            {featuredMovies.length > 1 && (
              <div className="mt-8 flex items-center justify-between border-t border-white/10 pt-5">
                <div className="flex items-center gap-2">
                  {featuredMovies.map((m, idx) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setHeroIdx(idx)}
                      aria-label={`Show ${m.title}`}
                      className={`h-1.5 rounded-full transition-all ${
                        idx === heroIdx ? "w-8 bg-cinema-gold" : "w-2 bg-white/25 hover:bg-white/45"
                      }`}
                    />
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setHeroIdx((i) => (i - 1 + featuredMovies.length) % featuredMovies.length)}
                    className="rounded-lg border border-white/15 bg-black/50 p-2 text-white hover:border-cinema-gold/50 transition"
                    aria-label="Previous featured movie"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeroIdx((i) => (i + 1) % featuredMovies.length)}
                    className="rounded-lg border border-white/15 bg-black/50 p-2 text-white hover:border-cinema-gold/50 transition"
                    aria-label="Next featured movie"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* QUICK BOOKING BAR */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 -mt-6 relative z-10">
        <div className="glass-panel rounded-2xl p-4 sm:p-5 shadow-2xl">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-widest text-cinema-gold">
              Quick Ticket Finder · Karur
            </p>
            <Link href="/showtimes" className="text-xs text-cinema-muted hover:text-white">
              Full Showtimes Matrix →
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <select
              value={qbMovieId}
              onChange={(e) => setQbMovieId(e.target.value)}
              className="rounded-xl border border-white/15 bg-cinema-black px-3.5 py-3 text-sm text-white focus:border-cinema-gold focus:outline-none"
              aria-label="Select Movie"
            >
              {nowShowing.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.title} ({m.language})
                </option>
              ))}
            </select>

            <select
              value={qbGroupId}
              onChange={(e) => setQbGroupId(e.target.value)}
              className="rounded-xl border border-white/15 bg-cinema-black px-3.5 py-3 text-sm text-white focus:border-cinema-gold focus:outline-none"
              aria-label="Select Cinema"
            >
              {qbCinemaOptions.length === 0 ? (
                <option value="">No scheduled cinema</option>
              ) : (
                qbCinemaOptions.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))
              )}
            </select>

            <select
              value={qbDate}
              onChange={(e) => setQbDate(e.target.value)}
              className="rounded-xl border border-white/15 bg-cinema-black px-3.5 py-3 text-sm text-white focus:border-cinema-gold focus:outline-none"
              aria-label="Select Date"
            >
              {qbDateOptions.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>

            <select
              value={qbShowId}
              onChange={(e) => setQbShowId(e.target.value)}
              className="rounded-xl border border-white/15 bg-cinema-black px-3.5 py-3 text-sm text-white focus:border-cinema-gold focus:outline-none"
              aria-label="Select Showtime"
            >
              {qbSlotOptions.length === 0 ? (
                <option value="">No showtimes</option>
              ) : (
                qbSlotOptions.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.show_time} · {s.screen_name}
                  </option>
                ))
              )}
            </select>

            <button
              type="button"
              disabled={!qbShowId}
              onClick={() => qbShowId && router.push(`/book/${qbShowId}`)}
              className="rounded-xl bg-cinema-gold px-5 py-3 text-sm font-bold text-black hover:bg-cinema-goldHover disabled:opacity-40 transition"
            >
              Select Seats
            </button>
          </div>
        </div>
      </section>

      {/* MOVIE DISCOVERY */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-cinema-gold">Discovery</p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-white">
              Movies in Karur
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                ["NOW_SHOWING", "Now Showing"],
                ["TRENDING", "Trending"],
                ["RECOMMENDED", "Recommended"],
                ["COMING_SOON", "Coming Soon"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTab(key)}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                  activeTab === key
                    ? "bg-cinema-gold text-black"
                    : "border border-white/10 bg-cinema-charcoal text-cinema-muted hover:text-white"
                }`}
              >
                {label}
              </button>
            ))}
            <Link
              href="/movies"
              className="ml-1 text-xs font-semibold text-cinema-gold hover:underline"
            >
              View All →
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {filteredMovies.map((movie) => (
            <div
              key={movie.id}
              className="group flex flex-col rounded-2xl border border-white/10 bg-cinema-charcoal/80 p-2.5 hover:border-cinema-gold/40 transition"
            >
              <Link href={`/movies/${movie.slug}`} className="block">
                <MoviePoster movie={movie} className="aspect-[2/3]" />
              </Link>
              <div className="mt-3 flex-1 px-1">
                <Link href={`/movies/${movie.slug}`}>
                  <h3 className="font-display text-sm font-bold text-white group-hover:text-cinema-gold transition line-clamp-1">
                    {movie.title}
                  </h3>
                </Link>
                <p className="mt-0.5 text-xs text-cinema-muted line-clamp-1">
                  {movie.language} · {movie.certification} · {movie.runtime_minutes}m
                </p>
              </div>
              <Link
                href={`/movies/${movie.slug}`}
                className="mt-3 block rounded-lg border border-white/15 bg-white/5 py-2 text-center text-xs font-semibold text-white group-hover:bg-cinema-gold group-hover:text-black group-hover:border-cinema-gold transition"
              >
                {movie.status === "COMING_SOON" ? "Details" : "Book Now"}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* THEATRE DISCOVERY (4 COMPLEXES / 8 SCREENS) */}
      <section className="border-y border-white/10 bg-cinema-charcoal/40">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-cinema-gold">Our Circuit</p>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-white">
                4 Theatre Groups · {groups.reduce((acc, g) => acc + (g.screens?.length || 0), 0)} Screens
              </h2>
            </div>
            <Link href="/cinemas" className="text-xs font-semibold text-cinema-gold hover:underline">
              Explore All Cinemas →
            </Link>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {groups.map((group) => (
              <div
                key={group.id}
                className="rounded-2xl border border-white/10 bg-cinema-charcoal p-5 hover:border-cinema-gold/40 transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-display text-xl font-bold text-white">{group.name}</h3>
                      <p className="mt-1 flex items-start gap-1.5 text-xs text-cinema-muted">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-cinema-gold mt-0.5" />
                        <span>
                          {group.address}, {group.city} – {group.pincode}
                        </span>
                      </p>
                    </div>
                    <span className="rounded-lg bg-cinema-gold/10 border border-cinema-gold/25 px-2.5 py-1 text-[11px] font-semibold text-cinema-gold">
                      {group.screens?.length || 0} Screens
                    </span>
                  </div>

                  <div className="mt-4 grid gap-2 sm:grid-cols-2">
                    {group.screens?.map((scr) => (
                      <div
                        key={scr.id}
                        className="rounded-xl border border-white/10 bg-cinema-black/60 p-3 text-xs"
                      >
                        <p className="font-semibold text-white">{scr.name}</p>
                        <p className="mt-1 text-[11px] text-cinema-muted">
                          {scr.projection} · {scr.sound}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 text-xs">
                  <span className="text-cinema-muted">{group.landmark}</span>
                  <Link
                    href={`/cinemas/${group.slug}`}
                    className="font-semibold text-cinema-gold hover:underline"
                  >
                    View Screens & Map →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PREMIUM EXPERIENCE */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-widest text-cinema-gold">Technical Standards</p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-white">
            Engineered for Pure Cinema
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Monitor,
              title: "4K & RGB Laser",
              desc: "Ultra-bright 4K digital projection across our complexes, plus RGB Laser on Thinnappa Screen 2.",
            },
            {
              icon: Volume2,
              title: "Dolby Atmos",
              desc: "Multi-dimensional overhead and surround acoustics calibrated across Ajantha, Ellora, Thinnappa, Kalaiarangam, Amutha & Ponamutha.",
            },
            {
              icon: Film,
              title: "Harkness Screens",
              desc: "High-gain Harkness cinema screens delivering uniform brightness and razor-sharp contrast.",
            },
            {
              icon: Armchair,
              title: "Full AC & Luxury Seating",
              desc: "Climate-controlled auditoriums with Executive, Gold, Royal Recliner, and select Couple seating.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-white/10 bg-cinema-charcoal/70 p-5"
            >
              <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-cinema-gold/10 text-cinema-gold border border-cinema-gold/20">
                <item.icon className="h-5 w-5" />
              </div>
              <h3 className="font-display text-base font-bold text-white">{item.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-cinema-muted">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* OFFERS & FAQS */}
      <section className="border-t border-white/10 bg-cinema-charcoal/30">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-cinema-gold">Promotions</p>
                <h2 className="mt-1 font-display text-2xl font-extrabold text-white">Active Offers</h2>
              </div>
              <Link href="/offers" className="text-xs font-semibold text-cinema-gold hover:underline">
                All Offers →
              </Link>
            </div>

            <div className="space-y-3">
              {offers.map((offer) => (
                <div
                  key={offer.id}
                  className="rounded-2xl border border-white/10 bg-cinema-charcoal p-4 flex items-center justify-between gap-4"
                >
                  <div>
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold text-cinema-gold">
                      <Tag className="h-3.5 w-3.5" />
                      <span>{offer.code}</span>
                    </div>
                    <h3 className="mt-1 text-sm font-bold text-white">{offer.title}</h3>
                    <p className="mt-1 text-xs text-cinema-muted">{offer.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyCoupon(offer.code)}
                    className="shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-cinema-gold/30 bg-cinema-gold/10 px-3 py-2 text-xs font-semibold text-cinema-gold hover:bg-cinema-gold hover:text-black transition"
                  >
                    {copiedCode === offer.code ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copiedCode === offer.code ? "Copied" : "Copy"}</span>
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-cinema-gold">Help & Policies</p>
              <h2 className="mt-1 font-display text-2xl font-extrabold text-white">Frequently Asked Questions</h2>
            </div>

            <div className="space-y-2.5">
              {FAQS.map((faq, idx) => {
                const open = openFaq === idx;
                return (
                  <div
                    key={faq.q}
                    className="rounded-xl border border-white/10 bg-cinema-charcoal overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(open ? null : idx)}
                      className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left text-sm font-semibold text-white hover:bg-white/5"
                    >
                      <span>{faq.q}</span>
                      <ChevronDown className={`h-4 w-4 shrink-0 text-cinema-gold transition-transform ${open ? "rotate-180" : ""}`} />
                    </button>
                    {open && (
                      <div className="border-t border-white/10 px-4 py-3 text-xs leading-relaxed text-cinema-muted">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="rounded-xl border border-white/10 bg-black/40 p-4 flex items-center gap-3 text-xs text-cinema-muted">
              <ShieldCheck className="h-5 w-5 shrink-0 text-cinema-gold" />
              <span>
                Need help with a transaction? Visit{" "}
                <Link href="/contact" className="text-cinema-gold underline">
                  Reach Us
                </Link>{" "}
                or review our{" "}
                <Link href="/policies" className="text-cinema-gold underline">
                  Cancellation & Refund Policy
                </Link>
                .
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* TRAILER MODAL */}
      {trailerMovie && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          onClick={() => setTrailerMovie(null)}
        >
          <div
            className="w-full max-w-2xl rounded-2xl border border-white/15 bg-cinema-charcoal p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-display text-lg font-bold text-white">{trailerMovie.title} — Trailer</h3>
              <button
                type="button"
                onClick={() => setTrailerMovie(null)}
                className="rounded-lg p-1 text-cinema-muted hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4">
              {trailerMovie.trailer_url ? (
                <div className="aspect-video overflow-hidden rounded-xl bg-black">
                  <iframe
                    src={trailerMovie.trailer_url}
                    title={`${trailerMovie.title} trailer`}
                    className="h-full w-full"
                    allowFullScreen
                  />
                </div>
              ) : (
                <div className="rounded-xl border border-white/10 bg-black/60 p-8 text-center space-y-2">
                  <Film className="mx-auto h-8 w-8 text-cinema-gold" />
                  <p className="text-sm font-semibold text-white">Official Trailer URL Not Yet Configured</p>
                  <p className="text-xs text-cinema-muted">
                    Cinema administrators can attach an official YouTube/embed trailer URL for {trailerMovie.title} inside Admin → Movies.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
