// app/movies/page.tsx
import { getActiveMovies } from "@/actions/movie";
import InfoMessage from "@/components/ui/functional/info-message";
import PageTittle from "@/components/ui/page-tittle";
import { IMovie } from "@/interface";
import React from "react";
import MovieTile from "./_components/movie-tile";

export default async function UserMovies({
  searchParams,
}: {
  searchParams: { search?: string; genre?: string };
}) {
  const response: any = await getActiveMovies({
    search: searchParams.search || "",
    genre: searchParams.genre || "",
  });

  if (!response.success) {
    return <InfoMessage message="Failed to load movies" />;
  }

  if (response.data.length === 0) {
    return <InfoMessage message="No movies found" />;
  }

  const movies: IMovie[] = response.data;

  return (
    <div className="w-full max-w-7xl mx-auto mt-15">
      <div className="flex flex-col gap-5">
        <PageTittle
          tittle={
            searchParams.genre
              ? `Genre: ${searchParams.genre}`
              : "Latest in Theaters"
          }
        />

        <div className="w-full max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-9">
            {movies.map((movie: IMovie) => (
              <MovieTile key={movie.id} movie={movie} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
