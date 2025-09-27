// app/admin/Theatres/[id]/edit/page.tsx
"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import TheatreForm from "@/app/(private)/admin/theatres/_components/theatre-form";
import { ITheatre } from "@/interface";
import { getTheatreById } from "@/actions/theatre"; // pastikan ini ada

export default function EditTheatrePage() {
  const { id } = useParams(); // ambil id dari URL
  const [Theatre, setTheatre] = useState<ITheatre | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchTheatre() {
      try {
        const res = await getTheatreById(id as string);
        if (res.success) {
          setTheatre(res.data);
        } else {
          console.error(res.message);
        }
      } catch (err) {
        console.error("Failed to fetch Theatre", err);
      } finally {
        setLoading(false);
      }
    }
    if (id) fetchTheatre();
  }, [id]);

  if (loading) {
    return <p className="p-4">Loading Theatre data...</p>;
  }

  if (!Theatre) {
    return <p className="p-4 text-red-500">Theatre not found</p>;
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold mb-4">Edit Theatre</h1>
      <TheatreForm formType="edit" initialValues={Theatre} />
    </div>
  );
}
