import { getActiveOffers, getAllMovies, getAllTheatreGroups, getShowtimes } from "@/lib/queries";
import { HomeClient } from "@/components/HomeClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [movies, groups, showtimes, offers] = await Promise.all([
    getAllMovies(false),
    getAllTheatreGroups(),
    getShowtimes(),
    getActiveOffers(),
  ]);

  return <HomeClient movies={movies} groups={groups} showtimes={showtimes} offers={offers} />;
}
