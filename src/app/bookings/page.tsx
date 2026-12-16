"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { QrCode, Ticket, Calendar, MapPin, ShieldAlert } from "lucide-react";

interface BookingRow {
  id: string;
  booking_code: string;
  movie_title: string;
  movie_slug: string;
  movie_language: string;
  movie_certification: string;
  screen_name: string;
  group_name: string;
  group_address: string;
  show_date: string;
  show_time: string;
  format: string;
  seats_json: string;
  total_amount: number;
  status: string;
  payment_status: string;
  hold_expires_at: string | null;
  created_at: string;
}

export default function BookingsPage() {
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [unauth, setUnauth] = useState(false);
  const [qrModal, setQrModal] = useState<{ code: string; url: string } | null>(null);

  useEffect(() => {
    fetch("/api/bookings")
      .then(async (r) => {
        if (r.status === 401) {
          setUnauth(true);
          setLoading(false);
          return;
        }
        const data = await r.json();
        setBookings(data.bookings || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  async function openQr(id: string) {
    const res = await fetch(`/api/bookings/${id}/qr`);
    if (res.ok) {
      const data = await res.json();
      setQrModal({ code: data.bookingCode, url: data.qrDataUrl });
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <div className="h-48 animate-pulse rounded-2xl bg-cinema-charcoal border border-white/10" />
      </div>
    );
  }

  if (unauth) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center space-y-4">
        <Ticket className="mx-auto h-10 w-10 text-cinema-gold" />
        <h1 className="font-display text-2xl font-extrabold text-white">Sign In to View My Bookings</h1>
        <p className="text-sm text-cinema-muted">
          Log in with your registered Karur Cinemas account to see upcoming shows, reservation holds, and QR tickets.
        </p>
        <Link
          href="/login"
          className="inline-block rounded-xl bg-cinema-gold px-6 py-3 text-sm font-bold text-black hover:bg-cinema-goldHover"
        >
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-cinema-gold">Ticket Wallet</p>
        <h1 className="mt-1 font-display text-3xl font-extrabold text-white">My Bookings</h1>
      </div>

      {bookings.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-cinema-charcoal p-10 text-center space-y-3">
          <p className="text-sm text-cinema-muted">You do not have any bookings or seat holds yet.</p>
          <Link href="/movies" className="inline-block rounded-xl bg-cinema-gold px-5 py-2.5 text-xs font-bold text-black">
            Browse Movies
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => {
            let seatList: { label: string }[] = [];
            try {
              seatList = JSON.parse(b.seats_json);
            } catch {
              seatList = [];
            }

            const isConfirmed = b.status === "CONFIRMED";
            return (
              <div
                key={b.id}
                className="rounded-2xl border border-white/10 bg-cinema-charcoal p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-cinema-gold">{b.booking_code}</span>
                    <span
                      className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                        isConfirmed
                          ? "bg-emerald-500/20 text-emerald-300"
                          : b.status === "PENDING_PAYMENT"
                            ? "bg-amber-500/20 text-amber-300"
                            : "bg-white/10 text-cinema-muted"
                      }`}
                    >
                      {b.status}
                    </span>
                    <span className="text-[11px] text-cinema-muted">({b.payment_status})</span>
                  </div>

                  <Link href={`/movies/${b.movie_slug}`} className="block font-display text-lg font-bold text-white hover:text-cinema-gold">
                    {b.movie_title}
                  </Link>

                  <p className="text-xs text-cinema-muted flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-cinema-gold" />
                    <span>{b.group_name} · {b.screen_name}</span>
                  </p>
                  <p className="text-xs text-cinema-muted flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-cinema-gold" />
                    <span>{b.show_date} at {b.show_time} · Seats: {seatList.map((s) => s.label).join(", ")}</span>
                  </p>
                </div>

                <div className="flex flex-col sm:items-end gap-2">
                  <p className="font-display text-xl font-extrabold text-white">₹{b.total_amount}</p>
                  {isConfirmed ? (
                    <button
                      type="button"
                      onClick={() => openQr(b.id)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-cinema-gold px-4 py-2 text-xs font-bold text-black hover:bg-cinema-goldHover"
                    >
                      <QrCode className="h-4 w-4" />
                      <span>Show QR Ticket</span>
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] text-amber-200">
                      <ShieldAlert className="h-3.5 w-3.5" />
                      <span>QR issued only after gateway confirmation</span>
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {qrModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setQrModal(null)}
        >
          <div
            className="w-full max-w-xs rounded-2xl border border-white/15 bg-cinema-charcoal p-6 text-center space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="font-mono text-sm font-bold text-cinema-gold">{qrModal.code}</p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={qrModal.url} alt="Booking QR Code" className="mx-auto rounded-xl bg-white p-2" />
            <p className="text-xs text-cinema-muted">Present this QR pass at the theatre entry / kiosk.</p>
            <button
              type="button"
              onClick={() => setQrModal(null)}
              className="w-full rounded-xl border border-white/15 py-2 text-xs font-semibold text-white"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
