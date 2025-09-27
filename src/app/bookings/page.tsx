"use client";

import React, { useEffect, useState } from "react";
import PageTittle from "@/components/ui/page-tittle";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { IBooking } from "@/interface";
import { cancelBooking, getUserBookings } from "@/actions/booking";
import { toast } from "sonner";
import { useUserStore, IUserStore } from "@/app/store/user-store";
import dayjs from "dayjs";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button";
function UserBookingsPage() {
    const [bookings, setBookings] = useState<IBooking[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const { user } = useUserStore() as IUserStore;
    const [showCancelModal, setShowCancelModal] = React.useState<boolean>(false);
    const [selectedBookings, setSelectedBookings] = React.useState<IBooking | null>(null);
    const [cancelling, setCancelling] = React.useState<boolean>(false);
    const fetchBookings = async () => {
        try {
            setLoading(true);
            const response: any = await getUserBookings(user!.id);
            if (!response.success) throw new Error(response.message);
            setBookings(response.data || []);
        } catch (error: any) {
            toast.error(error.message);
        } finally {
            setLoading(false);
        }
    };
    const handleCancelBooking = async () => {
        try {
            setCancelling(true);

            const response = await cancelBooking(
                selectedBookings!.id,
                selectedBookings!.show?.id,
                selectedBookings!.seat_numbers,
                selectedBookings?.payment_id!
            );

            if (!response.success) {
                throw new Error(response.message);
            }

            // ✅ Optimistic update
            setBookings((prev) =>
                prev.map((b) =>
                    b.id === selectedBookings!.id
                        ? { ...b, status: "cancelled" }
                        : b
                )
            );

            toast.success("Booking cancelled successfully");

            // 🔑 Refetch supaya data sync dengan server
            fetchBookings();
        } catch (error: any) {
            toast.error(error.message);
        } finally {
            setCancelling(false);
            setShowCancelModal(false);
            setSelectedBookings(null);
        }
    };


    useEffect(() => {
        if (user) fetchBookings();
    }, [user]);

    const columns = ["Theatre", "Movie", "Show", , "Amount", "Seats", "Status", "Actions"];

    const formatDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleDateString("id-ID", {
            weekday: "short",
            year: "numeric",
            month: "short",
            day: "numeric",
        });
    };

    const formatTime = (timeStr: string) => {
        return new Date(`1970-01-01T${timeStr}`).toLocaleTimeString("id-ID", {
            hour: "2-digit",
            minute: "2-digit",
        });
    };
    const isFutureShow = (booking: IBooking) => {
        if (!booking.show?.date || !booking.show?.time) return false;
        const showDateTime = dayjs(`${booking.show.date}T${booking.show.time}`);
        return showDateTime.isAfter(dayjs());
    };


    return (
        <div>
            <PageTittle tittle="My Bookings" />

            <Table>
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
                    {loading ? (
                        <TableRow>
                            <TableCell colSpan={columns?.length ?? 4}>Loading...</TableCell>
                        </TableRow>
                    ) : bookings.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={columns?.length ?? 4}>
                                No bookings found
                            </TableCell>
                        </TableRow>
                    ) : (
                        bookings.map((booking) => (
                            <TableRow key={booking.id}>
                                <TableCell>{booking.theatre?.name ?? "-"}</TableCell>
                                <TableCell>{booking.movie?.name ?? "-"}</TableCell>
                                <TableCell>
                                    {booking.show?.date && booking.show?.time
                                        ? `${formatDate(booking.show.date)} - ${formatTime(
                                            booking.show.time
                                        )}`
                                        : "-"}
                                </TableCell>

                                <TableCell>
                                    {booking.total_amount != null
                                        ? new Intl.NumberFormat("id-ID", {
                                            style: "currency",
                                            currency: "IDR",
                                        }).format(booking.total_amount)
                                        : "-"}
                                </TableCell>
                                <TableCell>
                                    <div className="flex flex-wrap gap-2 w-50">
                                        {booking.seat_numbers?.map((seat) => (
                                            <span
                                                key={seat}
                                                className="border border-teal-600  text-black  w-8 h-8 flex items-center justify-center rounded"
                                            >
                                                {seat}
                                            </span>
                                        ))}
                                    </div>
                                </TableCell>

                                <TableCell>{booking.status.toUpperCase()}</TableCell>
                                <TableCell>
                                    <div className="flex items-center gap-5">
                                        {isFutureShow(booking) && booking.status.toLowerCase() === "booked" && (
                                            <span
                                                className="text-sm text-red-500 underline cursor-pointer py-5"
                                                onClick={() => {
                                                    setSelectedBookings(booking);
                                                    setShowCancelModal(true);
                                                }}
                                            >
                                                Cancel
                                            </span>
                                        )}
                                    </div>
                                </TableCell>

                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>
            <Dialog open={showCancelModal}
                onOpenChange={setShowCancelModal}

            >
                <form>

                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Cancel Booking</DialogTitle>
                            <DialogDescription className="mt-5">
                                Are you Sure You want to Cancel this Booking?
                            </DialogDescription>
                            <div className="text-red-600 text-sm mt-2">This Action Cannot be Undone</div>
                        </DialogHeader>
                        <div className="flex justify-end gap-4">
                            <Button variant={"outline"}>Close</Button>
                            <Button onClick={handleCancelBooking} variant={"destructive"} disabled={cancelling}>Yes , Cancel</Button>
                        </div>
                    </DialogContent>
                </form>
            </Dialog>
        </div>
    );
}

export default UserBookingsPage;
