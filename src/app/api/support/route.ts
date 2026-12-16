import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";

const ticketSchema = z.object({
  name: z.string().trim().min(2),
  email: z.string().trim().email(),
  mobile: z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"),
  transactionId: z.string().trim().optional().nullable(),
  category: z.string().trim().min(2),
  message: z.string().trim().min(10, "Please provide at least 10 characters describing your issue."),
});

export async function POST(req: Request) {
  const body = await req.json();
  const parsed = ticketSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid support request" }, { status: 400 });
  }

  const db = await getDb();
  const id = `sup-${crypto.randomUUID()}`;
  await db.execute(
    "INSERT INTO support_tickets (id, name, email, mobile, transaction_id, category, message, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    [
      id,
      parsed.data.name,
      parsed.data.email.toLowerCase(),
      parsed.data.mobile,
      parsed.data.transactionId || null,
      parsed.data.category,
      parsed.data.message,
      new Date().toISOString(),
    ]
  );

  return NextResponse.json({
    ok: true,
    ticketId: id,
    message: "Your inquiry has been logged for Karur Cinemas management review.",
  });
}
