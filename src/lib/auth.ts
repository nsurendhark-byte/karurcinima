import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { cookies } from "next/headers";
import { getDb } from "./db";

const SESSION_COOKIE = "kc_session";
const SECRET_FILE = path.join(process.cwd(), "data", ".session-secret");

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  mobile: string;
  role: "customer" | "admin";
  mobile_verified: number;
}

declare global {
  // eslint-disable-next-line no-var
  var __karurEphemeralSecret: string | undefined;
}

function getSecret(): string {
  if (process.env.AUTH_SECRET && process.env.AUTH_SECRET.length >= 16) {
    return process.env.AUTH_SECRET;
  }
  if (process.env.VERCEL === "1" || process.env.NODE_ENV === "production") {
    if (!global.__karurEphemeralSecret) {
      // Fallback only if AUTH_SECRET was omitted; warn clearly in server logs.
      console.warn(
        "[Karur Cinemas] AUTH_SECRET is not set. Configure a 32+ character AUTH_SECRET environment variable for persistent sessions across deployments."
      );
      global.__karurEphemeralSecret = crypto.randomBytes(32).toString("hex");
    }
    return global.__karurEphemeralSecret;
  }
  const dir = path.dirname(SECRET_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (fs.existsSync(SECRET_FILE)) {
    return fs.readFileSync(SECRET_FILE, "utf8").trim();
  }
  const generated = crypto.randomBytes(32).toString("hex");
  fs.writeFileSync(SECRET_FILE, generated, { mode: 0o600 });
  return generated;
}

export function signSessionToken(payload: { userId: string; role: string; exp: number }): string {
  const data = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto.createHmac("sha256", getSecret()).update(data).digest("base64url");
  return `${data}.${sig}`;
}

export function verifySessionToken(token: string): { userId: string; role: string; exp: number } | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  const expected = crypto.createHmac("sha256", getSecret()).update(data).digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(data, "base64url").toString("utf8"));
    if (!parsed?.userId || !parsed?.exp || Date.now() > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function setSessionCookie(userId: string, role: "customer" | "admin") {
  const exp = Date.now() + 7 * 24 * 60 * 60 * 1000;
  const token = signSessionToken({ userId, role, exp });
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 7 * 24 * 60 * 60,
  });
}

export async function clearSessionCookie() {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const verified = verifySessionToken(token);
  if (!verified) return null;

  const db = await getDb();
  const user = await db.queryOne<SessionUser>(
    "SELECT id, name, email, mobile, role, mobile_verified FROM users WHERE id = ?",
    [verified.userId]
  );
  return user ?? null;
}

export async function requireAdmin(): Promise<SessionUser | null> {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") return null;
  return user;
}
