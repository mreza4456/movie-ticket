"use server";
import supabase from "@/config/supabase-config";
import { IMovie } from "@/interface";

// ➕ Add movie
export const addMovie = async (movie: Partial<IMovie>) => {
  const { data, error } = await supabase.from("movies").insert([movie]).select().single();

  if (error) {
    return { success: false, message: error.message, data: null };
  }
  return { success: true, message: "Movie added successfully", data: data as IMovie };
};

// ✏️ Update movie
export const updateMovie = async (id: string, movie: Partial<IMovie>) => {
  const { data, error } = await supabase
    .from("movies")
    .update(movie)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return { success: false, message: error.message, data: null };
  }
  return { success: true, message: "Movie updated successfully", data: data as IMovie };
};

// ❌ Delete movie
export const deleteMovie = async (id: string) => {
  const { data, error } = await supabase
    .from("movies")
    .delete()
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return { success: false, message: error.message, data: null };
  }
  return { success: true, message: "Movie deleted successfully", data: data as IMovie };
};

// 🔍 Get single movie
export const getMovieById = async (id: string) => {
  const { data, error } = await supabase
    .from("movies")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    return { success: false, message: error.message, data: null };
  }

  return { success: true, data: data as IMovie };
};

// 📃 Get all movies
export const getAllMovies = async () => {
  const { data, error } = await supabase.from("movies").select("*").order("created_at",{ascending:false});

  if (error) {
    return { success: false, message: error.message, data: [] };
  }

  return { success: true, data: data as IMovie[] };
};

export const getActiveMovies = async (filters: any) => {
  let qry = supabase
    .from("movies")
    .select("*")
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  // Apply filters if provided
  if (filters.search) {
   qry= qry.ilike("name",`%${filters.search}%`);
  }
 if (filters.genre) {
    qry = qry.ilike("genre", `%${filters.genre}%`);
  }

  const { data, error } = await qry;
  if (error) {
    return {
      success: false,
      message: error.message,
    };
  }

  return {
    success: true,
    data: data as IMovie[],
  };
};
export const getUpcomingMovies = async (filters: any = {}) => {
  let qry = supabase
    .from("movies")
    .select("*")
    .eq("is_active", false)
    .order("created_at", { ascending: false });

  // Apply filters if provided
  if (filters.search) {
    qry = qry.ilike("name", `%${filters.search}%`);
  }

  const { data, error } = await qry;

  if (error) {
    return {
      success: false,
      message: error.message,
    };
  }

  return {
    success: true,
    data: data as IMovie[],
  };
};




