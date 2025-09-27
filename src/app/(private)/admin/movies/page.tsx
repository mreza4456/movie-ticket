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
import { IMovie } from "@/interface";
import { deleteMovie, getAllMovies, updateMovie } from "@/actions/movie";
import { toast } from "sonner";
import { Pencil, Trash } from "lucide-react";
import { useRouter } from "next/navigation";
import { Switch } from "@/components/ui/switch";

function AdminMoviesPage() {
  const router = useRouter();

  const [movies, setMovies] = React.useState<IMovie[]>([]);
  const [loading, setLoading] = React.useState<boolean>(true);
  const [switchLoading, setSwitchLoading] = React.useState<{ [key: string]: boolean }>({});

  const fetchMovies = async () => {
    try {
      setLoading(true);
      const response: any = await getAllMovies();
      if (!response.success) {
        throw new Error(response.message);
      }
      setMovies(response.data);
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteMovie = async (movieId: string) => {
    try {
      setLoading(true);
      const response = await deleteMovie(movieId);
      if (!response.success) {
        throw new Error(response.message);
      }
      toast.success("Movie deleted successfully");
      setMovies((prev) => prev.filter((m) => m.id !== movieId));
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleActive = async (movieId: string, currentValue: boolean) => {
    setSwitchLoading((prev) => ({ ...prev, [movieId]: true }));

    // Optimistic update
    setMovies((prev) =>
      prev.map((m) =>
        m.id === movieId ? { ...m, is_active: !currentValue } : m
      )
    );

    try {
      const response = await updateMovie(movieId, { is_active: !currentValue });
      if (!response.success) {
        throw new Error(response.message);
      }
      toast.success(`Movie ${!currentValue ? "activated" : "deactivated"} successfully`);
    } catch (error: any) {
      // rollback kalau gagal
      setMovies((prev) =>
        prev.map((m) =>
          m.id === movieId ? { ...m, is_active: currentValue } : m
        )
      );
      toast.error(error.message);
    } finally {
      setSwitchLoading((prev) => ({ ...prev, [movieId]: false }));
    }
  };

  React.useEffect(() => {
    fetchMovies();
  }, []);

  const columns = ["Name", "Release Date", "Genre", "Duration","Trailer", "Active", "Action"];

  if (loading) {
    return <div className="p-4 text-center">Loading movies...</div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <PageTittle tittle="Movies" />
        <Button>
          <Link href="/admin/movies/add">Add Movie</Link>
        </Button>
      </div>
      <Table>
        <TableCaption>A list of all movies.</TableCaption>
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
          {movies.map((movie: IMovie) => (
            <TableRow key={movie.id}>
              <TableCell className="font-medium flex items-center">
                <img src={movie.poster_url} className="w-10 mx-3" alt={movie.name} />
                {movie.name}
              </TableCell>
              <TableCell>{movie.release_date}</TableCell>
              <TableCell>{movie.genre}</TableCell>
              <TableCell>{movie.duration} min</TableCell>
              <TableCell className="w-30">{movie.trailer}</TableCell>

              {/* ✅ Switch dengan loading state per-item */}
              <TableCell>
                <Switch
                  checked={!!movie.is_active}
                  disabled={switchLoading[movie.id]}
                  onCheckedChange={() =>
                    handleToggleActive(movie.id, movie.is_active ?? false)
                  }
                />
              </TableCell>

              <TableCell>
                <div className="flex gap-2">
                  <Button
                    onClick={() => router.push(`/admin/movies/edit/${movie.id}`)}
                    size="sm"
                    className="bg-transparent text-black border-0 shadow-0 hover:bg-transparent"
                  >
                    <Pencil />
                  </Button>
                  <Button
                    onClick={() => handleDeleteMovie(movie.id)}
                    size="sm"
                    className="bg-transparent text-red-500 border-0 shadow-0 hover:bg-transparent"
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

export default AdminMoviesPage;
