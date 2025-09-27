"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import PageTittle from "@/components/ui/page-tittle";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ITheatre } from "@/interface";
import { deleteTheatre, getAllTheatres, addTheatre, updateTheatre } from "@/actions/theatre";
import { toast } from "sonner";
import { Pencil, Trash, Plus } from "lucide-react";
import TheatreForm from "@/app/(private)/admin/theatres/_components/theatre-form";
import { Dialog, DialogContent, DialogTrigger, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export default function AdminTheatresPage() {
  const [theatres, setTheatres] = React.useState<ITheatre[]>([]);
  const [loading, setLoading] = React.useState(true);


  const fetchTheatres = async () => {
    try {
      setLoading(true);
      const response: any = await getAllTheatres();
      console.log("🎬 getAllTheatres response:", response);

      if (!response.success) throw new Error(response.message);
      setTheatres(response.data);
    } catch (error: any) {
      console.error("❌ fetchTheatres error:", error);
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };



  React.useEffect(() => {
    fetchTheatres();
  }, []);


  if (loading) {
    return (
      <div className="w-full max-w-7xl mx-auto mt-15">
        <div className="flex justify-between items-center mb-4">
          <PageTittle tittle="Theatres" />
          <Button disabled className="flex items-center gap-2 opacity-50">
            <Plus size={16} /> Add Theatre
          </Button>
        </div>

        <Table>
          <TableCaption>Loading theatres...</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>

              <TableHead>Location</TableHead>

            </TableRow>
          </TableHeader>
          <TableBody>
            {[...Array(3)].map((_, i) => (
              <TableRow key={i}>
                <TableCell className="animate-pulse bg-gray-100 h-6 rounded"></TableCell>

                <TableCell className="animate-pulse bg-gray-100 h-6 rounded"></TableCell>

              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
  }

  // 👇 ini bagian utama kalau sudah selesai loading
  return (
    <div className="w-full max-w-7xl mx-auto mt-15">
      <div className="flex justify-between items-center mb-4">
        <PageTittle tittle="Theatres" />

      </div>

      <Table>

        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead className="text-end" >Location</TableHead>

          </TableRow>
        </TableHeader>
        <TableBody>
          {theatres.map((theatre) => (
            <TableRow key={theatre.id}>
              <TableCell>{theatre.name}</TableCell>

              <TableCell className="text-end">{theatre.location}</TableCell>

            </TableRow>
          ))}
        </TableBody>
      </Table>


    </div>
  );
}
