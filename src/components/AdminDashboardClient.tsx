"use client";

import { useEffect, useState } from "react";
import {
  BarChart3,
  Building2,
  CalendarClock,
  Film,
  Plus,
  Search,
  ShieldCheck,
  Tag,
  Ticket,
  Trash2,
  Users,
} from "lucide-react";
import type { Movie, Offer, ShowtimeWithContext, TheatreGroup } from "@/lib/types";

interface Metrics {
  totalBookings: number;
  todayBookings: number;
  confirmedRevenue: number;
  totalMovies: number;
  totalScreens: number;
  upcomingShows: number;
  openTickets: number;
}

type TabKey = "overview" | "movies" | "theatres" | "showtimes" | "bookings" | "offers" | "users";

export function AdminDashboardClient() {
  const [tab, setTab] = useState<TabKey>("overview");
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [gatewayMsg, setGatewayMsg] = useState("");
  const [movies, setMovies] = useState<Movie[]>([]);
  const [groups, setGroups] = useState<TheatreGroup[]>([]);
  const [showtimes, setShowtimes] = useState<ShowtimeWithContext[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [bookings, setBookings] = useState<Record<string, unknown>[]>([]);
  const [tickets, setTickets] = useState<Record<string, unknown>[]>([]);
  const [users, setUsers] = useState<Record<string, unknown>[]>([]);
  const [bookingSearch, setBookingSearch] = useState("");
  const [notice, setNotice] = useState("");

  // Movie form
  const [mTitle, setMTitle] = useState("");
  const [mLang, setMLang] = useState("Tamil");
  const [mGenre, setMGenre] = useState("Drama");
  const [mCert, setMCert] = useState("UA");
  const [mRuntime, setMRuntime] = useState(140);
  const [mRelease, setMRelease] = useState(new Date().toISOString().slice(0, 10));
  const [mStatus, setMStatus] = useState<"NOW_SHOWING" | "COMING_SOON">("NOW_SHOWING");
  const [mDirector, setMDirector] = useState("");
  const [mSynopsis, setMSynopsis] = useState("");
  const [mPoster, setMPoster] = useState("");
  const [mTrailer, setMTrailer] = useState("");

  // Showtime form
  const [sMovieId, setSMovieId] = useState("");
  const [sScreenId, setSScreenId] = useState("");
  const [sDate, setSDate] = useState(new Date().toISOString().slice(0, 10));
  const [sTime, setSTime] = useState("06:30 PM");
  const [sFormat, setSFormat] = useState("2D · 4K Atmos");
  const [sBase, setSBase] = useState(140);
  const [sGold, setSGold] = useState(180);
  const [sRecliner, setSRecliner] = useState(240);

  // Offer form
  const [oCode, setOCode] = useState("");
  const [oTitle, setOTitle] = useState("");
  const [oDesc, setODesc] = useState("");
  const [oType, setOType] = useState<"FLAT" | "PERCENT">("FLAT");
  const [oValue, setOValue] = useState(50);
  const [oMin, setOMin] = useState(300);

  async function refreshAll() {
    const [ov, mv, th, sh, of, bk, us] = await Promise.all([
      fetch("/api/admin/overview").then((r) => r.json()),
      fetch("/api/admin/movies").then((r) => r.json()),
      fetch("/api/admin/theatres").then((r) => r.json()),
      fetch("/api/admin/showtimes").then((r) => r.json()),
      fetch("/api/admin/offers").then((r) => r.json()),
      fetch(`/api/admin/bookings?q=${encodeURIComponent(bookingSearch)}`).then((r) => r.json()),
      fetch("/api/admin/users").then((r) => r.json()),
    ]);
    setMetrics(ov.metrics || null);
    setGatewayMsg(ov.paymentGateway?.message || "");
    setMovies(mv.movies || []);
    setGroups(th.groups || []);
    setShowtimes(sh.showtimes || []);
    setOffers(of.offers || []);
    setBookings(bk.bookings || []);
    setTickets(bk.tickets || []);
    setUsers(us.users || []);

    if (!sMovieId && mv.movies?.[0]?.id) setSMovieId(mv.movies[0].id);
    if (!sScreenId && th.groups?.[0]?.screens?.[0]?.id) setSScreenId(th.groups[0].screens[0].id);
  }

  useEffect(() => {
    refreshAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function addMovie(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/movies", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: mTitle,
        language: mLang,
        genre: mGenre,
        certification: mCert,
        runtime_minutes: Number(mRuntime),
        release_date: mRelease,
        status: mStatus,
        director: mDirector || "TBA",
        synopsis: mSynopsis || "Official synopsis configurable in Admin CMS.",
        poster_url: mPoster || null,
        trailer_url: mTrailer || null,
        cast: [],
        is_featured: true,
        is_trending: true,
        is_recommended: true,
      }),
    });
    if (res.ok) {
      setMTitle("");
      setMSynopsis("");
      setMPoster("");
      setMTrailer("");
      setNotice("Movie added.");
      await refreshAll();
    }
  }

  async function toggleMovieStatus(movie: Movie) {
    const nextStatus = movie.status === "NOW_SHOWING" ? "COMING_SOON" : "NOW_SHOWING";
    await fetch("/api/admin/movies", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: movie.id, status: nextStatus }),
    });
    await refreshAll();
  }

  async function deleteMovie(id: string) {
    await fetch(`/api/admin/movies?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    await refreshAll();
  }

  async function addShowtime(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/showtimes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        movie_id: sMovieId,
        screen_id: sScreenId,
        show_date: sDate,
        show_time: sTime,
        format: sFormat,
        base_price: Number(sBase),
        gold_price: Number(sGold),
        recliner_price: Number(sRecliner),
      }),
    });
    if (res.ok) {
      setNotice("Showtime scheduled.");
      await refreshAll();
    }
  }

  async function deleteShowtime(id: string) {
    await fetch(`/api/admin/showtimes?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    await refreshAll();
  }

  async function addOffer(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/offers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: oCode,
        title: oTitle,
        description: oDesc,
        discount_type: oType,
        discount_value: Number(oValue),
        min_amount: Number(oMin),
        max_discount: Number(oValue),
        valid_from: new Date().toISOString().slice(0, 10),
        valid_until: "2027-12-31",
        eligibility: "Online bookings on Karur Cinemas",
      }),
    });
    if (res.ok) {
      setOCode("");
      setOTitle("");
      setODesc("");
      setNotice("Offer created.");
      await refreshAll();
    }
  }

  async function updateTicketStatus(id: string, status: string) {
    await fetch("/api/admin/bookings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "ticket", id, status }),
    });
    await refreshAll();
  }

  async function cancelBookingByMgmt(id: string) {
    await fetch("/api/admin/bookings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "booking_cancel", id }),
    });
    await refreshAll();
  }

  const tabs: { key: TabKey; label: string; icon: typeof BarChart3 }[] = [
    { key: "overview", label: "Overview", icon: BarChart3 },
    { key: "movies", label: "Movies", icon: Film },
    { key: "theatres", label: "Theatres", icon: Building2 },
    { key: "showtimes", label: "Showtimes", icon: CalendarClock },
    { key: "bookings", label: "Bookings & Support", icon: Ticket },
    { key: "offers", label: "Offers", icon: Tag },
    { key: "users", label: "Users", icon: Users },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-cinema-gold inline-flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4" /> Protected Management Console
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-white">
            Karur Cinemas Admin
          </h1>
        </div>
        {notice && (
          <span className="rounded-lg bg-emerald-500/15 border border-emerald-500/30 px-3 py-1.5 text-xs text-emerald-300">
            {notice}
          </span>
        )}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
              tab === t.key
                ? "bg-cinema-gold text-black"
                : "border border-white/10 bg-cinema-charcoal text-cinema-muted hover:text-white"
            }`}
          >
            <t.icon className="h-4 w-4" />
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {tab === "overview" && metrics && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["Total Bookings / Holds", metrics.totalBookings],
              ["Today's Bookings", metrics.todayBookings],
              ["Confirmed Revenue", `₹${metrics.confirmedRevenue}`],
              ["Active Movies", metrics.totalMovies],
              ["Active Screens", metrics.totalScreens],
              ["Scheduled Showtimes", metrics.upcomingShows],
              ["Open Support Tickets", metrics.openTickets],
            ].map(([label, val]) => (
              <div key={String(label)} className="rounded-2xl border border-white/10 bg-cinema-charcoal p-5">
                <p className="text-xs text-cinema-muted">{label}</p>
                <p className="mt-2 font-display text-2xl font-extrabold text-white">{val}</p>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-cinema-gold/30 bg-cinema-gold/5 p-5 text-xs text-amber-100">
            <p className="font-bold text-cinema-gold">Payment Gateway Status</p>
            <p className="mt-1 leading-relaxed">{gatewayMsg}</p>
          </div>
        </div>
      )}

      {tab === "movies" && (
        <div className="grid gap-8 lg:grid-cols-12">
          <form onSubmit={addMovie} className="lg:col-span-4 rounded-2xl border border-white/10 bg-cinema-charcoal p-5 space-y-3">
            <h2 className="font-display text-base font-bold text-white inline-flex items-center gap-1.5">
              <Plus className="h-4 w-4 text-cinema-gold" /> Add Movie
            </h2>
            <input required value={mTitle} onChange={(e) => setMTitle(e.target.value)} placeholder="Movie Title" className="w-full rounded-xl border border-white/15 bg-cinema-black px-3 py-2 text-xs text-white" />
            <div className="grid grid-cols-2 gap-2">
              <input required value={mLang} onChange={(e) => setMLang(e.target.value)} placeholder="Language" className="rounded-xl border border-white/15 bg-cinema-black px-3 py-2 text-xs text-white" />
              <input required value={mGenre} onChange={(e) => setMGenre(e.target.value)} placeholder="Genre" className="rounded-xl border border-white/15 bg-cinema-black px-3 py-2 text-xs text-white" />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <input required value={mCert} onChange={(e) => setMCert(e.target.value)} placeholder="Cert (UA)" className="rounded-xl border border-white/15 bg-cinema-black px-3 py-2 text-xs text-white" />
              <input type="number" required value={mRuntime} onChange={(e) => setMRuntime(Number(e.target.value))} placeholder="Mins" className="rounded-xl border border-white/15 bg-cinema-black px-3 py-2 text-xs text-white" />
              <select value={mStatus} onChange={(e) => setMStatus(e.target.value as "NOW_SHOWING" | "COMING_SOON")} className="rounded-xl border border-white/15 bg-cinema-black px-2 py-2 text-xs text-white">
                <option value="NOW_SHOWING">Now Showing</option>
                <option value="COMING_SOON">Coming Soon</option>
              </select>
            </div>
            <input type="date" value={mRelease} onChange={(e) => setMRelease(e.target.value)} className="w-full rounded-xl border border-white/15 bg-cinema-black px-3 py-2 text-xs text-white" />
            <input value={mDirector} onChange={(e) => setMDirector(e.target.value)} placeholder="Director" className="w-full rounded-xl border border-white/15 bg-cinema-black px-3 py-2 text-xs text-white" />
            <input value={mPoster} onChange={(e) => setMPoster(e.target.value)} placeholder="Poster Image URL (optional)" className="w-full rounded-xl border border-white/15 bg-cinema-black px-3 py-2 text-xs text-white" />
            <input value={mTrailer} onChange={(e) => setMTrailer(e.target.value)} placeholder="Trailer Embed URL (optional)" className="w-full rounded-xl border border-white/15 bg-cinema-black px-3 py-2 text-xs text-white" />
            <textarea rows={3} value={mSynopsis} onChange={(e) => setMSynopsis(e.target.value)} placeholder="Synopsis" className="w-full rounded-xl border border-white/15 bg-cinema-black px-3 py-2 text-xs text-white" />
            <button type="submit" className="w-full rounded-xl bg-cinema-gold py-2.5 text-xs font-bold text-black">
              Save Movie
            </button>
          </form>

          <div className="lg:col-span-8 space-y-2.5">
            {movies.map((m) => (
              <div key={m.id} className="rounded-xl border border-white/10 bg-cinema-charcoal p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-bold text-sm text-white">{m.title}</p>
                  <p className="text-xs text-cinema-muted">
                    {m.language} · {m.genre} · {m.certification} · {m.runtime_minutes}m
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleMovieStatus(m)}
                    className="rounded-lg border border-cinema-gold/30 bg-cinema-gold/10 px-3 py-1.5 text-[11px] font-semibold text-cinema-gold"
                  >
                    {m.status}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteMovie(m.id)}
                    className="rounded-lg border border-white/10 p-1.5 text-cinema-muted hover:text-cinema-red"
                    aria-label={`Delete ${m.title}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "theatres" && (
        <div className="grid gap-5 md:grid-cols-2">
          {groups.map((g) => (
            <div key={g.id} className="rounded-2xl border border-white/10 bg-cinema-charcoal p-5 space-y-3">
              <h2 className="font-display text-lg font-bold text-white">{g.name}</h2>
              <p className="text-xs text-cinema-muted">{g.address} · {g.phone}</p>
              <div className="space-y-2">
                {g.screens?.map((s) => (
                  <div key={s.id} className="rounded-xl border border-white/10 bg-cinema-black/60 p-3 text-xs">
                    <p className="font-semibold text-white">{s.name}</p>
                    <p className="text-cinema-muted">{s.projection} · {s.sound} · {s.total_rows}×{s.seats_per_row} layout</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "showtimes" && (
        <div className="grid gap-8 lg:grid-cols-12">
          <form onSubmit={addShowtime} className="lg:col-span-4 rounded-2xl border border-white/10 bg-cinema-charcoal p-5 space-y-3">
            <h2 className="font-display text-base font-bold text-white">Schedule Showtime</h2>
            <select value={sMovieId} onChange={(e) => setSMovieId(e.target.value)} className="w-full rounded-xl border border-white/15 bg-cinema-black px-3 py-2 text-xs text-white">
              {movies.map((m) => (
                <option key={m.id} value={m.id}>{m.title}</option>
              ))}
            </select>
            <select value={sScreenId} onChange={(e) => setSScreenId(e.target.value)} className="w-full rounded-xl border border-white/15 bg-cinema-black px-3 py-2 text-xs text-white">
              {groups.flatMap((g) => g.screens || []).map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <input type="date" value={sDate} onChange={(e) => setSDate(e.target.value)} className="rounded-xl border border-white/15 bg-cinema-black px-3 py-2 text-xs text-white" />
              <input value={sTime} onChange={(e) => setSTime(e.target.value)} placeholder="06:30 PM" className="rounded-xl border border-white/15 bg-cinema-black px-3 py-2 text-xs text-white" />
            </div>
            <input value={sFormat} onChange={(e) => setSFormat(e.target.value)} placeholder="Format" className="w-full rounded-xl border border-white/15 bg-cinema-black px-3 py-2 text-xs text-white" />
            <div className="grid grid-cols-3 gap-2">
              <input type="number" value={sBase} onChange={(e) => setSBase(Number(e.target.value))} placeholder="Exec ₹" className="rounded-xl border border-white/15 bg-cinema-black px-3 py-2 text-xs text-white" />
              <input type="number" value={sGold} onChange={(e) => setSGold(Number(e.target.value))} placeholder="Gold ₹" className="rounded-xl border border-white/15 bg-cinema-black px-3 py-2 text-xs text-white" />
              <input type="number" value={sRecliner} onChange={(e) => setSRecliner(Number(e.target.value))} placeholder="Recliner ₹" className="rounded-xl border border-white/15 bg-cinema-black px-3 py-2 text-xs text-white" />
            </div>
            <button type="submit" className="w-full rounded-xl bg-cinema-gold py-2.5 text-xs font-bold text-black">
              Add Showtime
            </button>
          </form>

          <div className="lg:col-span-8 space-y-2 max-h-[540px] overflow-y-auto pr-1">
            {showtimes.slice(0, 40).map((st) => (
              <div key={st.id} className="rounded-xl border border-white/10 bg-cinema-charcoal p-3.5 flex items-center justify-between gap-3 text-xs">
                <div>
                  <p className="font-bold text-white">{st.movie_title} · {st.screen_name}</p>
                  <p className="text-cinema-muted">{st.show_date} · {st.show_time} · Exec ₹{st.base_price} / Gold ₹{st.gold_price} / Recliner ₹{st.recliner_price}</p>
                </div>
                <button type="button" onClick={() => deleteShowtime(st.id)} className="text-cinema-muted hover:text-cinema-red p-1">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "bookings" && (
        <div className="space-y-6">
          <div className="flex gap-2 max-w-md">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-cinema-muted" />
              <input
                value={bookingSearch}
                onChange={(e) => setBookingSearch(e.target.value)}
                placeholder="Search Booking ID, name, or mobile..."
                className="w-full rounded-xl border border-white/15 bg-cinema-charcoal py-2 pl-9 pr-3 text-xs text-white"
              />
            </div>
            <button type="button" onClick={refreshAll} className="rounded-xl bg-cinema-gold px-4 py-2 text-xs font-bold text-black">
              Search
            </button>
          </div>

          <div className="space-y-2.5">
            <h3 className="font-display text-sm font-bold text-white">Bookings & Seat Holds ({bookings.length})</h3>
            {bookings.length === 0 ? (
              <p className="text-xs text-cinema-muted">No bookings recorded yet.</p>
            ) : (
              bookings.map((b) => (
                <div key={String(b.id)} className="rounded-xl border border-white/10 bg-cinema-charcoal p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div>
                    <p className="font-mono font-bold text-cinema-gold">{String(b.booking_code)} · {String(b.status)}</p>
                    <p className="text-white">{String(b.movie_title)} · {String(b.screen_name)} ({String(b.show_date)} {String(b.show_time)})</p>
                    <p className="text-cinema-muted">{String(b.customer_name)} · {String(b.customer_mobile)} · Payment: {String(b.payment_status)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-white">₹{String(b.total_amount)}</span>
                    {b.status !== "CANCELLED_BY_MGMT" && (
                      <button
                        type="button"
                        onClick={() => cancelBookingByMgmt(String(b.id))}
                        className="rounded-lg border border-cinema-red/40 px-2.5 py-1 text-[11px] text-red-300 hover:bg-cinema-red/20"
                      >
                        Cancel Show / Release
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="space-y-2.5 pt-4 border-t border-white/10">
            <h3 className="font-display text-sm font-bold text-white">Support Inquiries ({tickets.length})</h3>
            {tickets.map((t) => (
              <div key={String(t.id)} className="rounded-xl border border-white/10 bg-cinema-charcoal p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div>
                  <p className="font-bold text-white">{String(t.category)} · {String(t.name)} ({String(t.mobile)})</p>
                  <p className="text-cinema-muted mt-1">{String(t.message)}</p>
                </div>
                <select
                  value={String(t.status)}
                  onChange={(e) => updateTicketStatus(String(t.id), e.target.value)}
                  className="rounded-lg border border-white/15 bg-cinema-black px-2.5 py-1.5 text-xs text-white"
                >
                  <option value="OPEN">OPEN</option>
                  <option value="IN_REVIEW">IN_REVIEW</option>
                  <option value="RESOLVED">RESOLVED</option>
                </select>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "offers" && (
        <div className="grid gap-8 lg:grid-cols-12">
          <form onSubmit={addOffer} className="lg:col-span-4 rounded-2xl border border-white/10 bg-cinema-charcoal p-5 space-y-3">
            <h2 className="font-display text-base font-bold text-white">Create Coupon</h2>
            <input required value={oCode} onChange={(e) => setOCode(e.target.value.toUpperCase())} placeholder="Code (e.g. KARUR100)" className="w-full rounded-xl border border-white/15 bg-cinema-black px-3 py-2 text-xs text-white" />
            <input required value={oTitle} onChange={(e) => setOTitle(e.target.value)} placeholder="Title" className="w-full rounded-xl border border-white/15 bg-cinema-black px-3 py-2 text-xs text-white" />
            <div className="grid grid-cols-3 gap-2">
              <select value={oType} onChange={(e) => setOType(e.target.value as "FLAT" | "PERCENT")} className="rounded-xl border border-white/15 bg-cinema-black px-2 py-2 text-xs text-white">
                <option value="FLAT">FLAT ₹</option>
                <option value="PERCENT">PERCENT %</option>
              </select>
              <input type="number" value={oValue} onChange={(e) => setOValue(Number(e.target.value))} placeholder="Value" className="rounded-xl border border-white/15 bg-cinema-black px-3 py-2 text-xs text-white" />
              <input type="number" value={oMin} onChange={(e) => setOMin(Number(e.target.value))} placeholder="Min ₹" className="rounded-xl border border-white/15 bg-cinema-black px-3 py-2 text-xs text-white" />
            </div>
            <textarea required rows={3} value={oDesc} onChange={(e) => setODesc(e.target.value)} placeholder="Description" className="w-full rounded-xl border border-white/15 bg-cinema-black px-3 py-2 text-xs text-white" />
            <button type="submit" className="w-full rounded-xl bg-cinema-gold py-2.5 text-xs font-bold text-black">
              Create Offer
            </button>
          </form>

          <div className="lg:col-span-8 space-y-2.5">
            {offers.map((o) => (
              <div key={o.id} className="rounded-xl border border-white/10 bg-cinema-charcoal p-4 flex items-center justify-between gap-3 text-xs">
                <div>
                  <p className="font-bold text-cinema-gold">{o.code} — {o.title}</p>
                  <p className="text-cinema-muted">{o.description}</p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await fetch(`/api/admin/offers?id=${encodeURIComponent(o.id)}`, { method: "DELETE" });
                    await refreshAll();
                  }}
                  className="text-cinema-muted hover:text-cinema-red p-1"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "users" && (
        <div className="space-y-2.5">
          {users.map((u) => (
            <div key={String(u.id)} className="rounded-xl border border-white/10 bg-cinema-charcoal p-4 flex items-center justify-between text-xs">
              <div>
                <p className="font-bold text-white">{String(u.name)} ({String(u.role)})</p>
                <p className="text-cinema-muted">{String(u.email)} · {String(u.mobile)}</p>
              </div>
              <span className="text-cinema-gold font-semibold">{String(u.booking_count)} bookings</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
