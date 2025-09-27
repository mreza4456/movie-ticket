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
import { movieGenres } from "@/constants";
import { Textarea } from "@/components/ui/textarea";
import { uploadFileAndGetUrl } from "@/helpers/file-uploads";
import { addMovie, updateMovie } from "@/actions/movie";
import { IMovie } from "@/interface";

interface MovieFormProps {
  formType: "add" | "edit";
  initialValues?: Partial<IMovie>;
}

const movieFormSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().min(1, "Description is required"),
  release_date: z.string().min(1, "Release date is required"),
  genre: z.array(z.string()).min(1, "At least one genre is required"), // ✅ array
  duration: z.string().min(1, "Duration is required"),
  trailer: z.string().min(1, "Trailer is required"),
  poster_url: z.string().optional(),
});

export default function MovieForm({
  formType,
  initialValues,
}: MovieFormProps) {
  const [selectedPosterFile, setSelectedPosterFile] =
    React.useState<File | null>(null);
  const router = useRouter();
  const [loading, setLoading] = React.useState(false);

  const form = useForm<z.infer<typeof movieFormSchema>>({
    resolver: zodResolver(movieFormSchema),
    defaultValues: {
      name: "",
      description: "",
      release_date: "",
      genre: [],
      duration: "",
      trailer: "",
      poster_url: "",
    },
  });

  // 🔥 Reset form ketika initialValues berubah (edit mode)
  React.useEffect(() => {
    if (initialValues) {
      form.reset({
        name: initialValues.name || "",
        description: initialValues.description || "",
        release_date: initialValues.release_date || "",
        genre: initialValues.genre
          ? Array.isArray(initialValues.genre)
            ? initialValues.genre
            : String(initialValues.genre).split(",")
          : [],
        duration: initialValues.duration || "",
        trailer: initialValues.trailer || "",
        poster_url: initialValues.poster_url || "",
      });
    }
  }, [initialValues, form]);

  async function onSubmit(values: z.infer<typeof movieFormSchema>) {
    try {
      setLoading(true);

      const payload: any = { ...values };

      // ✅ ubah array ke string untuk disimpan di DB
      payload.genre = Array.isArray(values.genre)
        ? values.genre.join(",")
        : values.genre;

      if (selectedPosterFile) {
        const uploadResponse = await uploadFileAndGetUrl(selectedPosterFile);
        if (!uploadResponse.success) {
          throw new Error(uploadResponse.message);
        }
        payload.poster_url = uploadResponse.data;
      }

      let response = null;
      if (formType === "add") {
        response = await addMovie(payload);
      } else if (formType === "edit" && initialValues?.id) {
        response = await updateMovie(initialValues.id, payload);
      }

      if (!response?.success) {
        throw new Error(response?.message || "Failed to save movie");
      }

      toast.success(
        formType === "add"
          ? "Movie added successfully!"
          : "Movie updated successfully!"
      );

      router.push("/admin/movies");
    } catch (err: any) {
      toast.error(err?.message ?? "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-5">
        {/* Name */}
        <FormField
          name="name"
          control={form.control}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <Input placeholder="Movie name" {...field} />
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Description */}
        <FormField
          name="description"
          control={form.control}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <Textarea placeholder="Movie description" {...field} />
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Release Date / Duration / Trailer */}
        <div className="grid grid-cols-3 gap-4">
          <FormField
            name="release_date"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Release Date</FormLabel>
                <Input type="date" {...field} />
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            name="duration"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Duration (minutes)</FormLabel>
                <Input type="number" placeholder="120" {...field} />
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            name="trailer"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Trailer</FormLabel>
                <Input type="text" placeholder="YouTube link" {...field} />
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Genre (multi select via checkbox) */}
        <FormField
          name="genre"
          control={form.control}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Genres</FormLabel>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {movieGenres.map((g) => (
                  <label
                    key={g}
                    className="flex items-center space-x-2 border rounded-md p-2 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      value={g}
                      checked={field.value?.includes(g)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          field.onChange([...(field.value || []), g]);
                        } else {
                          field.onChange(
                            field.value?.filter((val: string) => val !== g)
                          );
                        }
                      }}
                    />
                    <span>{g.charAt(0).toUpperCase() + g.slice(1)}</span>
                  </label>
                ))}
              </div>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Poster Upload */}
        <div>
          <FormLabel>Poster</FormLabel>
          <Input
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                setSelectedPosterFile(file);
              }
            }}
          />
        </div>

        {/* Preview (new or existing poster) */}
        {(selectedPosterFile || form.getValues("poster_url")) && (
          <div className="mt-4">
            <img
              src={
                selectedPosterFile
                  ? URL.createObjectURL(selectedPosterFile)
                  : form.getValues("poster_url")
              }
              alt="poster preview"
              className="w-32 h-32 object-contain rounded-md shadow-md"
            />
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-end gap-4">
          <Button
            type="button"
            variant="secondary"
            onClick={() => router.push("/admin/movies")}
          >
            Cancel
          </Button>

          <Button type="submit" disabled={loading}>
            {loading
              ? "Saving..."
              : formType === "add"
              ? "Add Movie"
              : "Update Movie"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
