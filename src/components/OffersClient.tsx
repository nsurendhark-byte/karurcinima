"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, Copy, Tag } from "lucide-react";
import type { Offer } from "@/lib/types";

export function OffersClient({ offers }: { offers: Offer[] }) {
  const [copied, setCopied] = useState<string | null>(null);

  function copyCode(code: string) {
    navigator.clipboard?.writeText(code);
    setCopied(code);
    setTimeout(() => setCopied(null), 1800);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-cinema-gold">Promotions</p>
        <h1 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold text-white">
          Offers & Promo Codes
        </h1>
        <p className="mt-2 text-sm text-cinema-muted">
          Apply any active promo code at checkout during seat booking.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        {offers.map((offer) => (
          <div
            key={offer.id}
            className="rounded-2xl border border-white/10 bg-cinema-charcoal p-6 flex flex-col justify-between space-y-5"
          >
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-lg bg-cinema-gold/15 border border-cinema-gold/30 px-3 py-1 text-xs font-bold text-cinema-gold">
                <Tag className="h-3.5 w-3.5" />
                <span>{offer.code}</span>
              </div>
              <h2 className="mt-4 font-display text-lg font-bold text-white">{offer.title}</h2>
              <p className="mt-2 text-xs leading-relaxed text-cinema-muted">{offer.description}</p>
              <div className="mt-4 space-y-1 text-[11px] text-white/75 border-t border-white/10 pt-3">
                <p>Minimum Subtotal: ₹{offer.min_amount}</p>
                <p>Valid Until: {offer.valid_until}</p>
                <p>{offer.eligibility}</p>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => copyCode(offer.code)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-cinema-gold/40 bg-cinema-gold/10 py-2.5 text-xs font-bold text-cinema-gold hover:bg-cinema-gold hover:text-black transition"
              >
                {copied === offer.code ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied === offer.code ? "Copied!" : "Copy Code"}</span>
              </button>
              <Link
                href="/showtimes"
                className="rounded-xl bg-white/10 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/20"
              >
                Book
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
