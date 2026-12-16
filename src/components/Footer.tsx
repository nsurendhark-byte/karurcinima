import Link from "next/link";
import { BrandMark } from "./BrandMark";
import { ExternalLink, Mail, MapPin, ShieldAlert } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#050608] text-sm text-cinema-muted">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-xl border border-cinema-gold/25 bg-cinema-gold/5 p-4">
          <div className="flex items-start gap-3">
            <ShieldAlert className="h-5 w-5 shrink-0 text-cinema-gold mt-0.5" />
            <p className="text-xs leading-relaxed text-white/90">
              <strong className="text-cinema-gold">Official Booking Notice:</strong>{" "}
              <a
                href="https://www.karurcinemas.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-cinema-gold"
              >
                karurcinemas.com
              </a>{" "}
              is Karur Cinemas&apos; authorized online ticket-booking source. Payment verification on this platform requires configured live gateway credentials and never simulates confirmed tickets.
            </p>
          </div>
          <a
            href="https://www.karurcinemas.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-cinema-gold/40 px-3 py-1.5 text-xs font-semibold text-cinema-gold hover:bg-cinema-gold hover:text-black transition"
          >
            <span>Official Portal</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <BrandMark />
            <p className="text-xs leading-relaxed">
              Unified cinema discovery and ticket booking across Karur&apos;s premier 4K Dolby Atmos, RGB Laser, and Harkness Screen auditoriums.
            </p>
            <div className="flex items-center gap-2 text-xs text-white/80">
              <Mail className="h-4 w-4 text-cinema-gold" />
              <a href="mailto:KarurCinemas@gmail.com" className="hover:text-cinema-gold">
                KarurCinemas@gmail.com
              </a>
            </div>
          </div>

          <div>
            <h4 className="mb-4 text-xs font-bold uppercase tracking-widest text-white">Explore</h4>
            <ul className="space-y-2.5 text-xs">
              <li><Link href="/movies" className="hover:text-cinema-gold">Now Showing & Coming Soon</Link></li>
              <li><Link href="/cinemas" className="hover:text-cinema-gold">All 4 Theatre Groups (8 Screens)</Link></li>
              <li><Link href="/showtimes" className="hover:text-cinema-gold">Showtimes Matrix</Link></li>
              <li><Link href="/offers" className="hover:text-cinema-gold">Offers & Promo Codes</Link></li>
              <li><Link href="/bookings" className="hover:text-cinema-gold">My Bookings & Tickets</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-xs font-bold uppercase tracking-widest text-white">Theatres in Karur</h4>
            <ul className="space-y-2.5 text-xs">
              <li className="flex items-start gap-2">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-cinema-gold mt-0.5" />
                <Link href="/cinemas/ajantha-ellora" className="hover:text-white">
                  Ajantha Ellora · Coimbatore Rd
                </Link>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-cinema-gold mt-0.5" />
                <Link href="/cinemas/thinnappa-theatres" className="hover:text-white">
                  Thinnappa Theatres · Aarthi Complex
                </Link>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-cinema-gold mt-0.5" />
                <Link href="/cinemas/kalaiarangam-kavithalaya" className="hover:text-white">
                  Kalaiarangam Kavithalaya · Rathinam Salai
                </Link>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-cinema-gold mt-0.5" />
                <Link href="/cinemas/amutha-ponamutha" className="hover:text-white">
                  Amutha Ponamutha · Neelimedu
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-xs font-bold uppercase tracking-widest text-white">Policies & Support</h4>
            <ul className="space-y-2.5 text-xs">
              <li><Link href="/about" className="hover:text-cinema-gold">About Karur Cinemas</Link></li>
              <li><Link href="/contact" className="hover:text-cinema-gold">Reach Us / Support</Link></li>
              <li><Link href="/policies" className="hover:text-cinema-gold">Terms & Child Ticket Rules</Link></li>
              <li><Link href="/policies#cancellation" className="hover:text-cinema-gold">Cancellation & Refund Policy</Link></li>
              <li><Link href="/policies#privacy" className="hover:text-cinema-gold">Privacy Policy</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs">
          <p>© {new Date().getFullYear()} Karur Cinemas (Karur Cines Associates). Karur, Tamil Nadu – 639001.</p>
          <p>Children above 3 years require a full ticket · All box-office & online sales are final unless show is cancelled.</p>
        </div>
      </div>
    </footer>
  );
}
