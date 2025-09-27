// app/movies/page.tsx
import { Suspense } from "react";
import { getActiveMovies, getUpcomingMovies } from "@/actions/movie";
import InfoMessage from "@/components/ui/functional/info-message";
import { IMovie } from "@/interface";
import MovieSlider from "@/app/movies/_components/movie-slider";
import MovieTile from "@/app/movies/_components/movie-tile";
import Upcoming from "@/app/movies/_components/upcoming";
import MovieSkeleton from "@/components/ui/functional/movie-skeleton";
import SearchMovies from "./movies/_components/search-movie";
import { Card } from "@/components/ui/card";
import { Armchair, Clapperboard, Popcorn, Tv } from "lucide-react";

// Skeleton untuk loading section
function SectionSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-9 p-10">
      {Array.from({ length: count }).map((_, i) => (
        <MovieSkeleton key={i} />
      ))}
    </div>
  );
}

// Now Playing Section
async function NowPlayingSection({ search }: { search?: string }) {
  const response: any = await getActiveMovies({ search: search || "" });
  if (!response.success) return <InfoMessage message="Failed to load Now Playing movies" />;

  const movies: IMovie[] = response.data;
  if (movies.length === 0) return <InfoMessage message="No active movies found" />;

  return (
    <>
      <div className="p-3 mt-10 flex px-10">
        <h2 className="text-white bg-[#006563] px-8 p-1">Now Playing</h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-9 p-10">
        {movies.map((movie) => (
          <MovieTile key={movie.id} movie={movie} />
        ))}
      </div>
    </>
  );
}

// Upcoming Section
async function UpcomingSection({ search }: { search?: string }) {
  const response: any = await getUpcomingMovies({ search: search || "" });
  if (!response.success) return <InfoMessage message="Failed to load Upcoming movies" />;

  const movies: IMovie[] = response.data;
  if (movies.length === 0) return <InfoMessage message="No upcoming movies found" />;

  return (
    <>
      <div className="p-3 mt-10 flex px-10">
        <h2 className="text-white bg-[#006563] px-8 p-1">Upcoming</h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-9 p-10">
        {movies.map((movie) => (
          <Upcoming key={movie.id} movie={movie} />
        ))}
      </div>
    </>
  );
}

// Movie Slider Wrapper
async function MovieSliderWrapper({ search }: { search?: string }) {
  const response: any = await getActiveMovies({ search: search || "" });
  if (response.success && response.data.length > 0) {
    return (
      <div className="flex justify-center mt-10">
        <MovieSlider movies={response.data} />
      </div>
    );
  }
  return null;
}

// Main Page
export default async function Page({ searchParams }: { searchParams: { search?: string; genre?: string } }) {
  const search = searchParams.search || "";
  const genre = searchParams.genre || "";

  return (
    <div className="w-full max-w-7xl mx-auto mt-[100px]">
      {/* Search */}
      {/* <SearchMovies /> */}

      {/* Menu simetris */}
      {/* <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-8 px-6 text-center">
        <div className="flex flex-col items-center">
          <Card className="p-3 flex items-center justify-center rounded-xl  bg-emerald-100 border border-emerald-600">
            <Tv className="w-10 h-10 text-yellow-400" />
          </Card>
          <h5 className="mt-3 font-semibold text-gray-800">Bioskop</h5>
        </div>

        <div className="flex flex-col items-center">
          <Card className="p-3 flex items-center justify-center rounded-xl  bg-emerald-100 border border-emerald-600">
            <Clapperboard className="w-10 h-10 text-blue-400" />
          </Card>
          <h5 className="mt-3 font-semibold text-gray-800">Film</h5>
        </div>

        <div className="flex flex-col items-center">
          <Card className="p-3 flex items-center justify-center rounded-xl  bg-emerald-100 border border-emerald-600">
            <Popcorn className="w-10 h-10 text-red-400" />
          </Card>
          <h5 className="mt-3 font-semibold text-gray-800">M.Food</h5>
        </div>

        <div className="flex flex-col items-center">
          <Card className="p-3 flex items-center justify-center rounded-xl bg-emerald-100 border border-emerald-600">
            <Armchair className="w-10 h-10 text-emerald-800" />
          </Card>
          <h5 className="mt-3 font-semibold text-gray-800">Sewa Tempat</h5>
        </div>
      </div> */}

      {/* Slider */}
      <Suspense fallback={<div className="h-64 w-full bg-gray-300 animate-pulse rounded-xl mt-10" />}>
        <MovieSliderWrapper search={search} />
      </Suspense>

      {/* Now Playing */}
      <Suspense fallback={<SectionSkeleton count={4} />}>
        <NowPlayingSection search={search} />
      </Suspense>

      {/* Upcoming */}
      <Suspense fallback={<SectionSkeleton count={4} />}>
        <UpcomingSection search={search} />
      </Suspense>
    </div>
  );
}
