"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CheckCircle2, User } from "lucide-react";

export default function ProfilePage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [role, setRole] = useState("customer");
  const [loading, setLoading] = useState(true);
  const [unauth, setUnauth] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/auth/me").then(async (r) => {
      if (!r.ok) {
        setUnauth(true);
        setLoading(false);
        return;
      }
      const data = await r.json();
      setName(data.user.name);
      setEmail(data.user.email);
      setMobile(data.user.mobile);
      setRole(data.user.role);
      setLoading(false);
    });
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaved(false);
    const res = await fetch("/api/auth/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, mobile }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Update failed.");
      return;
    }
    setSaved(true);
  }

  if (loading) return <div className="mx-auto max-w-2xl px-4 py-12 h-48 animate-pulse" />;

  if (unauth) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center space-y-4">
        <p className="text-lg font-bold text-white">Sign in to manage your profile</p>
        <Link href="/login" className="inline-block rounded-xl bg-cinema-gold px-5 py-2.5 text-xs font-bold text-black">
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cinema-gold/10 border border-cinema-gold/30 text-cinema-gold">
          <User className="h-6 w-6" />
        </div>
        <div>
          <h1 className="font-display text-2xl font-extrabold text-white">Account Settings</h1>
          <p className="text-xs text-cinema-muted uppercase tracking-wider">Role: {role}</p>
        </div>
      </div>

      <form onSubmit={handleSave} className="rounded-2xl border border-white/10 bg-cinema-charcoal p-6 space-y-4">
        {error && <p className="text-xs text-cinema-red">{error}</p>}
        {saved && (
          <p className="inline-flex items-center gap-1.5 text-xs text-emerald-400">
            <CheckCircle2 className="h-4 w-4" /> Profile updated.
          </p>
        )}

        <div>
          <label className="text-xs font-semibold text-cinema-muted">Full Name</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 w-full rounded-xl border border-white/15 bg-cinema-black px-3.5 py-2.5 text-sm text-white focus:border-cinema-gold focus:outline-none"
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-cinema-muted">Email Address</label>
          <input
            type="email"
            disabled
            value={email}
            className="mt-1 w-full rounded-xl border border-white/10 bg-cinema-black/50 px-3.5 py-2.5 text-sm text-cinema-muted"
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-cinema-muted">Mobile Number</label>
          <input
            type="tel"
            required
            pattern="[6-9][0-9]{9}"
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            className="mt-1 w-full rounded-xl border border-white/15 bg-cinema-black px-3.5 py-2.5 text-sm text-white focus:border-cinema-gold focus:outline-none"
          />
        </div>

        <button
          type="submit"
          className="rounded-xl bg-cinema-gold px-6 py-2.5 text-xs font-bold text-black hover:bg-cinema-goldHover transition"
        >
          Save Changes
        </button>
      </form>
    </div>
  );
}
