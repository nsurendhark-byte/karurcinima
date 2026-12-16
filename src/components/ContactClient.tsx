"use client";

import { useState } from "react";
import { CheckCircle2, Mail, MapPin, Navigation, Phone } from "lucide-react";
import type { TheatreGroup } from "@/lib/types";

export function ContactClient({ groups }: { groups: TheatreGroup[] }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [transactionId, setTransactionId] = useState("");
  const [category, setCategory] = useState("Money Deducted Without Ticket");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successId, setSuccessId] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    setSuccessId(null);

    const res = await fetch("/api/support", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, mobile, transactionId, category, message }),
    });
    const data = await res.json();
    setSubmitting(false);
    if (!res.ok) {
      setError(data.error || "Unable to submit support inquiry.");
      return;
    }
    setSuccessId(data.ticketId);
    setMessage("");
    setTransactionId("");
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-cinema-gold">Reach Us</p>
        <h1 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold text-white">
          Contact & Support
        </h1>
        <p className="mt-2 text-sm text-cinema-muted">
          Questions about a booking, transaction deduction, or theatre visit? Contact our Karur theatre offices or submit an inquiry below.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-6 space-y-4">
          {groups.map((g) => (
            <div key={g.id} className="rounded-2xl border border-white/10 bg-cinema-charcoal p-5 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <h2 className="font-display text-lg font-bold text-white">{g.name}</h2>
                <a
                  href={g.maps_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-cinema-gold hover:underline"
                >
                  <Navigation className="h-3.5 w-3.5" /> Directions
                </a>
              </div>
              <p className="flex items-start gap-2 text-xs text-cinema-muted">
                <MapPin className="h-4 w-4 shrink-0 text-cinema-gold mt-0.5" />
                <span>
                  {g.address}, {g.city} – {g.pincode} ({g.landmark})
                </span>
              </p>
              <p className="flex items-center gap-2 text-xs text-white/80">
                <Phone className="h-3.5 w-3.5 text-cinema-gold" />
                <span>{g.phone}</span>
              </p>
            </div>
          ))}

          <div className="rounded-2xl border border-white/10 bg-cinema-charcoal p-5 flex items-center gap-3 text-xs">
            <Mail className="h-5 w-5 text-cinema-gold" />
            <div>
              <p className="font-bold text-white">Privacy & Official Support Email</p>
              <a href="mailto:KarurCinemas@gmail.com" className="text-cinema-gold hover:underline">
                KarurCinemas@gmail.com
              </a>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <form onSubmit={handleSubmit} className="rounded-2xl border border-white/10 bg-cinema-charcoal p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-white">Submit Support Inquiry</h2>

            {error && (
              <div className="rounded-xl border border-cinema-red/40 bg-cinema-red/10 p-3 text-xs text-red-200">
                {error}
              </div>
            )}

            {successId && (
              <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs text-emerald-200 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>Inquiry logged (Ref: {successId}). Management will review it shortly.</span>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your Name"
                className="rounded-xl border border-white/15 bg-cinema-black px-3.5 py-2.5 text-xs text-white focus:border-cinema-gold focus:outline-none"
              />
              <input
                type="tel"
                required
                pattern="[6-9][0-9]{9}"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="10-Digit Mobile"
                className="rounded-xl border border-white/15 bg-cinema-black px-3.5 py-2.5 text-xs text-white focus:border-cinema-gold focus:outline-none"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address"
                className="rounded-xl border border-white/15 bg-cinema-black px-3.5 py-2.5 text-xs text-white focus:border-cinema-gold focus:outline-none"
              />
              <input
                type="text"
                value={transactionId}
                onChange={(e) => setTransactionId(e.target.value)}
                placeholder="Booking / Transaction ID (Optional)"
                className="rounded-xl border border-white/15 bg-cinema-black px-3.5 py-2.5 text-xs text-white focus:border-cinema-gold focus:outline-none"
              />
            </div>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-cinema-black px-3.5 py-2.5 text-xs text-white focus:border-cinema-gold focus:outline-none"
            >
              <option>Money Deducted Without Ticket</option>
              <option>Ticket Issue</option>
              <option>Show Cancellation / Refund Request</option>
              <option>General Theatre Inquiry</option>
            </select>

            <textarea
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Describe your query or transaction details..."
              className="w-full rounded-xl border border-white/15 bg-cinema-black px-3.5 py-2.5 text-xs text-white focus:border-cinema-gold focus:outline-none"
            />

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-cinema-gold py-3 text-sm font-bold text-black hover:bg-cinema-goldHover transition"
            >
              {submitting ? "Sending..." : "Submit Inquiry"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
