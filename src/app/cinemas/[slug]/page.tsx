import Link from "next/link";
import { notFound } from "next/navigation";
import { MapPin, Navigation, Phone, Camera, CheckCircle2, Ticket } from "lucide-react";
import { getShowtimes, getTheatreGroupBySlug } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function CinemaDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const group = await getTheatreGroupBySlug(slug);
  if (!group) notFound();

  const showtimes = await getShowtimes({ groupId: group.id });

  // Group showtimes by screen -> movie
  const byScreen = new Map<string, typeof showtimes>();
  for (const st of showtimes) {
    const arr = byScreen.get(st.screen_id) || [];
    arr.push(st);
    byScreen.set(st.screen_id, arr);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
      <div className="rounded-3xl border border-white/10 bg-cinema-charcoal p-6 sm:p-8">
        <div className="grid gap-8 lg:grid-cols-12 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-block rounded-full border border-cinema-gold/30 bg-cinema-gold/10 px-3 py-1 text-xs font-semibold text-cinema-gold">
              Karur Cinemas Complex
            </span>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
              {group.name}
            </h1>
            <p className="text-sm leading-relaxed text-white/80">{group.description}</p>

            <div className="space-y-2 text-xs text-cinema-muted pt-1">
              <p className="flex items-start gap-2">
                <MapPin className="h-4 w-4 shrink-0 text-cinema-gold mt-0.5" />
                <span>
                  {group.address}, {group.city} – {group.pincode} · {group.landmark}
                </span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-cinema-gold" />
                <span>{group.phone}</span>
              </p>
            </div>

            <div className="pt-2 flex flex-wrap gap-3">
              <a
                href={group.maps_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-cinema-gold px-5 py-2.5 text-xs font-bold text-black hover:bg-cinema-goldHover transition"
              >
                <Navigation className="h-4 w-4" />
                <span>Open in Google Maps</span>
              </a>
              <Link
                href="/showtimes"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-5 py-2.5 text-xs font-semibold text-white hover:border-cinema-gold/40 transition"
              >
                <span>All Karur Showtimes</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            {group.photo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={group.photo_url}
                alt={group.name}
                className="aspect-video w-full rounded-2xl object-cover border border-white/10"
              />
            ) : (
              <div className="aspect-video rounded-2xl border border-dashed border-white/15 bg-cinema-black/60 p-6 flex flex-col items-center justify-center text-center">
                <Camera className="h-8 w-8 text-cinema-gold mb-2" />
                <p className="text-xs font-semibold text-white">Verified Theatre Photo Slot</p>
                <p className="mt-1 text-[11px] text-cinema-muted max-w-xs">
                  Only verified photographs uploaded via Admin → Theatres are displayed here (stock/invented photos are intentionally excluded).
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Screens & Schedules */}
      <div className="space-y-6">
        <h2 className="font-display text-2xl font-extrabold text-white">
          Auditoriums & Live Schedule
        </h2>

        {group.screens?.map((scr) => {
          const slots = byScreen.get(scr.id) || [];
          return (
            <div key={scr.id} className="rounded-2xl border border-white/10 bg-cinema-charcoal p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
                <div>
                  <h3 className="font-display text-xl font-bold text-white">{scr.name}</h3>
                  <p className="mt-1 text-xs text-cinema-gold">
                    {scr.projection} · {scr.sound} · {scr.screen_type}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {scr.facilities.map((fac) => (
                    <span
                      key={fac}
                      className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-cinema-black px-2.5 py-1 text-[11px] text-cinema-muted"
                    >
                      <CheckCircle2 className="h-3 w-3 text-cinema-gold" />
                      {fac}
                    </span>
                  ))}
                </div>
              </div>

              {slots.length === 0 ? (
                <p className="text-xs text-cinema-muted">
                  No showtimes currently scheduled for this screen. Configure showtimes in Admin → Showtimes.
                </p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {slots.slice(0, 8).map((slot) => (
                    <Link
                      key={slot.id}
                      href={`/book/${slot.id}`}
                      className="group rounded-xl border border-white/10 bg-cinema-black/60 p-3.5 hover:border-cinema-gold transition"
                    >
                      <div className="flex items-center justify-between text-xs text-cinema-muted">
                        <span>{slot.show_date}</span>
                        <span className="font-semibold text-cinema-gold">{slot.show_time}</span>
                      </div>
                      <p className="mt-1.5 font-display text-sm font-bold text-white group-hover:text-cinema-gold">
                        {slot.movie_title}
                      </p>
                      <div className="mt-2 flex items-center justify-between text-[11px] text-cinema-muted">
                        <span>{slot.format}</span>
                        <span className="inline-flex items-center gap-1 font-semibold text-white">
                          <Ticket className="h-3 w-3 text-cinema-gold" />
                          ₹{slot.base_price}+
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
