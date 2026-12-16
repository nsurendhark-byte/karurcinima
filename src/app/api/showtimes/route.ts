import { NextResponse } from "next/server";
import { getShowtimes } from "@/lib/queries";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const showtimes = await getShowtimes({
    movieId: searchParams.get("movieId") || undefined,
    groupId: searchParams.get("groupId") || undefined,
    screenId: searchParams.get("screenId") || undefined,
    showDate: searchParams.get("showDate") || undefined,
  });
  return NextResponse.json({ showtimes });
}
