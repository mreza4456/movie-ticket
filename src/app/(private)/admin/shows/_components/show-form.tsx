"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { toast } from "sonner";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { uploadFileAndGetUrl } from "@/helpers/file-uploads";
import { addShow, updateShow } from "@/actions/show";
import { IShow, IMovie, ITheatre } from "@/interface";
import { getAllMovies } from "@/actions/movie";
import { getAllTheatres } from "@/actions/theatre";

interface ShowFormProps {
  formType: "add" | "edit";
  initialValues?: Partial<IShow>;
}

const ShowFormSchema = z.object({
  movie_id: z.string().min(1, "Movie is required"),
  theatre_id: z.string().min(1, "Theatre is required"),
  time: z.string().min(1, "Time is required"),
  date: z.string().min(1, "Date is required"),
  ticket_price: z.string().min(1, "Ticket price is required"),
});

export default function ShowForm({ formType, initialValues }: ShowFormProps) {
  const [selectedPosterFile, setSelectedPosterFile] = React.useState<File | null>(null);
  const router = useRouter();
  const [loading, setLoading] = React.useState(false);
  const [theatres, setTheatres] = React.useState<ITheatre[]>([]);
  const [movies, setMovies] = React.useState<IMovie[]>([]);
  const [fetchingData, setFetchingData] = React.useState(false);

  const fetchData = async () => {
    try {
      setFetchingData(true);
      const [movieResponse, theatreResponse] = await Promise.all([
        getAllMovies(),
        getAllTheatres(),
      ]);

      if (!movieResponse.success || !theatreResponse.success) {
        throw new Error(movieResponse.message || theatreResponse.message || "Failed to fetch data");
      }

      setMovies(movieResponse.data || []);
      setTheatres(theatreResponse.data || []);
    } catch (error: any) {
      toast.error(error.message || "Something went wrong");
    } finally {
      setFetchingData(false);
    }
  };

  const form = useForm<z.infer<typeof ShowFormSchema>>({
    resolver: zodResolver(ShowFormSchema),
    defaultValues: {
      movie_id: "",
      theatre_id: "",
      time: "",
      date: "",
      ticket_price: "",
    },
  });

  // Fetch movies & theatres once
  React.useEffect(() => {
    fetchData();
  }, []);

  // Reset form ketika initialValues berubah (edit mode)
  React.useEffect(() => {
    if (initialValues) {
      form.reset({
        movie_id: initialValues.movie_id || "",
        theatre_id: initialValues.theatre_id || "",
        time: initialValues.time || "",
        date: initialValues.date || "",
        ticket_price: initialValues.ticket_price ? String(initialValues.ticket_price) : "",
      });
    }
  }, [initialValues, form]);

  async function onSubmit(values: z.infer<typeof ShowFormSchema>) {
    try {
      setLoading(true);
      const payload: any = { ...values };

      if (selectedPosterFile) {
        const uploadResponse = await uploadFileAndGetUrl(selectedPosterFile);
        if (!uploadResponse.success) throw new Error(uploadResponse.message);
        payload.poster_url = uploadResponse.data;
      }

      let response = null;
      if (formType === "add") response = await addShow(payload);
      else if (formType === "edit" && initialValues?.id) response = await updateShow(initialValues.id, payload);

      if (!response?.success) throw new Error(response?.message || "Failed to save show");

      toast.success(formType === "add" ? "Show added successfully!" : "Show updated successfully!");
      router.push("/admin/shows");
    } catch (err: any) {
      toast.error(err?.message ?? "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-5">
        <FormField
          name="movie_id"
          control={form.control}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Movie</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a movie" />
                </SelectTrigger>
                <SelectContent>
                  {movies.map((movie) => (
                    <SelectItem key={movie.id} value={movie.id.toString()}>
                      {movie.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          name="theatre_id"
          control={form.control}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Theatre</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a theatre" />
                </SelectTrigger>
                <SelectContent>
                  {theatres.map((theatre) => (
                    <SelectItem key={theatre.id} value={theatre.id.toString()}>
                      {theatre.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          name="date"
          control={form.control}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Date</FormLabel>
              <Input type="date" {...field} />
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          name="time"
          control={form.control}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Time</FormLabel>
              <Input type="time" {...field} />
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          name="ticket_price"
          control={form.control}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Ticket Price</FormLabel>
              <Input
                type="number"
                value={field.value}
                onChange={(e) => field.onChange(e.target.value)}
              />
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Actions */}
        <div className="flex justify-end gap-4">
          <Button type="button" variant="secondary" onClick={() => router.push("/admin/shows")}>
            Cancel
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? "Saving..." : formType === "add" ? "Add Show" : "Update Show"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
