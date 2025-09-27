"use client";

import { IMovie } from "@/interface";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { getUpcomingMovies } from "@/actions/movie";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { PlayCircle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";

function Upcoming({ movie }: { movie: IMovie }) {
  const [Movies, setMovies] = useState<IMovie[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const router = useRouter();
    const [trailerUrl, setTrailerUrl] = useState<string | null>(null);
    const [open, setOpen] = useState(false);


  const fetchMovies = async () => {
    try {
      setLoading(true);
      const response: any = await getUpcomingMovies();
      if (!response.success) throw new Error(response.message);
      setMovies(response.data || []);
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(false);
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


  useEffect(() => {
    fetchMovies();
  }, []);


  return (
    <div className="group relative cursor-pointer overflow-hidden rounded-xl shadow-md hover:shadow-xl transition-all duration-300 h-[450px]">
      {/* Ribbon */}


      {/* Poster */}
      <img
        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        src={movie.poster_url || "https://via.placeholder.com/300x450"}
        alt={movie.name}
      />

      {/* Dark Overlay (lebih gelap saat hover) */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/40 to-transparent opacity-80 group-hover:opacity-100 group-hover:from-black/90 group-hover:via-black/70 transition-all duration-500" />

      {/* Title (naik ke atas saat hover) */}
      <div className="absolute bottom-0 left-0 w-full p-4 text-white z-30 transform translate-y-0 group-hover:-translate-y-16 transition-all duration-500">
        <h1 className="text-lg font-semibold drop-shadow-md text-center">
          {movie.name}
        </h1>
      </div>

      {/* Action Buttons di tengah */}
      <div className="absolute inset-0 flex items-center justify-center z-30">
        <div className="mt-30 flex gap-3 transform translate-y-6 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500">
          <Button
            size="sm"
            variant="secondary"
            className="rounded-lg backdrop-blur-sm"
            onClick={(e) => {
              e.stopPropagation();
              openTrailer(movie.trailer);
            }}
          >
            <span><PlayCircle /></span>Watch Trailer
          </Button>
        </div>
      </div>
            {/* Dialog Trailer */}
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
    </div>
  );
}

export default Upcoming;
