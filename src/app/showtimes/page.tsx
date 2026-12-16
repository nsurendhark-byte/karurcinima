import { getAllMovies, getAllTheatreGroups, getShowtimes } from "@/lib/queries";
import { ShowtimesClient } from "@/components/ShowtimesClient";

export const dynamic = "force-dynamic";

export default async function ShowtimesPage() {
  const [showtimes, movies, groups] = await Promise.all([
    getShowtimes(),
    getAllMovies(false),
    getAllTheatreGroups(),
  ]);
  return <ShowtimesClient showtimes={showtimes} movies={movies} groups={groups} />;
}
