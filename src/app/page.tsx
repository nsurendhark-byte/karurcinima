import { getActiveOffers, getAllMovies, getAllTheatreGroups, getShowtimes } from "@/lib/queries";
import { HomeClient } from "@/components/HomeClient";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const movies = getAllMovies(false);
  const groups = getAllTheatreGroups();
  const showtimes = getShowtimes();
  const offers = getActiveOffers();

  return <HomeClient movies={movies} groups={groups} showtimes={showtimes} offers={offers} />;
}
