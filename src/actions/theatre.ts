"use server";
import supabase from "@/config/supabase-config";
import { ITheatre } from "@/interface";

// ➕ Add Theatre
export const addTheatre = async (Theatre: Partial<ITheatre>) => {
  const { data, error } = await supabase.from("theatres").insert([Theatre]).select().single();

  if (error) {
    return { success: false, message: error.message, data: null };
  }
  return { success: true, message: "Theatre added successfully", data: data as ITheatre };
};

// ✏️ Update Theatre
export const updateTheatre = async (id: string, Theatre: Partial<ITheatre>) => {
  const { data, error } = await supabase
    .from("theatres")
    .update(Theatre)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return { success: false, message: error.message, data: null };
  }
  return { success: true, message: "Theatre updated successfully", data: data as ITheatre };
};

// ❌ Delete Theatre
export const deleteTheatre = async (id: string) => {
  const { data, error } = await supabase
    .from("theatres")
    .delete()
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return { success: false, message: error.message, data: null };
  }
  return { success: true, message: "Theatre deleted successfully", data: data as ITheatre };
};

// 🔍 Get single Theatre
export const getTheatreById = async (id: string) => {
  const { data, error } = await supabase
    .from("theatres")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    return { success: false, message: error.message, data: null };
  }

  return { success: true, data: data as ITheatre };
};

// 📃 Get all Theatres
export const getAllTheatres = async () => {
  const { data, error } = await supabase.from("theatres").select("*").order("created_at",{ascending:false});

  if (error) {
    return { success: false, message: error.message, data: [] };
  }

  return { success: true, data: data as ITheatre[] };
};
