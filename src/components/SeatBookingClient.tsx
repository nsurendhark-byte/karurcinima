"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Lock,
  ShieldAlert,
  Tag,
  Ticket,
} from "lucide-react";
import type { SessionUser } from "@/lib/auth";
import type { SeatDefinition } from "@/lib/seats";
import type { ShowtimeWithContext } from "@/lib/types";

interface SeatWithState extends SeatDefinition {
  state: "AVAILABLE" | "HELD" | "CONFIRMED";
}

interface BookingResponse {
  booking: {
    id: string;
    booking_code: string;
    status: string;
    payment_status: string;
    hold_expires_at: string;
    totals: {
      subtotal: number;
      discountAmount: number;
      convenienceFee: number;
      taxAmount: number;
      totalAmount: number;
    };
  };
  paymentGateway: {
    configured: boolean;
    provider: string | null;
    message: string;
  };
}

export function SeatBookingClient({
  showtimeId,
  initialUser,
}: {
  showtimeId: string;
  initialUser: SessionUser | null;
}) {
  const [showtime, setShowtime] = useState<ShowtimeWithContext | null>(null);
  const [seats, setSeats] = useState<SeatWithState[]>([]);
  const [selectedLabels, setSelectedLabels] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [customerName, setCustomerName] = useState(initialUser?.name || "");
  const [customerEmail, setCustomerEmail] = useState(initialUser?.email || "");
  const [customerMobile, setCustomerMobile] = useState(initialUser?.mobile || "");

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [couponMessage, setCouponMessage] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [createdReservation, setCreatedReservation] = useState<BookingResponse | null>(null);
  const [gatewayNotice, setGatewayNotice] = useState<string | null>(null);

  async function loadSeats() {
    setLoading(true);
    setError("");
    const res = await fetch(`/api/showtimes/${showtimeId}/seats`);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Unable to load showtime seats.");
      setLoading(false);
      return;
    }
    const data = await res.json();
    setShowtime(data.showtime);
    setSeats(data.seats || []);
    setLoading(false);
  }

  useEffect(() => {
    loadSeats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showtimeId]);

  const rows = useMemo(() => {
    const map = new Map<string, SeatWithState[]>();
    for (const seat of seats) {
      const arr = map.get(seat.row) || [];
      arr.push(seat);
      map.set(seat.row, arr);
    }
    return Array.from(map.entries());
  }, [seats]);

  const selectedSeats = useMemo(
    () => seats.filter((s) => selectedLabels.includes(s.label)),
    [seats, selectedLabels]
  );

  const subtotal = useMemo(
    () => selectedSeats.reduce((sum, s) => sum + s.price, 0),
    [selectedSeats]
  );
  const convenienceFee = selectedSeats.length * 20;
  const taxAmount = Math.round(convenienceFee * 0.18);
  const totalAmount = Math.max(0, subtotal - discountAmount) + convenienceFee + taxAmount;

  function toggleSeat(seat: SeatWithState) {
    if (seat.state !== "AVAILABLE" || createdReservation) return;
    setError("");
    setSelectedLabels((prev) => {
      if (prev.includes(seat.label)) {
        return prev.filter((l) => l !== seat.label);
      }
      if (prev.length >= 10) {
        setError("You can select up to 10 seats per booking.");
        return prev;
      }
      return [...prev, seat.label];
    });
  }

  async function handleApplyCoupon() {
    if (!couponInput.trim() || subtotal <= 0) return;
    setCouponMessage("");
    const res = await fetch("/api/offers/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: couponInput.trim(), subtotal }),
    });
    const data = await res.json();
    if (!res.ok) {
      setAppliedCoupon(null);
      setDiscountAmount(0);
      setCouponMessage(data.error || "Invalid promo code.");
      return;
    }
    setAppliedCoupon(data.offer.code);
    setDiscountAmount(data.discountAmount);
    setCouponMessage(`Applied ${data.offer.code}: -₹${data.discountAmount}`);
  }

  async function handleProceedCheckout(e: React.FormEvent) {
    e.preventDefault();
    if (selectedSeats.length === 0) {
      setError("Select at least one seat to proceed.");
      return;
    }
    setSubmitting(true);
    setError("");
    setGatewayNotice(null);

    const holdRes = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        showtimeId,
        seatLabels: selectedLabels,
        customerName,
        customerEmail,
        customerMobile,
        couponCode: appliedCoupon,
      }),
    });
    const holdData = await holdRes.json();
    if (!holdRes.ok) {
      setError(holdData.error || "Could not lock selected seats.");
      setSubmitting(false);
      await loadSeats();
      return;
    }

    setCreatedReservation(holdData);

    const orderRes = await fetch(`/api/bookings/${holdData.booking.id}/payment-order`, {
      method: "POST",
    });
    const orderData = await orderRes.json();
    if (!orderRes.ok) {
      setGatewayNotice(orderData.error || holdData.paymentGateway.message);
    } else {
      setGatewayNotice(
        `Payment order ${orderData.orderId} initialized with ${orderData.provider.toUpperCase()}. Complete gateway checkout callback to verify payment.`
      );
    }

    setSubmitting(false);
    await loadSeats();
  }

  if (loading && !showtime) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="h-96 animate-pulse rounded-2xl border border-white/10 bg-cinema-charcoal" />
      </div>
    );
  }

  if (!showtime) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center space-y-4">
        <p className="text-lg font-bold text-white">{error || "Showtime not found."}</p>
        <Link href="/showtimes" className="inline-block rounded-xl bg-cinema-gold px-5 py-2.5 text-sm font-bold text-black">
          Back to Showtimes
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <Link
            href={`/movies/${showtime.movie_slug}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-cinema-gold hover:underline mb-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to {showtime.movie_title}</span>
          </Link>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
            {showtime.movie_title}{" "}
            <span className="text-sm font-semibold text-cinema-muted">
              ({showtime.movie_certification} · {showtime.movie_language})
            </span>
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-cinema-muted">
            {showtime.group_name} · <span className="text-white font-medium">{showtime.screen_name}</span> ·{" "}
            {showtime.show_date} at <span className="text-cinema-gold font-semibold">{showtime.show_time}</span>
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-cinema-charcoal px-4 py-2.5 text-xs text-cinema-muted">
          <p className="font-semibold text-white">{showtime.projection} · {showtime.sound}</p>
          <p>{showtime.screen_type}</p>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12 items-start">
        {/* Interactive Seat Map */}
        <div className="lg:col-span-8 rounded-2xl border border-white/10 bg-cinema-charcoal p-4 sm:p-6">
          <div className="mb-6 flex flex-wrap items-center justify-center gap-5 text-xs text-cinema-muted border-b border-white/10 pb-4">
            <span className="inline-flex items-center gap-2">
              <span className="h-4 w-4 rounded border border-white/30 bg-cinema-black" /> Available
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-4 w-4 rounded bg-cinema-gold" /> Selected
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-4 w-4 rounded bg-white/15 border border-white/10" /> Occupied / Held
            </span>
            {showtime.supports_couple_seats === 1 && (
              <span className="inline-flex items-center gap-2">
                <span className="h-4 w-7 rounded border border-cinema-red/60 bg-cinema-red/20" /> Couple Recliner
              </span>
            )}
          </div>

          {/* Screen Curve */}
          <div className="mb-8 flex flex-col items-center">
            <div className="h-2 w-3/4 max-w-md rounded-full bg-gradient-to-r from-transparent via-cinema-gold to-transparent shadow-[0_0_24px_rgba(245,184,46,0.55)]" />
            <p className="mt-2 text-[10px] font-bold uppercase tracking-[0.35em] text-cinema-muted">
              Screen This Way · {showtime.screen_type}
            </p>
          </div>

          {/* Seat Rows */}
          <div className="overflow-x-auto pb-4">
            <div className="min-w-[540px] space-y-2">
              {rows.map(([rowChar, rowSeats], rIdx) => {
                const prevRow = rIdx > 0 ? rows[rIdx - 1][1][0]?.category : null;
                const currentCat = rowSeats[0]?.category;
                const showTierBanner = currentCat && currentCat !== prevRow;

                return (
                  <div key={rowChar}>
                    {showTierBanner && (
                      <div className="my-3 flex items-center justify-between border-t border-white/10 pt-2 text-[11px] font-bold uppercase tracking-wider text-cinema-gold">
                        <span>{currentCat}</span>
                        <span>₹{rowSeats[0].price}</span>
                      </div>
                    )}

                    <div className="flex items-center justify-center gap-1.5">
                      <span className="w-6 text-center text-xs font-bold text-cinema-muted">{rowChar}</span>
                      <div className="flex items-center gap-1.5">
                        {rowSeats.map((seat) => {
                          const isSelected = selectedLabels.includes(seat.label);
                          const unavailable = seat.state !== "AVAILABLE";

                          return (
                            <div key={seat.label} className="flex items-center">
                              <button
                                type="button"
                                disabled={unavailable || Boolean(createdReservation)}
                                onClick={() => toggleSeat(seat)}
                                title={`${seat.label} · ${seat.category} · ₹${seat.price}`}
                                className={`${seat.isCouple ? "w-14" : "w-7"} h-7 rounded-md text-[10px] font-bold transition ${
                                  unavailable
                                    ? "bg-white/10 text-white/25 cursor-not-allowed border border-white/5"
                                    : isSelected
                                      ? "bg-cinema-gold text-black shadow-md shadow-cinema-gold/30 scale-105"
                                      : seat.isCouple
                                        ? "border border-cinema-red/50 bg-cinema-red/15 text-white hover:bg-cinema-red/30"
                                        : "border border-white/25 bg-cinema-black text-white/80 hover:border-cinema-gold hover:text-cinema-gold"
                                }`}
                              >
                                {seat.isCouple ? seat.label.replace(rowChar, "") : seat.number}
                              </button>
                              {seat.isAisleAfter && <span className="w-5" />}
                            </div>
                          );
                        })}
                      </div>
                      <span className="w-6 text-center text-xs font-bold text-cinema-muted">{rowChar}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <p className="mt-4 text-center text-[11px] text-cinema-muted">
            Policy reminder: Children above 3 years require a full ticket. Seats lock for 10 minutes once checkout begins.
          </p>
        </div>

        {/* Summary & Checkout Panel */}
        <div className="lg:col-span-4 space-y-4 lg:sticky lg:top-20">
          <div className="rounded-2xl border border-white/10 bg-cinema-charcoal p-5 space-y-5">
            <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
              <Ticket className="h-5 w-5 text-cinema-gold" />
              <span>Booking Summary</span>
            </h2>

            {error && (
              <div className="rounded-xl border border-cinema-red/40 bg-cinema-red/10 p-3 text-xs text-red-200 flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 text-cinema-red mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-2 border-b border-white/10 pb-4 text-xs">
              <div className="flex justify-between">
                <span className="text-cinema-muted">Selected Seats ({selectedSeats.length})</span>
                <span className="font-bold text-white text-right">
                  {selectedSeats.length > 0 ? selectedSeats.map((s) => s.label).join(", ") : "None"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-cinema-muted">Ticket Subtotal</span>
                <span className="text-white">₹{subtotal}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-cinema-muted">Convenience Fee (₹20/seat)</span>
                <span className="text-white">₹{convenienceFee}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-cinema-muted">GST (18% on fee)</span>
                <span className="text-white">₹{taxAmount}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-400 font-semibold">
                  <span>Promo ({appliedCoupon})</span>
                  <span>-₹{discountAmount}</span>
                </div>
              )}
              <div className="flex justify-between pt-2 border-t border-white/10 text-base font-extrabold text-cinema-gold">
                <span>Total Payable</span>
                <span>₹{totalAmount}</span>
              </div>
            </div>

            {!createdReservation ? (
              <form onSubmit={handleProceedCheckout} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[11px] font-semibold uppercase tracking-wider text-cinema-muted">
                    Promo Code
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      placeholder="e.g. KARUR50"
                      className="flex-1 rounded-xl border border-white/15 bg-cinema-black px-3 py-2 text-xs text-white placeholder-cinema-muted focus:border-cinema-gold focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleApplyCoupon}
                      className="inline-flex items-center gap-1 rounded-xl border border-cinema-gold/40 bg-cinema-gold/10 px-3 py-2 text-xs font-semibold text-cinema-gold hover:bg-cinema-gold hover:text-black transition"
                    >
                      <Tag className="h-3.5 w-3.5" />
                      <span>Apply</span>
                    </button>
                  </div>
                  {couponMessage && <p className="text-[11px] text-cinema-gold">{couponMessage}</p>}
                </div>

                <div className="space-y-2.5">
                  <label className="text-[11px] font-semibold uppercase tracking-wider text-cinema-muted">
                    Contact Details for Ticket
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Full Name"
                    className="w-full rounded-xl border border-white/15 bg-cinema-black px-3.5 py-2.5 text-xs text-white focus:border-cinema-gold focus:outline-none"
                  />
                  <input
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="Email Address"
                    className="w-full rounded-xl border border-white/15 bg-cinema-black px-3.5 py-2.5 text-xs text-white focus:border-cinema-gold focus:outline-none"
                  />
                  <input
                    type="tel"
                    required
                    pattern="[6-9][0-9]{9}"
                    value={customerMobile}
                    onChange={(e) => setCustomerMobile(e.target.value)}
                    placeholder="10-digit Mobile Number"
                    className="w-full rounded-xl border border-white/15 bg-cinema-black px-3.5 py-2.5 text-xs text-white focus:border-cinema-gold focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting || selectedSeats.length === 0}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-cinema-gold px-5 py-3.5 text-sm font-bold text-black hover:bg-cinema-goldHover disabled:opacity-40 transition"
                >
                  <Lock className="h-4 w-4" />
                  <span>{submitting ? "Holding Seats..." : `Reserve & Pay ₹${totalAmount}`}</span>
                </button>
              </form>
            ) : (
              <div className="space-y-4">
                <div className="rounded-xl border border-cinema-gold/40 bg-cinema-gold/10 p-4 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-cinema-gold">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Seat Hold Created: {createdReservation.booking.booking_code}</span>
                  </div>
                  <p className="text-[11px] text-white/85">
                    Status: <strong>{createdReservation.booking.status}</strong> · Hold expires at{" "}
                    {createdReservation.booking.hold_expires_at} UTC
                  </p>
                </div>

                {gatewayNotice && (
                  <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-100 space-y-2">
                    <div className="flex items-start gap-2">
                      <ShieldAlert className="h-4 w-4 shrink-0 text-cinema-gold mt-0.5" />
                      <p className="leading-relaxed">{gatewayNotice}</p>
                    </div>
                    <a
                      href="https://www.karurcinemas.com/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-bold text-cinema-gold underline"
                    >
                      <span>Open Official Karur Cinemas Booking Portal</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                )}

                <div className="flex gap-2">
                  <Link
                    href="/bookings"
                    className="flex-1 rounded-xl border border-white/15 py-2.5 text-center text-xs font-semibold text-white hover:border-cinema-gold"
                  >
                    View My Bookings
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setCreatedReservation(null);
                      setGatewayNotice(null);
                      setSelectedLabels([]);
                    }}
                    className="rounded-xl border border-white/15 px-3 py-2.5 text-xs text-cinema-muted hover:text-white"
                  >
                    New Selection
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
