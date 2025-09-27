"use client";

import { Button } from "@/components/ui/button";
import PageTittle from "@/components/ui/page-tittle";
import Link from "next/link";
import React from "react";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { IShow, ITheatre, IMovie } from "@/interface";
import { deleteShow, getAllShows } from "@/actions/show";
import { getAllMovies } from "@/actions/movie";
import { getAllTheatres } from "@/actions/theatre";
import { toast } from "sonner";
import { Pencil, Trash } from "lucide-react";
import { useRouter } from "next/navigation";

function AdminShowsPage() {
  const router = useRouter();

  const [shows, setShows] = React.useState<IShow[]>([]);
  const [movies, setMovies] = React.useState<IMovie[]>([]);
  const [theatres, setTheatres] = React.useState<ITheatre[]>([]);
  const [loading, setLoading] = React.useState<boolean>(true);

  const fetchData = async () => {
    try {
      setLoading(true);

      // Ambil semua data
      const [showsRes, moviesRes, theatresRes]: any = await Promise.all([
        getAllShows(),
        getAllMovies(),
        getAllTheatres(),
      ]);

      if (!showsRes.success || !moviesRes.success || !theatresRes.success) {
        throw new Error("Failed to fetch data");
      }

      setShows(showsRes.data || []);
      setMovies(moviesRes.data || []);
      setTheatres(theatresRes.data || []);
    } catch (error: any) {
      toast.error(error.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteShow = async (showId: string) => {
    try {
      setLoading(true);
      const response = await deleteShow(showId);
      if (!response.success) throw new Error(response.message);

      toast.success("Show deleted successfully");
      fetchData(); // refresh list
    } catch (error: any) {
      toast.error(error.message || "Failed to delete show");
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchData();
  }, []);

  const columns = ["Theatre", "Movie", "Show Date", "Show Time", "Booked Seat", "Action"];

  if (loading) {
    return <div className="p-4 text-center">Loading Shows...</div>;
  }

  // Fungsi untuk lookup nama
  const getTheatreName = (theatreId: string) =>
    theatres.find((t) => t.id === theatreId)?.name || "-";

  const getMovieName = (movieId: string) =>
    movies.find((m) => m.id === movieId)?.name || "-";

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <PageTittle tittle="Shows" />
        <Button asChild>
          <Link href="/admin/shows/add">Add Show</Link>
        </Button>
      </div>

      <Table>
        <TableCaption>A list of all Shows.</TableCaption>
        <TableHeader>
          <TableRow>
            {columns.map((column) => (
              <TableHead key={column} className="text-left">
                {column}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>

        <TableBody>
          {shows.map((show) => (
            <TableRow key={show.id}>
              <TableCell>{getTheatreName(show.theatre_id)}</TableCell>
              <TableCell>{getMovieName(show.movie_id)}</TableCell>
              <TableCell>{show.date}</TableCell>
              <TableCell>{show.time}</TableCell>
           <TableCell>
  {Array.isArray(show.booked_seats) 
    ? show.booked_seats.join(", ") 
    : show.booked_seats ?? 0}
</TableCell>

              <TableCell>
                <div className="flex gap-2">
                  <Button
                    onClick={() => router.push(`/admin/shows/edit/${show.id}`)}
                    size="sm"
                    className="bg-transparent text-black border-0 shadow-0 hover:bg-transparent"
                  >
                    <Pencil />
                  </Button>
                  <Button
                    onClick={() => handleDeleteShow(show.id)}
                    size="sm"
                    className="bg-transparent text-red-500 border-0 shadow-0 hover:bg-transparent hover:text-red-700"
                  >
                    <Trash />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export default AdminShowsPage;
