"use client";

import React, { useState } from "react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { IMovie } from "@/interface";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { PlayCircle, Ticket } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";

export default function MovieSlider({ movies }: { movies: IMovie[] }) {
  const router = useRouter();
  const [trailerUrl, setTrailerUrl] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  const goToDetails = (id: string | number) => {
    router.push(`/movies/${id}`);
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


  return (
    <>
      <Carousel
        opts={{
          align: "start",
          loop: true,
        }}
        className="w-full max-w-7xl"
      >
        <CarouselContent>
          {movies.map((movie) => (
            <CarouselItem
              key={movie.id}
              className="md:basis-1/2 lg:basis-1/4"
            >
              <div className="group relative  overflow-hidden rounded-xl shadow-md hover:shadow-xl transition-all duration-300 h-[450px]">
                {/* Ribbon */}
                <div className="absolute text-[#E4BB97] bg-[#006563] p-2 px-4 top-0 right-0 z-20 text-sm">
                  Advanced Tickets Sale
                </div>

                {/* Poster */}
                <img
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  src={movie.poster_url || "https://via.placeholder.com/300x450"}
                  alt={movie.name}
                />

                {/* Dark Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/40 to-transparent opacity-80 group-hover:opacity-100 group-hover:from-black/90 group-hover:via-black/70 transition-all duration-500" />

                {/* Title */}
                <div className="absolute bottom-0 left-0 w-full p-4 text-white z-30 transform translate-y-0 group-hover:-translate-y-16 transition-all duration-500">
                  <h1 className="text-lg font-semibold drop-shadow-md text-center">
                    {movie.name}
                  </h1>
                </div>

                {/* Action Buttons */}
                <div className="absolute inset-0 flex items-center justify-center z-30">
                  <div className="mt-20 flex gap-3 transform translate-y-6 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500">
                    <Button
                      size="sm"
                      className="bg-[#006563] hover:bg-[#004c4a] rounded-full py-5 backdrop-blur-sm text-[12px] cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();
                        goToDetails(movie.id);
                      }}
                    >
                      <span><Ticket/></span>Buy Ticket
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      className="backdrop-blur-sm rounded-full py-5 text-[12px] cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();
                        openTrailer(movie.trailer);
                      }}
                    >
                      <span><PlayCircle/></span>See Trailer
                    </Button>
                  </div>
                </div>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>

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
    </>
  );
}
