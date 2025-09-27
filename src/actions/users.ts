"use server"

import supabase from "@/config/supabase-config"
import { IUser } from "@/interface"
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import { cookies } from "next/headers"


export const registerUser = async (payload: Partial<IUser>) => {
  try {
    if (!payload.email || !payload.password) {
      return { success: false, message: "Email and password are required" }
    }

    const { data: existingUser, error: existingUserError } = await supabase
      .from("user_profile")
      .select("*")
      .eq("email", payload.email)
      .maybeSingle()

    if (existingUserError) {
      return { success: false, message: existingUserError.message }
    }

    if (existingUser) {
      return { success: false, message: "User already exists with this email" }
    }

    const hashedPassword = await bcrypt.hash(payload.password, 10)

    const { error: insertError } = await supabase.from("user_profile").insert([
      {
         username: payload.username,
        email: payload.email,
        password: hashedPassword,
        role: payload.role || "user",
      },
    ])

    if (insertError) {
      return { success: false, message: insertError.message }
    }

    return { success: true, message: "User registered successfully" }
  } catch (err: any) {
    return { success: false, message: err.message || "Unexpected error" }
  }
}
export const loginUser = async (payload: Partial<IUser>) => {
  try {
    if (!payload.email || !payload.password) {
      return { success: false, message: "Email and password are required" }
    }

    const { data: user, error: userError } = await supabase
      .from("user_profile")
      .select("*")
      .eq("email", payload.email)
      .maybeSingle()

    if (userError || !user) {
      return { success: false, message: userError?.message || "User not found" }
    }

    const isPasswordValid = await bcrypt.compare(
      payload.password,
      user.password || ""
    )
    if (!isPasswordValid) {
      return { success: false, message: "Invalid email or password" }
    }

    // 🔑 HAPUS validasi role manual karena role sudah ada di DB
    // if (user.role !== payload.role) {
    //   return { success: false, message: "Invalid role" }
    // }

    const jwtToken = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET!,
      { expiresIn: "1d" }
    )

    // ✅ Simpan token ke cookie server-side
    const cookieStore = cookies() as any
    cookieStore.set("jwt_token", jwtToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24,
    })

    // 🔑 Jangan kirim password ke client
    const { password, ...safeUser } = user

    return {
      success: true,
      message: "User logged in successfully",
      token: jwtToken,
      user: safeUser, // ✅ sekarang ada user
    }
  } catch (err: any) {
    return { success: false, message: err.message || "Unexpected error" }
  }
}

export const getLoggedInUser = async () => {
  try {
    const cookieStore = cookies() as any
    const jwtToken = cookieStore.get("jwt_token")?.value

    if (!jwtToken) {
      return { success: false, message: "Token not found" }
    }

    const decodedData: any = jwt.verify(jwtToken, process.env.JWT_SECRET!)
    const userId = decodedData.userId

    const { data: user, error } = await supabase
      .from("user_profile")
      .select("id, email, username, role,created_at") // ✅ pilih kolom aman
      .eq("id", userId)
      .maybeSingle()

    if (!user || error) {
      return { success: false, message: "User not found" }
    }

    return { success: true, data: user }
  } catch (error) {
    return { success: false, message: "Error fetching user data" }
  }
}

export const getAllUsers = async () => {
  try {
    const { data, error } = await supabase
      .from("user_profile")
      .select("*");

    if (error) throw error;

    return { success: true, data };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
};

export const updateUserRole = async (userId: string, newRole: string) => {
  try {
    const { error } = await supabase
      .from("user_profile")
      .update({ role: newRole })
      .eq("id", userId);

    if (error) throw error;

    return { success: true, message: "Role updated successfully" };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
};

export const logoutUser = async () => {
  try {
    const cookieStore = cookies() as any
    cookieStore.set("jwt_token", "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 0, // ⬅️ langsung hapus
    })

    return { success: true, message: "Logged out successfully" }
  } catch (error: any) {
    return { success: false, message: error.message }
  }
}
