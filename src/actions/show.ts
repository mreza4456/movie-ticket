"use server";
import supabase from "@/config/supabase-config";
import { IShow } from "@/interface";

// ➕ Add Show
export const addShow = async (Show: Partial<IShow>) => {
  const { data, error } = await supabase.from("shows").insert([Show]).select().single();

  if (error) {
    return { success: false, message: error.message, data: null };
  }
  return { success: true, message: "Show added successfully", data: data as IShow };
};

// ✏️ Update Show
export const updateShow = async (id: string, Show: Partial<IShow>) => {
  const { data, error } = await supabase
    .from("shows")
    .update(Show)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return { success: false, message: error.message, data: null };
  }
  return { success: true, message: "Show updated successfully", data: data as IShow };
};

// ❌ Delete Show
export const deleteShow = async (id: string) => {
  const { data, error } = await supabase
    .from("shows")
    .delete()
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return { success: false, message: error.message, data: null };
  }
  return { success: true, message: "Show deleted successfully", data: data as IShow };
};

// 🔍 Get single Show
export const getShowById = async (id: string) => {
  const { data, error } = await supabase
    .from("shows")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    return { success: false, message: error.message, data: null };
  }

  return { success: true, data: data as IShow };
};

// 📃 Get all Shows
export const getAllShows = async () => {
  const { data, error } = await supabase.from("shows").select("*").order("created_at",{ascending:false});

  if (error) {
    return { success: false, message: error.message, data: [] };
  }

  return { success: true, data: data as IShow[] };
};

export const getShowsByMovieId = async (movieId: string, date:string) => {
  try {
    // step 1: fetch all the shows for the given movie ID
    const { data, error } = await supabase
      .from("shows")
      .select("*, theatre:theatres(*)")
      .eq("movie_id", movieId)
      .eq("date",date)

    if (error) {
      return {
        success: false,
        message: error.message,
      };
    }

    // step 2: group the shows by theatre ID
    const groupedData: any = [];
    const theatreIdsObject: any = {};

    data.forEach((show) => {
      if (theatreIdsObject[show.theatre.id]) {
        const addedObject = groupedData.find(
          (group : any) => group.theatre.id === show.theatre.id
        );
        addedObject.shows.push(show);
      } else {
        groupedData.push({
          theatre: show.theatre,
          shows: [show],
        });
        theatreIdsObject[show.theatre.id] = true;
      }
    });

    return {
      success: true,
      data: groupedData,
    };
  } catch (error) {
    return {
      success: false,
      message: "Failed to fetch shows for the movie",
    };
  }
};
