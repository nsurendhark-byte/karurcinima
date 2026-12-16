import Link from "next/link";
import { MapPin, Phone, Navigation, Monitor, Volume2, Info } from "lucide-react";
import { getAllTheatreGroups } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function CinemasPage() {
  const groups = await getAllTheatreGroups();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-widest text-cinema-gold">Karur Cines Associates</p>
        <h1 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold text-white">
          Theatres & Screens in Karur
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-cinema-muted">
          Four premier cinema groups spanning 8 screens across Karur, featuring 4K projection, RGB Laser Atmos, Dolby Atmos, and Harkness Screens.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {groups.map((group) => (
          <div
            key={group.id}
            className="rounded-2xl border border-white/10 bg-cinema-charcoal p-6 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-bold text-white">{group.name}</h2>
                  <p className="mt-1 flex items-start gap-1.5 text-xs text-cinema-muted">
                    <MapPin className="h-4 w-4 shrink-0 text-cinema-gold mt-0.5" />
                    <span>
                      {group.address}, {group.city} – {group.pincode} ({group.landmark})
                    </span>
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-cinema-muted">
                    <Phone className="h-3.5 w-3.5 text-cinema-gold" />
                    <span>{group.phone}</span>
                  </p>
                </div>
              </div>

              <p className="mt-4 text-xs leading-relaxed text-white/75">{group.description}</p>

              <div className="mt-5 space-y-2.5">
                {group.screens?.map((scr) => (
                  <div
                    key={scr.id}
                    className="rounded-xl border border-white/10 bg-cinema-black/60 p-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-display text-sm font-bold text-white">{scr.name}</p>
                      <span className="text-[11px] font-semibold text-cinema-gold">{scr.screen_type}</span>
                    </div>
                    <div className="mt-1.5 flex flex-wrap gap-3 text-[11px] text-cinema-muted">
                      <span className="inline-flex items-center gap-1">
                        <Monitor className="h-3.5 w-3.5 text-cinema-gold" />
                        {scr.projection}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Volume2 className="h-3.5 w-3.5 text-cinema-gold" />
                        {scr.sound}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
              <a
                href={group.maps_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-2 text-xs font-semibold text-white hover:border-cinema-gold/40 transition"
              >
                <Navigation className="h-3.5 w-3.5 text-cinema-gold" />
                <span>Google Maps Directions</span>
              </a>

              <Link
                href={`/cinemas/${group.slug}`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-cinema-gold px-4 py-2 text-xs font-bold text-black hover:bg-cinema-goldHover transition"
              >
                <Info className="h-3.5 w-3.5" />
                <span>Screens & Showtimes</span>
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
