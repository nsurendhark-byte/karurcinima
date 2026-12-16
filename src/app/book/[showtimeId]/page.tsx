import { getCurrentUser } from "@/lib/auth";
import { SeatBookingClient } from "@/components/SeatBookingClient";

export const dynamic = "force-dynamic";

export default async function BookShowtimePage({
  params,
}: {
  params: Promise<{ showtimeId: string }>;
}) {
  const { showtimeId } = await params;
  const user = await getCurrentUser();
  return <SeatBookingClient showtimeId={showtimeId} initialUser={user} />;
}
