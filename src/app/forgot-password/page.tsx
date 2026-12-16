"use client";

import Link from "next/link";
import { useState } from "react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    const res = await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error || "Unable to process request.");
      return;
    }
    setMessage(data.message);
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-2xl border border-white/10 bg-cinema-charcoal p-6 sm:p-8 space-y-5">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-white">Reset Password</h1>
          <p className="mt-1 text-xs text-cinema-muted">
            Enter your registered email address to request a password reset.
          </p>
        </div>

        {error && <div className="rounded-xl border border-cinema-red/40 bg-cinema-red/10 p-3 text-xs text-red-200">{error}</div>}
        {message && <div className="rounded-xl border border-cinema-gold/40 bg-cinema-gold/10 p-3 text-xs text-amber-100">{message}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-xl border border-white/15 bg-cinema-black px-3.5 py-2.5 text-sm text-white focus:border-cinema-gold focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-cinema-gold py-3 text-sm font-bold text-black hover:bg-cinema-goldHover transition"
          >
            {loading ? "Submitting..." : "Request Reset"}
          </button>
        </form>

        <Link href="/login" className="block text-center text-xs text-cinema-gold hover:underline">
          Back to Sign In
        </Link>
      </div>
    </div>
  );
}
