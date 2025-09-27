"use client";

import InfoMessage from "@/components/ui/functional/info-message";
import PageTittle from "@/components/ui/page-tittle";

import { IUserStore, useUserStore } from "@/app/store/user-store";
import React, { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { getUserInfoBookings } from "@/actions/booking";

interface Stats {
  totalBookings: number;
  totalTickets: number;
  amountSpent: number;
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function renderUserProperty(label: string, value: any) {
  return (
    <div className="flex justify-between border-b py-2" key={label}>
      <span className="font-semibold">{label}</span>
      <span>{value}</span>
    </div>
  );
}

export default function UserProfilePage() {
  const user = useUserStore((state: IUserStore) => state.user);
  const [stats, setStats] = useState<Stats>({
    totalBookings: 0,
    totalTickets: 0,
    amountSpent: 0,
  });

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;

      try {
        const res = await getUserInfoBookings(user.id);
        if (res.success && res.stats) {
          setStats(res.stats);
        }
      } catch (error) {
        console.error("Failed to fetch user stats:", error);
      }
    };
    fetchData();
  }, [user]);

  if (!user) return <p>Loading...</p>;

  const formattedAmountSpent = stats.amountSpent.toLocaleString("id-ID", {
    style: "currency",
    currency: "IDR",
  });

  return (
    <div>
      <div className="grid grid-cols-2 gap-6 p-8">
        <div className="bg-white rounded-2xl shadow-xl p-6">
          <h1 className="text-2xl font-bold mb-4">User Profile</h1>
          {renderUserProperty("Name", user.username)}
          {renderUserProperty("Email", user.email)}
          {renderUserProperty("Joined At", formatDate(user.created_at))}
        </div>

        <div>
          <Card className="mb-6 p-5 px-10 shadow-xl">
            {renderUserProperty("Total Bookings", stats.totalBookings)}
          </Card>
          <Card className="mb-6 p-5 px-10 shadow-xl">
            {renderUserProperty("Total Tickets", stats.totalTickets)}
          </Card>
          <Card className="mb-6 p-5 px-10 shadow-xl">
            {renderUserProperty("Amount Spent", formattedAmountSpent)}
          </Card>
          <Card className="mb-6 p-5 px-10 shadow-xl">
            {renderUserProperty("Shows", stats.totalBookings)}
          </Card>
        </div>
      </div>
    </div>
  );
}
