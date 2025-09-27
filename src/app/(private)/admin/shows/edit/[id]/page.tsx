// app/admin/Shows/[id]/edit/page.tsx
"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import ShowForm from "@/app/(private)/admin/shows/_components/show-form";
import { IShow } from "@/interface";
import { IMovie } from "@/interface";
import { ITheatre } from "@/interface";
import { getShowById } from "@/actions/show"; // pastikan ini ada

export default function EditShowPage() {
  const { id } = useParams(); // ambil id dari URL
  const [Show, setShow] = useState<IShow | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchShow() {
      try {
        const res = await getShowById(id as string);
        if (res.success) {
          setShow(res.data);
        } else {
          console.error(res.message);
        }
      } catch (err) {
        console.error("Failed to fetch Show", err);
      } finally {
        setLoading(false);
      }
    }
    if (id) fetchShow();
  }, [id]);

  if (loading) {
    return <p className="p-4">Loading Show data...</p>;
  }

  if (!Show) {
    return <p className="p-4 text-red-500">Show not found</p>;
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold mb-4">Edit Show</h1>
      <ShowForm formType="edit" initialValues={Show} />
    </div>
  );
}
