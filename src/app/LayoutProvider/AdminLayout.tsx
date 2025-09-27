"use client";
import { IUserStore, useUserStore } from "@/app/store/user-store";
import React from "react";
import Link from "next/link";
import {
  Clapperboard,
  Home,
  ListCheck,
  LogOut,
  PlayCircle,
  Ticket,
  Users,
} from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { logoutUser } from "@/actions/users";
import { Button } from "@/components/ui/button";

function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user } = useUserStore() as IUserStore;
  const pathname = usePathname();
  const router = useRouter();

  const menuItems = [
    { name: "Dashboard", href: "/admin/dashboard", icon: Home },
    { name: "Movies", href: "/admin/movies", icon: Clapperboard },
    { name: "Theaters", href: "/admin/theatres", icon: ListCheck },
    { name: "Shows", href: "/admin/shows", icon: PlayCircle },
    { name: "Bookings", href: "/admin/bookings", icon: Ticket },
    { name: "User", href: "/admin/users", icon: Users },
  ];
  const handleLogout = async () => {
      const res = await logoutUser();
      if (res.success) {
        router.push("/login"); // redirect ke login
      } else {
        alert(res.message);
      }
    };

  return (
    <div className="h-screen flex">
      {/* Sidebar (fixed) */}
      <aside className="fixed left-0 top-0 h-screen w-64 bg-primary text-white flex flex-col p-6">
        <h1 className="text-2xl font-bold mb-8">CinemaXX1</h1>
        <nav className="flex flex-col gap-4">
          {menuItems.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center text-md font-semibold p-2 rounded-lg hover:bg-white/10 ${
                pathname === item.href ? "text-yellow-300" : "text-white"
              }`}
            >
              <item.icon className="mr-3" /> {item.name}
            </Link>
          ))}
          
        </nav>
      </aside>

      {/* Main content area (beri padding kiri biar gak ketiban sidebar) */}
      <main className="flex-1 bg-gray-100 ml-64">
        {/* Topbar */}
        <header className="flex justify-end items-center p-4 shadow bg-white sticky top-0 z-10">
          <span className="text-gray-700">{user?.username}</span>
           <Button className="items-center text-md font-semibold p-2 rounded-lg " onClick={handleLogout}>Logout <span><LogOut/></span></Button>
        </header>

        {/* Konten halaman */}
        <div className="p-6">{children}</div>
      </main>
    </div>
  );
}

export default AdminLayout;
