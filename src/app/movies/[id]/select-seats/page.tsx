"use client";

import React from "react";
import { useParams, useSearchParams, useRouter } from "next/navigation";

import { getMovieById } from "@/actions/movie";
import { getShowById, updateShow } from "@/actions/show";
import { getTheatreById } from "@/actions/theatre";

import InfoMessage from "@/components/ui/functional/info-message";
import SeatSelection from "../../_components/seat-selection";

import { IBooking, IMovie, IShow, ITheatre } from "@/interface";
import PageTittle from "@/components/ui/page-tittle";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { getStripeClientSecret } from "@/actions/payment";

import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import CheckoutForm from "../../_components/checkout-form";
import { IUserStore, useUserStore } from "@/app/store/user-store";
import { createBooking } from "@/actions/booking";
import {  User2 } from "lucide-react";
import Link from "next/link";
// pastikan env sudah diisi NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

function formatDate(dateStr: string) {
  const date = new Date(dateStr);
  return date.toLocaleDateString("id-ID", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function formatTime(timeStr: string) {
  const date = new Date(`1970-01-01T${timeStr}`);
  return date.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function SelectSeats() {
  const [loading, setLoading] = React.useState(false);
  const [movie, setMovie] = React.useState<IMovie | null>(null);
  const [theatre, setTheatre] = React.useState<ITheatre | null>(null);
  const [show, setShow] = React.useState<IShow | null>(null);
  const [selectedSeats, setSelectedSeats] = React.useState<number[]>([]);
  const [error, setError] = React.useState<string | null>(null);
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const [fetchingClientSecret, setFetchingClientSecret] = React.useState(false);
  const [clientSecret, setClientSecret] = React.useState<string | null>(null);
  const [openCheckout, setOpenCheckout] = React.useState(false);
  const { user } = useUserStore() as IUserStore;

  // ✅ Redirect ke login kalau user belum ada
  React.useEffect(() => {
    if (!user) {
      toast.error("Silakan login terlebih dahulu");
      router.push("/login");
    }
  }, [user, router]);

  const fetchData = async () => {
    try {
      setLoading(true);

      const [movieResponse, theatreResponse, showResponse] = await Promise.all([
        getMovieById(params.id as string),
        getTheatreById(searchParams.get("theatreId") as string),
        getShowById(searchParams.get("showId") as string),
      ]);

      if (!movieResponse.success || !theatreResponse.success || !showResponse.success) {
        throw new Error(
          movieResponse.message ||
          theatreResponse.message ||
          showResponse.message ||
          "Failed to fetch data"
        );
      }

      setMovie(movieResponse.data);
      setTheatre(theatreResponse.data);
      setShow(showResponse.data);
    } catch (error: any) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const getClientSecret = async () => {
    try {
      setFetchingClientSecret(true);
      const response = await getStripeClientSecret(
        selectedSeats.length * (show?.ticket_price || 0)
      );

      if (!response?.success) {
        throw new Error(response?.message || "failed to get payment client secret");
      }

      setClientSecret(response.data);
      setOpenCheckout(true);
    } catch (error: any) {
      toast.error(error.message || "failed to get payment client secret");
    } finally {
      setFetchingClientSecret(false);
    }
  };

  const onPaymentSuccess = async (paymentId: string) => {
    try {
      if (!user) throw new Error("User tidak ditemukan, silakan login ulang");

      const payload: Partial<IBooking> = {
        user_id: user.id,
        show_id: show?.id || "",
        theatre_id: theatre?.id || "",
        movie_id: movie?.id || "",
        seat_numbers: selectedSeats,
        total_tickets: selectedSeats.length,
        total_amount: selectedSeats.length * (show?.ticket_price || 0),
        payment_id: paymentId,
        status: "booked",
      };

      const response = await createBooking(payload);
      if (!response?.success) {
        throw new Error(response?.message || "Failed to create booking");
      }

      // update the show with booked seats
      const existingBookedSeats = show?.booked_seats || [];
      const updatedBookedSeats = [...existingBookedSeats, ...selectedSeats];

      const showUpdateResponse = await updateShow(show!.id, {
        ...show,
        booked_seats: updatedBookedSeats,
        available_seats: theatre!.capacity - updatedBookedSeats.length || 0,
      });

      if (!showUpdateResponse.success) {
        throw new Error(showUpdateResponse.message || "Failed to update show");
      }

      toast.success("Your booking is successful!");
      router.push("/bookings");
    } catch (error: any) {
      toast.error(error.message || "Failed to create booking");
    }
  };

  React.useEffect(() => {
    fetchData();
  }, []);

  if (loading) return <span className="loader"></span>;
  if (error) return <InfoMessage message={error} />;

  const options: any = {
    clientSecret: clientSecret,
  };

  if (movie && theatre && show) {
    return (
      <div>
        <nav className="flex justify-between items-center px-10 mb-15">
          <Link href="/"><h1 className=" text-[#E4BB97] text-2xl font-serif ">
            CINEMA<span className="text-bold text-3xl">XXI</span>
          </h1></Link>
          <div className="flex space-x-6 px-5 py-3 items-center">
            {!user ? (
              <>
                <Link
                  href="/auth/login"
                  className="hover:text-[#006563] transition"
                >
                  Login
                </Link>
                <Link
                  href="/auth/register"
                  className="bg-teal-600 rounded-full text-white px-4 py-1"
                >
                  Buat Akun
                </Link>
              </>
            ) : (
              <div className="flex">
                <User2 /><span className="font-medium">{user.username}</span>
              </div>

            )}
          </div>
        </nav>


        <div className="w-full max-w-7xl mx-auto">
          <PageTittle tittle="Select Seats" />
          <div className="flex flex-col gap-5 mt-15">


            {/* Grid utama: 70% kiri, 30% kanan */}
            <div className="grid grid-cols-1 md:grid-cols-[70%_30%] gap-6">
              {/* Kiri = Seat Selection */}
              <Card className="p-6">
                <Card className="flex justify-center items-center shadow-md bg-gray-100 mb-6 p-3">
                  Screen
                </Card>
                <SeatSelection
                  show={show}
                  theatre={theatre}
                  movie={movie}
                  selectedSeats={selectedSeats}
                  setSelectedSeats={setSelectedSeats}
                />
              </Card>

              {/* Kanan = Info + Harga + Payment */}
              <div className="flex flex-col gap-6">
                <Card className="p-5 border bg-gray-200 border-gray-400 rounded-lg">
                  <h1 className="text-lg font-bold">{movie.name}</h1>
                  <p className="text-sm text-gray-600">
                    {theatre.name} - {formatDate(show.date)} {formatTime(show.time)}
                  </p>
                </Card>

                {/* Ringkasan booking */}
                <Card className="p-5 flex flex-col gap-3">
                  <p className="text-sm">
                    Selected Seats: {selectedSeats.map((seat) => seat).join(", ") || "-"}
                  </p>
                  <p className="text-base">
                    Total Price:{" "}
                    <span className="font-bold">
                      Rp.{selectedSeats.length * show.ticket_price}
                    </span>
                  </p>

                  <Button
                    className="w-full mt-2"
                    disabled={selectedSeats.length === 0 || fetchingClientSecret}
                    onClick={getClientSecret}
                  >
                    Book Now
                  </Button>
                </Card>

                {/* Payment */}
                {clientSecret && (
                  <Elements stripe={stripePromise} options={options}>
                    <CheckoutForm
                      openCheckout={openCheckout}
                      setOpenCheckout={setOpenCheckout}
                      onPaymentSuccess={onPaymentSuccess}
                    />
                  </Elements>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return <InfoMessage message="No data found" />;
}

export default SelectSeats;
