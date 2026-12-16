"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, mobile, password }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error || "Registration failed.");
      return;
    }
    router.push("/bookings");
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-2xl border border-white/10 bg-cinema-charcoal p-6 sm:p-8 space-y-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-cinema-gold">Join Karur Cinemas</p>
          <h1 className="mt-1 font-display text-2xl font-extrabold text-white">Create Account</h1>
          <p className="mt-1 text-xs text-cinema-muted">
            Save favourite movies, manage ticket bookings, and view QR passes.
          </p>
        </div>

        {error && (
          <div className="rounded-xl border border-cinema-red/40 bg-cinema-red/10 p-3 text-xs text-red-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-cinema-muted">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-cinema-black px-3.5 py-2.5 text-sm text-white focus:border-cinema-gold focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-cinema-muted">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-cinema-black px-3.5 py-2.5 text-sm text-white focus:border-cinema-gold focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-cinema-muted">10-Digit Mobile Number</label>
            <input
              type="tel"
              required
              pattern="[6-9][0-9]{9}"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              placeholder="9876543210"
              className="w-full rounded-xl border border-white/15 bg-cinema-black px-3.5 py-2.5 text-sm text-white focus:border-cinema-gold focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-cinema-muted">Password (min 6 characters)</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-cinema-black px-3.5 py-2.5 text-sm text-white focus:border-cinema-gold focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-cinema-gold py-3 text-sm font-bold text-black hover:bg-cinema-goldHover disabled:opacity-50 transition"
          >
            {loading ? "Creating Account..." : "Register"}
          </button>
        </form>

        <p className="text-center text-xs text-cinema-muted">
          Already registered?{" "}
          <Link href="/login" className="font-semibold text-cinema-gold hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
