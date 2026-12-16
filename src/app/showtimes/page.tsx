import { getAllMovies, getAllTheatreGroups, getShowtimes } from "@/lib/queries";
import { ShowtimesClient } from "@/components/ShowtimesClient";

export const dynamic = "force-dynamic";

export default function ShowtimesPage() {
  const showtimes = getShowtimes();
  const movies = getAllMovies(false);
  const groups = getAllTheatreGroups();
  return <ShowtimesClient showtimes={showtimes} movies={movies} groups={groups} />;
}
