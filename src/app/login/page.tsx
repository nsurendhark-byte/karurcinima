"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Lock, Mail } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error || "Sign in failed.");
      return;
    }
    router.push(data.user.role === "admin" ? "/admin" : "/bookings");
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-2xl border border-white/10 bg-cinema-charcoal p-6 sm:p-8 space-y-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-cinema-gold">Karur Cinemas Account</p>
          <h1 className="mt-1 font-display text-2xl font-extrabold text-white">Sign In</h1>
          <p className="mt-1 text-xs text-cinema-muted">
            Access your tickets, booking history, and favourite movies.
          </p>
        </div>

        {error && (
          <div className="rounded-xl border border-cinema-red/40 bg-cinema-red/10 p-3 text-xs text-red-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-cinema-muted">Email</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3 h-4 w-4 text-cinema-muted" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-white/15 bg-cinema-black py-2.5 pl-10 pr-4 text-sm text-white focus:border-cinema-gold focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-cinema-muted">Password</label>
              <Link href="/forgot-password" className="text-xs text-cinema-gold hover:underline">
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3 h-4 w-4 text-cinema-muted" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-white/15 bg-cinema-black py-2.5 pl-10 pr-4 text-sm text-white focus:border-cinema-gold focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-cinema-gold py-3 text-sm font-bold text-black hover:bg-cinema-goldHover disabled:opacity-50 transition"
          >
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        <p className="text-center text-xs text-cinema-muted">
          New to Karur Cinemas?{" "}
          <Link href="/register" className="font-semibold text-cinema-gold hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
