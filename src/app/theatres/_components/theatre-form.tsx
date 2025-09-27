"use client";

import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { ITheatre } from "@/interface";

interface TheatreFormProps {
  formType: "add" | "edit";
  initialValues?: Partial<ITheatre>;
  submitting?: boolean;
  onSubmit: (values: z.infer<typeof TheatreFormSchema>) => void;
}

const TheatreFormSchema = z.object({
  name: z.string().min(1, "Name is required"),
  capacity: z.string().min(1, "Capacity is required"),
  location: z.string().min(1, "Location is required"),
});

export default function TheatreForm({
  formType,
  initialValues,
  submitting,
  onSubmit,
}: TheatreFormProps) {
  const form = useForm<z.infer<typeof TheatreFormSchema>>({
    resolver: zodResolver(TheatreFormSchema),
    defaultValues: {
      name: "",
      capacity: "",
      location: "",
    },
  });

  React.useEffect(() => {
    if (initialValues) {
      form.reset({
        name: initialValues.name || "",
        capacity: initialValues.capacity || "",
        location: initialValues.location || "",
      });
    }
  }, [initialValues, form]);

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="space-y-4 mt-5"
      >
        {/* Name */}
        <FormField
          name="name"
          control={form.control}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <Input placeholder="Theatre name" {...field} />
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Capacity */}
        <FormField
          name="capacity"
          control={form.control}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Capacity (seat)</FormLabel>
              <Input type="number" {...field} />
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Location/Description */}
        <FormField
          name="location"
          control={form.control}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Location</FormLabel>
              <Textarea placeholder="Theatre location or description" {...field} />
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Actions */}
        <div className="flex justify-end gap-4">
          <Button type="button" variant="secondary" onClick={() => form.reset()}>
            Cancel
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? "Saving..." : formType === "add" ? "Add Theatre" : "Update Theatre"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
