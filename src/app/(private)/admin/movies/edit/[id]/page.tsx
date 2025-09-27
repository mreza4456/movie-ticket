// app/admin/movies/[id]/edit/page.tsx
"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import MovieForm from "@/app/(private)/admin/movies/_components/movie-form";
import { IMovie } from "@/interface";
import { getMovieById } from "@/actions/movie"; // pastikan ini ada

export default function EditMoviePage() {
  const { id } = useParams(); // ambil id dari URL
  const [movie, setMovie] = useState<IMovie | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchMovie() {
      try {
        const res = await getMovieById(id as string);
        if (res.success) {
          setMovie(res.data);
        } else {
          console.error(res.message);
        }
      } catch (err) {
        console.error("Failed to fetch movie", err);
      } finally {
        setLoading(false);
      }
    }
    if (id) fetchMovie();
  }, [id]);

  if (loading) {
    return <p className="p-4">Loading movie data...</p>;
  }

  if (!movie) {
    return <p className="p-4 text-red-500">Movie not found</p>;
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold mb-4">Edit Movie</h1>
      <MovieForm formType="edit" initialValues={movie} />
    </div>
  );
}
