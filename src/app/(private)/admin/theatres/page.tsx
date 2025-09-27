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
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editTheatre, setEditTheatre] = React.useState<Partial<ITheatre> | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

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


  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this theatre?")) return;
    try {
      setLoading(true);
      const response = await deleteTheatre(id);
      if (!response.success) throw new Error(response.message);
      toast.success("Theatre deleted successfully");
      fetchTheatres();
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchTheatres();
  }, []);

  const openAddDialog = () => {
    setEditTheatre(null);
    setDialogOpen(true);
  };

  const openEditDialog = (theatre: ITheatre) => {
    setEditTheatre(theatre);
    setDialogOpen(true);
  };

  const handleFormSubmit = async (values: any) => {
    try {
      setSubmitting(true);

      const response = editTheatre
        ? await updateTheatre(editTheatre.id!, values)
        : await addTheatre(values);

      if (!response.success) throw new Error(response.message);

      toast.success(editTheatre ? "Theatre updated!" : "Theatre added!");
      setDialogOpen(false);
      fetchTheatres();
    } catch (err: any) {
      toast.error(err?.message || "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };


  if (loading) {
    return (
      <div>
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
              <TableHead>Capacity</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {[...Array(3)].map((_, i) => (
              <TableRow key={i}>
                <TableCell className="animate-pulse bg-gray-100 h-6 rounded"></TableCell>
                <TableCell className="animate-pulse bg-gray-100 h-6 rounded"></TableCell>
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
    <div>
      <div className="flex justify-between items-center mb-4">
        <PageTittle tittle="Theatres" />
        <Button onClick={openAddDialog} className="flex items-center gap-2">
          <Plus size={16} /> Add Theatre
        </Button>
      </div>

      <Table>
        <TableCaption>A list of all Theatres.</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Capacity</TableHead>
            <TableHead>Location</TableHead>
            <TableHead>Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {theatres.map((theatre) => (
            <TableRow key={theatre.id}>
              <TableCell>{theatre.name}</TableCell>
              <TableCell>{theatre.capacity}</TableCell>
              <TableCell>{theatre.location}</TableCell>
              <TableCell>
                <div className="flex gap-2">
                  <Button
                    onClick={() => openEditDialog(theatre)}
                    size="sm"
                    className="bg-transparent text-black border-0 hover:bg-gray-100"
                  >
                    <Pencil size={16} />
                  </Button>
                  <Button
                    onClick={() => handleDelete(theatre.id!)}
                    size="sm"
                    className="bg-transparent text-red-500 border-0 hover:text-red-700"
                  >
                    <Trash size={16} />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {/* Dialog for Add/Edit */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editTheatre ? "Edit Theatre" : "Add Theatre"}</DialogTitle>
          </DialogHeader>
          <TheatreForm
            formType={editTheatre ? "edit" : "add"}
            initialValues={editTheatre || undefined}
            submitting={submitting}
            onSubmit={handleFormSubmit}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
