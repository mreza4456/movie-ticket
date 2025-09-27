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
import { cancelBooking, getAllBookings } from "@/actions/booking"; // 🔑 ganti ke getAllBookings
import { toast } from "sonner";
import dayjs from "dayjs";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

function AdminBookingsPage() {
    const [bookings, setBookings] = useState<IBooking[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [showCancelModal, setShowCancelModal] = React.useState<boolean>(false);
    const [selectedBookings, setSelectedBookings] = React.useState<IBooking | null>(null);
    const [cancelling, setCancelling] = React.useState<boolean>(false);

    const fetchBookings = async () => {
        try {
            setLoading(true);
            const response: any = await getAllBookings(); // 🔑 Ambil semua bookings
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

            // 🔑 Refetch supaya sync server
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
        fetchBookings();
    }, []);

    // 🔑 Tambah kolom User
    const columns = ["User", "Theatre", "Movie", "Show", "Amount", "Seats", "Status","Waktu Pemesanan"];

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

    return (
        <div>
            <PageTittle tittle="All Bookings (Admin)" />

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
                                {/* 🔑 User info */}
                                <TableCell>
                                    {booking.user
                                        ? `${booking.user.username}`
                                        : "-"}
                                </TableCell>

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
                                    {booking.seat_numbers?.map((seat) => (
                                        <span
                                            key={seat}
                                            className="bg-primary text-white px-2 py-1 rounded mr-2 mb-1"
                                        >
                                            {seat}
                                        </span>
                                    ))}
                                </TableCell>
                                <TableCell>{booking.status.toUpperCase()}</TableCell>
                                <TableCell>{formatDate(booking.created_at)}</TableCell>
                              
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>

            
        </div>
    );
}

export default AdminBookingsPage;
