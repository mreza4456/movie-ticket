"use client";

import React, { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import dayjs from "dayjs";
import { toast } from "sonner";
import Link from "next/link";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { getMovieById } from "@/actions/movie";
import { getShowsByMovieId } from "@/actions/show";
import PageTittle from "@/components/ui/page-tittle";
import { Button } from "@/components/ui/button";
import TheatresAndShowsOfMovie from "../_components/theatres-and-shows-of-movie";

import { IShow, ITheatre } from "@/interface";
import { useUserStore, IUserStore } from "@/app/store/user-store";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { ArrowBigLeft, ArrowLeft, ArrowRight, PlayCircle } from "lucide-react";

function MovieTheatresAndShowsPage() {
  const params = useParams();
  const router = useRouter();
  const { user, clearUser } = useUserStore() as IUserStore
  const [isLoading, setIsLoading] = useState(true)
  const [loading, setLoading] = React.useState(false);
  const [movie, setMovie] = React.useState<any | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const [date, setDate] = React.useState<string>(dayjs().format("YYYY-MM-DD"));
  const [selectedTheatre, setSelectedTheatre] = React.useState<string | null>(
    null
  );
  const [selectedShow, setSelectedShow] = React.useState<string | null>(null);
  const [trailerUrl, setTrailerUrl] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [fetchingShows, setFetchingShows] = React.useState(false);
  const [theatresAndShows, setTheatresAndShows] = React.useState<
    { theatre: ITheatre; shows: IShow[] }[]
  >([]);

  const [openDialog, setOpenDialog] = React.useState(false);

  const fetchMovie = async () => {
    setLoading(true);
    setError(null);
    try {
      const movieData: any = await getMovieById(params.id as string);
      if (!movieData.success) {
        throw new Error(movieData.message || "Failed to fetch movie details");
      }
      setMovie(movieData.data);
    } catch (err) {
      setError("Failed to fetch movie details");
    } finally {
      setLoading(false);
    }
  };

  const fetchTheatresAndShows = async () => {
    try {
      setFetchingShows(true);
      const response = await getShowsByMovieId(params.id as string, date);
      if (!response.success) {
        throw new Error(response.message || "Failed to fetch theatres and shows");
      }
      setTheatresAndShows(response.data || []);
    } catch (error) {
      toast.error("Failed to fetch theatres and shows");
    } finally {
      setFetchingShows(false);
    }
  };

  const openTrailer = (url?: string) => {
    if (url) {
      let embedUrl = url;
      if (url.includes("youtube.com/watch?v=")) {
        const videoId = url.split("v=")[1]?.split("&")[0];
        embedUrl = `https://www.youtube.com/embed/${videoId}`;
      } else if (url.includes("youtu.be/")) {
        const videoId = url.split("youtu.be/")[1]?.split("?")[0];
        embedUrl = `https://www.youtube.com/embed/${videoId}`;
      }
      setTrailerUrl(embedUrl);
      setOpen(true);
    }
  };

  React.useEffect(() => {
    fetchMovie();
  }, [params.id]);

  React.useEffect(() => {
    if (date) {
      fetchTheatresAndShows();
    }
  }, [date]);
  React.useEffect(() => {
    setIsLoading(false)
  })

  // Generate 7 hari ke depan
  const dates = Array.from({ length: 7 }, (_, i) => dayjs().add(i, "day"));

  return (
    <div>
      {/* Navbar */}
      <nav className="flex justify-between items-center px-10 mb-15">
        <Link href="/"><h1 className=" text-[#E4BB97] text-2xl font-serif ">
          CINEMA<span className="text-bold text-3xl">XXI</span>
        </h1></Link>

        <div className="flex space-x-6 px-5 py-3 items-center">
          {isLoading ? (
            // Skeleton/loading sementara
            <div className="w-20 h-5 bg-white animate-pulse rounded-md" />
          ) : !user ? (
            <>
              <Link href="/login" className="hover:text-[#006563] transition">
                Login
              </Link>
              <Link
                href="/register"
                className="bg-teal-600 rounded-full text-white px-4 py-1"
              >
                Buat Akun
              </Link>
            </>
          ) : (
            <span className="font-medium">{user.username}</span>
          )}
        </div>
      </nav>

      {/* Main Content */}
      <div className="w-full max-w-5xl mx-auto mb-50" >
        {loading && (
          <span className="loader"></span>
        )}

        {error && <p className="text-red-500 font-medium">{error}</p>}

        {!loading && !error && movie && (
          <div>
            <Link href={"/"} className=""><ArrowLeft className="mb-5" /></Link>
            <p className="text-gray-500 mb-10">Home / Movie  <span className="text-black text-lg"> / {movie.name}</span></p>
            <div className="flex">
              <img
                src={movie?.poster_url}
                alt=""
                className="w-40 rounded-lg"
              />
              <div className="px-7">
                <h1 className="text-4xl ">{movie.name}</h1>
                <div className="flex flex-wrap gap-2 mb-5">
                  {movie.genre?.split(",").map((g: string, i: number) => (
                    <Link key={i} href={`/movies?genre=${g.trim()}`}>
                      <p className="text-gray-500 hover:underline">{g.trim()}</p>
                    </Link>
                  ))}
                </div>
                <p className="mb-5">{movie?.description}</p>
                <div className="flex gap-5 mb-5">
                  <p className="text-gray-500">{movie.release_date}</p>
                  <p>{movie.duration} min</p>
                </div>

                {/* Tombol Watch Trailer */}

                <Button
                  className="bg-[#006563] hover:bg-[#004c4a] text-white"
                  onClick={(e) => {
                    e.stopPropagation();
                    openTrailer(movie.trailer);
                  }}
                >
                  <span><PlayCircle /></span>Watch Trailer
                </Button>

              </div>
            </div>


            <h1 className="mt-10">Jadwal</h1>

            {/* Date Selector */}
            <div className="flex justify-between items-center mt-5">
              <div className="flex flex-col gap-2">
                <span className="font-medium">Select Date</span>
                <div className="flex gap-3">
                  {dates.map((d, idx) => {
                    const formatted = d.format("YYYY-MM-DD");
                    return (
                      <button
                        key={idx}
                        onClick={() => setDate(formatted)}
                        className={`flex flex-col items-center px-4 py-2 rounded-xl border transition 
                          ${date === formatted
                            ? "bg-teal-600 text-white border-teal-600"
                            : "bg-white border-gray-300 hover:bg-gray-100"
                          }`}
                      >
                        <span className="text-sm font-semibold">
                          {d.format("ddd")}
                        </span>
                        <span className="text-lg">{d.format("DD")}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <Button className="bg-teal-600  items-center mt-15 px-7 py-6"
                disabled={!selectedTheatre || !selectedShow}
                onClick={() => {
                  if (!user) {
                    router.push("/login");
                  } else {
                    setOpenDialog(true);
                  }
                }}
              >
                Continue <span><ArrowRight /></span>
              </Button>
            </div>

            {/* Theatres and Shows */}
            <div className="mt-6">
              {fetchingShows ? (
                <p className="text-black-500">Loading shows...</p>
              ) : (
                <TheatresAndShowsOfMovie
                  theatresAndShows={theatresAndShows}
                  selectedTheatre={selectedTheatre}
                  setSelectedTheatre={setSelectedTheatre}
                  selectedShow={selectedShow}
                  setSelectedShow={setSelectedShow}
                />
              )}
            </div>
          </div>
        )}
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="!w-screen  !max-w-4xl p-0 overflow-hidden rounded-none">
          <VisuallyHidden>
            <DialogTitle>Trailer</DialogTitle>
          </VisuallyHidden>
          {trailerUrl ? (
            <div className="w-full h-[500px]">
              <iframe
                src={trailerUrl}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : (
            <p className="p-4">Trailer not available</p>
          )}
        </DialogContent>
      </Dialog>


      {/* Dialog Konfirmasi */}
      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Konfirmasi Pemesanan</DialogTitle>
          </DialogHeader>
          <p>
            Lanjut ke pemilihan kursi untuk film <b>{movie?.name}</b>?
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpenDialog(false)}>
              Batal
            </Button>
            <Button
              onClick={() => {
                setOpenDialog(false);
                router.push(
                  `/movies/${params.id}/select-seats?theatreId=${selectedTheatre}&showId=${selectedShow}&date=${date}`
                );
              }}
            >
              Ya, Lanjutkan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default MovieTheatresAndShowsPage;
