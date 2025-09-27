import React from "react";
import InfoMessage from "@/components/ui/functional/info-message";
import { IShow, ITheatre } from "@/interface";
import { Button } from "@/components/ui/button";

interface TheatresAndShowsProps {
  theatresAndShows: { theatre: ITheatre; shows: IShow[] }[];
  selectedTheatre: string | null;
  setSelectedTheatre: (id: string | null) => void;
  selectedShow: string | null;
  setSelectedShow: (id: string | null) => void;
}

function TheatresAndShowsOfMovie({
  theatresAndShows = [], // default biar aman
  selectedTheatre,
  setSelectedTheatre,
  selectedShow,
  setSelectedShow,
}: TheatresAndShowsProps) {
  return (
    <div>
      {theatresAndShows.length === 0 && (
        <InfoMessage message="No theatres or shows available for this movie." />
      )}

      <div className="flex flex-col gap-5 mt-5">
        {theatresAndShows.map((theatreAndShows) => {
          // sort shows by time (jam)
          const sortedShows = [...theatreAndShows.shows].sort((a, b) => {
            const hourA = Number(a.time.split(":")[0]);
            const hourB = Number(b.time.split(":")[0]);
            return hourA - hourB;
          });

          return (
            <div
              key={theatreAndShows.theatre.id}
              className="flex flex-col gap-3 border border-gray-300 rounded-lg p-4"
            >
              <div>
                <h1 className="text-lg font-bold text-primary">
                  {theatreAndShows.theatre.name}
                </h1>
                <p className="text-sm text-gray-500">
                  {theatreAndShows.theatre.location}
                </p>
              </div>
            
              <div className="flex flex-wrap gap-2">
                {sortedShows.length === 0 && (
                  <InfoMessage message="No shows available for this theatre." />
                )}
                

                {sortedShows.map((show) => (
                  <Button
                    key={show.id}
                    onClick={() => {
                      setSelectedTheatre(theatreAndShows.theatre.id);
                      setSelectedShow(show.id);
                    }}
                    className={`px-3 py-1 rounded-lg border 
                      ${
                        selectedShow === show.id &&
                        selectedTheatre === theatreAndShows.theatre.id
                          ? "bg-primary text-white border-primary"
                          : "bg-white text-gray-700 border-gray-300 hover:bg-gray-100"
                      }`}
                  >
                    {show.time}
                  </Button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default TheatresAndShowsOfMovie;
