import { getAllMovies } from "@/lib/queries";
import { MoviesClient } from "@/components/MoviesClient";

export const dynamic = "force-dynamic";

export default function MoviesPage() {
  const movies = getAllMovies(false);
  return <MoviesClient initialMovies={movies} />;
}
