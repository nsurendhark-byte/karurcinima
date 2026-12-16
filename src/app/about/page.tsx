import Link from "next/link";
import { Armchair, Film, Monitor, ShieldCheck, Volume2 } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <div className="space-y-4">
        <p className="text-xs font-bold uppercase tracking-widest text-cinema-gold">Karur Cines Associates</p>
        <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-white">
          About Karur Cinemas
        </h1>
        <p className="text-base leading-relaxed text-white/80">
          Karur Cinemas serves as the unified online cinema discovery and booking hub for Karur&apos;s premier movie theatres—bringing together Ajantha Ellora, Thinnappa Theatres, Kalaiarangam Kavithalaya, and Amutha Ponamutha under one destination.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        {[
          {
            icon: Monitor,
            title: "4K & RGB Laser Projection",
            desc: "High-luminance 4K digital projection across our complexes, plus RGB Laser cinema at Thinnappa Screen 2.",
          },
          {
            icon: Volume2,
            title: "Dolby Atmos Audio",
            desc: "Immersive spatial sound calibrated across Ajantha, Ellora, Thinnappa Screens 1 & 2, Kalaiarangam, Amutha, and Ponamutha.",
          },
          {
            icon: Film,
            title: "Harkness Cinema Screens",
            desc: "Uniform screen brightness and vivid color accuracy paired with full auditorium air-conditioning.",
          },
          {
            icon: Armchair,
            title: "Kiosk & Digital Entry",
            desc: "Luxury seating tiers paired with self-service kiosk ticketing and digital counter scanning.",
          },
        ].map((item) => (
          <div key={item.title} className="rounded-2xl border border-white/10 bg-cinema-charcoal p-6">
            <item.icon className="h-6 w-6 text-cinema-gold mb-3" />
            <h2 className="font-display text-lg font-bold text-white">{item.title}</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-cinema-muted">{item.desc}</p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-cinema-gold/30 bg-cinema-gold/5 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <ShieldCheck className="h-6 w-6 shrink-0 text-cinema-gold mt-0.5" />
          <div className="text-xs leading-relaxed text-white/85">
            <p className="font-bold text-cinema-gold">Official Booking Portal Notice</p>
            <p className="mt-1">
              https://www.karurcinemas.com/ is Karur Cinemas&apos; authorized online ticket-booking source. Always verify your booking status in My Bookings or directly at the box office.
            </p>
          </div>
        </div>
        <Link
          href="/cinemas"
          className="shrink-0 rounded-xl bg-cinema-gold px-5 py-2.5 text-xs font-bold text-black hover:bg-cinema-goldHover"
        >
          Explore Cinemas
        </Link>
      </div>
    </div>
  );
}
