"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  MapPin,
  Search,
  User,
  Menu,
  X,
  Ticket,
  ShieldCheck,
  LogOut,
  Film,
} from "lucide-react";
import { BrandMark } from "./BrandMark";
import type { SessionUser } from "@/lib/auth";
import type { Movie } from "@/lib/types";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/movies", label: "Movies" },
  { href: "/cinemas", label: "Cinemas" },
  { href: "/showtimes", label: "Showtimes" },
  { href: "/offers", label: "Offers" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

export function Navbar({ initialUser }: { initialUser: SessionUser | null }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(initialUser);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Movie[]>([]);

  useEffect(() => {
    setUser(initialUser);
  }, [initialUser]);

  useEffect(() => {
    setMobileOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!searchOpen) return;
    const handle = setTimeout(async () => {
      const res = await fetch(`/api/movies?q=${encodeURIComponent(searchQuery)}`);
      if (res.ok) {
        const data = await res.json();
        setSearchResults((data.movies || []).slice(0, 6));
      }
    }, 180);
    return () => clearTimeout(handle);
  }, [searchQuery, searchOpen]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    router.push("/");
    router.refresh();
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-white/10 bg-cinema-black/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-6">
            <Link href="/" className="shrink-0" aria-label="Karur Cinemas Home">
              <BrandMark />
            </Link>

            <div className="hidden xl:flex items-center gap-1.5 rounded-full border border-white/10 bg-cinema-charcoal px-3 py-1.5 text-xs text-cinema-muted">
              <MapPin className="h-3.5 w-3.5 text-cinema-gold" />
              <span className="font-medium text-white">Karur, TN</span>
            </div>
          </div>

          <nav className="hidden lg:flex items-center gap-1">
            {NAV_LINKS.map((link) => {
              const active = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    active
                      ? "bg-white/10 text-cinema-gold"
                      : "text-cinema-muted hover:bg-white/5 hover:text-white"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-cinema-charcoal px-3 py-2 text-sm text-cinema-muted hover:border-cinema-gold/40 hover:text-white transition"
              aria-label="Search movies"
            >
              <Search className="h-4 w-4" />
              <span className="hidden sm:inline text-xs">Search</span>
            </button>

            {user ? (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  href="/bookings"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-cinema-charcoal px-3 py-2 text-xs font-medium text-white hover:border-cinema-gold/40 transition"
                >
                  <Ticket className="h-3.5 w-3.5 text-cinema-gold" />
                  <span>My Bookings</span>
                </Link>
                {user.role === "admin" && (
                  <Link
                    href="/admin"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-cinema-gold/40 bg-cinema-gold/10 px-3 py-2 text-xs font-semibold text-cinema-gold hover:bg-cinema-gold/20 transition"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>Admin</span>
                  </Link>
                )}
                <Link
                  href="/profile"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-2 text-xs font-medium text-white hover:bg-white/15 transition"
                >
                  <User className="h-3.5 w-3.5 text-cinema-gold" />
                  <span className="max-w-[90px] truncate">{user.name.split(" ")[0]}</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  title="Log out"
                  className="rounded-lg border border-white/10 p-2 text-cinema-muted hover:text-cinema-red transition"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="hidden sm:inline-flex items-center gap-2 rounded-lg bg-cinema-gold px-4 py-2 text-xs font-bold uppercase tracking-wider text-black hover:bg-cinema-goldHover transition"
              >
                <User className="h-3.5 w-3.5" />
                <span>Sign In</span>
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="lg:hidden rounded-lg border border-white/10 p-2 text-white"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="lg:hidden border-t border-white/10 bg-cinema-charcoal px-4 py-4 space-y-2">
            <div className="flex items-center gap-2 text-xs text-cinema-muted pb-2 border-b border-white/10">
              <MapPin className="h-3.5 w-3.5 text-cinema-gold" />
              <span>Karur, Tamil Nadu · 4 Theatre Complexes</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="rounded-lg bg-white/5 px-3 py-2.5 text-sm font-medium text-white hover:bg-white/10"
                >
                  {link.label}
                </Link>
              ))}
            </div>
            <div className="pt-2 border-t border-white/10 flex flex-wrap gap-2">
              {user ? (
                <>
                  <Link href="/bookings" className="rounded-lg bg-white/10 px-3 py-2 text-xs font-medium text-white">
                    My Bookings
                  </Link>
                  <Link href="/profile" className="rounded-lg bg-white/10 px-3 py-2 text-xs font-medium text-white">
                    Profile
                  </Link>
                  {user.role === "admin" && (
                    <Link href="/admin" className="rounded-lg bg-cinema-gold/20 px-3 py-2 text-xs font-semibold text-cinema-gold">
                      Admin Dashboard
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="rounded-lg bg-cinema-red/20 px-3 py-2 text-xs font-semibold text-cinema-red"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <Link
                  href="/login"
                  className="w-full text-center rounded-lg bg-cinema-gold px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-black"
                >
                  Sign In / Register
                </Link>
              )}
            </div>
          </div>
        )}
      </header>

      {searchOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/80 backdrop-blur-sm p-4 pt-20"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-xl rounded-2xl border border-white/15 bg-cinema-charcoal p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-white/10 pb-3">
              <Search className="h-5 w-5 text-cinema-gold" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search movies by title, genre, or language..."
                className="w-full bg-transparent text-sm text-white placeholder-cinema-muted focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="rounded-md p-1 text-cinema-muted hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-3 space-y-1.5 max-h-80 overflow-y-auto">
              {searchResults.length === 0 ? (
                <p className="py-6 text-center text-sm text-cinema-muted">No matching movies found.</p>
              ) : (
                searchResults.map((m) => (
                  <Link
                    key={m.id}
                    href={`/movies/${m.slug}`}
                    className="flex items-center justify-between rounded-xl px-3 py-2.5 hover:bg-white/5 transition"
                  >
                    <div className="flex items-center gap-3">
                      <Film className="h-4 w-4 text-cinema-gold" />
                      <div>
                        <p className="text-sm font-semibold text-white">{m.title}</p>
                        <p className="text-xs text-cinema-muted">
                          {m.language} · {m.genre} · {m.certification}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-cinema-gold">
                      {m.status === "COMING_SOON" ? "Coming Soon" : "Book →"}
                    </span>
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
