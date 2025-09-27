"use client";

import React from "react";

interface SeatProps {
  row: string;
  col: number;
}

const Seat: React.FC<SeatProps> = ({ row, col }) => {
  return (
    <div
      className="w-10 h-10 flex items-center justify-center border rounded-md bg-gray-200 text-sm font-medium"
    >
      {row}{col}
    </div>
  );
};

const SeatLayout = () => {
  const rows = 8; // jumlah baris
  const cols = 12; // jumlah kolom
  const aisleIndex = Math.floor(cols / 2); // lorong di tengah

  // buat huruf untuk baris (A, B, C, ...)
  const rowLabels = Array.from({ length: rows }, (_, i) =>
    String.fromCharCode(65 + i)
  );

  return (
    <div className="flex flex-col items-center gap-4">
      <h2 className="text-lg font-semibold mb-2">Pilih Kursi</h2>

      {rowLabels.map((rowLabel, rowIndex) => (
        <div key={rowIndex} className="flex items-center gap-2">
          {/* Label kiri */}
          <span className="w-6 text-right font-medium">{rowLabel}</span>

          {/* Kursi */}
          <div className="flex gap-2">
            {Array.from({ length: cols }).map((_, colIndex) => {
              // bikin space lorong di tengah
              if (colIndex === aisleIndex) {
                return <div key={`aisle-${colIndex}`} className="w-6" />;
              }
              return (
                <Seat
                  key={colIndex}
                  row={rowLabel}
                  col={colIndex + 1}
                />
              );
            })}
          </div>

          {/* Label kanan */}
          <span className="w-6 text-left font-medium">{rowLabel}</span>
        </div>
      ))}
    </div>
  );
};

export default SeatLayout;
