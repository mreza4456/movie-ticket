// components/ui/functional/movie-skeleton.tsx
import React from "react";

export default function MovieSkeleton() {
  return (
    <div className="animate-pulse flex flex-col space-y-3">
      {/* Poster */}
      <div className="bg-gray-300 h-64 w-full rounded-xl"></div>
      {/* Title */}
      <div className="h-4 bg-gray-300 rounded w-3/4"></div>
      {/* Subtitle */}
      <div className="h-3 bg-gray-300 rounded w-1/2"></div>
    </div>
  );
}
