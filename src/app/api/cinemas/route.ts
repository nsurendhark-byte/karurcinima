import { NextResponse } from "next/server";
import { getAllTheatreGroups } from "@/lib/queries";

export async function GET() {
  const groups = await getAllTheatreGroups();
  return NextResponse.json({ groups });
}
