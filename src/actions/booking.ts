"use server";

import supabase from "@/config/supabase-config";
import { IBooking } from "@/interface";
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);

// === CREATE BOOKING ===
export const createBooking = async (booking: Partial<IBooking>) => {
  try {
    console.log("📩 Insert request:", booking);

    // insert booking dan langsung select biar data balik
    const { data, error } = await supabase
      .from("bookings")
      .insert(booking)
      .select();

    if (error) {
      console.error("❌ Supabase insert error:", error.message);
      return {
        success: false,
        message: error.message,
      };
    }

    console.log("✅ Insert success:", data);

    return {
      success: true,
      booking: data?.[0],
    };
  } catch (err: any) {
    console.error("❌ Unexpected error:", err.message);
    return {
      success: false,
      message: err.message,
    };
  }
};

// === GET USER BOOKINGS ===
export const getUserBookings = async (userId: string) => {
  const { data, error } = await supabase
    .from("bookings")
    .select("*, theatre:theatres(*), movie:movies(*), show:shows(*)")
    .eq("user_id", userId);

  if (error) {
    return {
      success: false,
      message: error.message,
      bookings: [],
    };
  }

  return {
    success: true,
    data: data as IBooking[],
  };
};

// === CANCEL BOOKING ===
export const cancelBooking = async (
  bookingId: string,
  showId: string,
  seatNumbers: number[],
  paymentId: string
) => {
  try {
    // 1. Update status booking ke 'cancelled'
    const { error: updateError } = await supabase
      .from("bookings")
      .update({ status: "cancelled" })
      .eq("id", bookingId);

    // 2. Ambil data show terkait
    const { data: showsData, error: showError } = await supabase
      .from("shows")
      .select("*")
      .eq("id", showId);

    if (updateError || showError) {
      throw new Error(
        updateError?.message || showError?.message || "Failed to cancel booking"
      );
    }

    const show = showsData?.[0];

    // 3. Hitung ulang kursi yang terbooked (hapus kursi yang dibatalkan)
    const updatedBookedSeats = show.booked_seats.filter(
      (seat: number) => !seatNumbers.includes(seat)
    );

    // 4. Hitung ulang jumlah kursi available
    const updatedAvailableSeatsCount =
      show.available_seats_count + seatNumbers.length;

    // 5. Update data show di tabel
    const { data: updatedShowData, error: updateShowError } = await supabase
      .from("shows")
      .update({
        booked_seats: updatedBookedSeats,
        available_seats: updatedAvailableSeatsCount,
      })
      .eq("id", showId)
      .select("*")
      .single();

    if (updateShowError) {
      throw new Error(updateShowError.message);
    }

    // 6. Refund pembayaran via Stripe
    const refundResponse = await stripe.refunds.create({
      payment_intent: paymentId,
    });

    if (refundResponse.status !== "succeeded") {
      throw new Error("Failed to issue refund");
    }

    return {
      success: true,
      message: "Booking cancelled and refunded successfully",
      show: updatedShowData,
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.message,
    };
  }
};

// === GET USER BOOKINGS ===
export const getUserInfoBookings = async (userId: string) => {
  const { data, error } = await supabase
    .from("bookings")
    .select("*, theatre:theatres(*), movie:movies(*), show:shows(*)")
    .eq("user_id", userId);

  if (error) {
    return {
      success: false,
      message: error.message,
      bookings: [],
    };
  }
  

  // 🟢 Debug isi data hasil query
  console.log("🔎 All bookings data:", data);

  // Filter bookings aktif (exclude cancelled/cancelling)
  const activeBookings = data.filter(
    (b) => !["cancelled", "cancelling"].includes(b.status?.toLowerCase())
  );

  // 🟢 Debug isi booking yang lolos filter
  console.log("✅ Active bookings:", activeBookings);

  const totalBookings = activeBookings.length;

  
  // Hitung total tiket yang dibeli
  const totalTickets = activeBookings.reduce(
    (sum, b) => sum + Number(b.seat_numbers?.length || 0),
    0
  );

  // Hitung total amount yang di-spend
  const amountSpent = activeBookings.reduce(
  (sum: number, b: IBooking) => sum + (b.total_amount || 0),
  0
);

  return {
    success: true,
    bookings: data,
    stats: {
      totalBookings,
      totalTickets,
      amountSpent,
    },
  };
};

export const getAllBookings = async () => {
  try {
    const { data, error } = await supabase
      .from("bookings")
      .select(`
        *,
        user:user_id (*),
        movie:movie_id(*),
        theatre:theatre_id(*),
        show:show_id(*)
      `);

    if (error) throw error;

    return { success: true, data };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
};