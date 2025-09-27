"use client";

import { IMovie, IShow, ITheatre } from "@/interface";
import React from "react";

interface SeatSelectionProps {
  show: IShow;
  theatre: ITheatre;
  movie: IMovie;
  selectedSeats: number[];
  setSelectedSeats: React.Dispatch<React.SetStateAction<number[]>>;
}

function SeatSelection({
  show,
  theatre,
  movie,
  selectedSeats,
  setSelectedSeats,
}: SeatSelectionProps) {
  const capacity = Number(theatre.capacity) || 0;

  // pastikan booked_seats selalu array of number
  const bookedSeats: number[] = Array.isArray(show?.booked_seats)
    ? show.booked_seats.map(Number)
    : typeof show?.booked_seats === "string"
    ? JSON.parse(show.booked_seats).map(Number)
    : [];

  const toggleSeat = (seatNumber: number) => {
    if (selectedSeats.includes(seatNumber)) {
      setSelectedSeats(selectedSeats.filter((s) => s !== seatNumber));
    } else {
      setSelectedSeats([...selectedSeats, seatNumber]);
    }
  };

  // contoh: 20 seat per row (10 kiri + lorong + 10 kanan)
  const seatsPerRow = 20;
  const seatsLeft = 10;
  const rows = Math.ceil(capacity / seatsPerRow);

  return (
    <div className="flex flex-col gap-2 ">
      {Array.from({ length: rows }, (_, rowIndex) => {
        const startSeat = rowIndex * seatsPerRow + 1;
        const endSeat = Math.min((rowIndex + 1) * seatsPerRow, capacity);

        const rowSeats = Array.from(
          { length: endSeat - startSeat + 1 },
          (_, i) => startSeat + i
        );

        return (
          <div
            key={rowIndex}
            className="grid grid-cols-[repeat(10,1fr)_24px_repeat(10,1fr)] gap-1"
          >
            {/* 10 kursi kiri */}
            {rowSeats.slice(0, seatsLeft).map((seatNumber) => {
              const alreadyBooked = bookedSeats.includes(seatNumber);
              const isSelected = selectedSeats.includes(seatNumber);
              return (
                <div
                  key={seatNumber}
                  onClick={() => !alreadyBooked && toggleSeat(seatNumber)}
                  className={`w-8 h-8 flex items-center justify-center rounded border text-xs cursor-pointer transition
                    ${
                      alreadyBooked
                        ? "bg-gray-400 text-white cursor-not-allowed"
                        : isSelected
                        ? "bg-green-500 text-white"
                        : "bg-white hover:bg-blue-100"
                    }`}
                >
                  {seatNumber}
                </div>
              );
            })}

            {/* Lorong Tengah */}
            <div />

            {/* 10 kursi kanan */}
            {rowSeats.slice(seatsLeft, seatsPerRow).map((seatNumber) => {
              const alreadyBooked = bookedSeats.includes(seatNumber);
              const isSelected = selectedSeats.includes(seatNumber);
              return (
                <div
                  key={seatNumber}
                  onClick={() => !alreadyBooked && toggleSeat(seatNumber)}
                  className={`w-8 h-8 flex items-center justify-center rounded border text-xs cursor-pointer transition
                    ${
                      alreadyBooked
                        ? "bg-gray-400 text-white cursor-not-allowed"
                        : isSelected
                        ? "bg-teal-500 text-white"
                        : "bg-white hover:bg-blue-100"
                    }`}
                >
                  {seatNumber}
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

export default SeatSelection;
