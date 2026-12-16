import { getAllMovies } from "@/lib/queries";
import { MoviesClient } from "@/components/MoviesClient";

export const dynamic = "force-dynamic";

export default async function MoviesPage() {
  const movies = await getAllMovies(false);
  return <MoviesClient initialMovies={movies} />;
}
