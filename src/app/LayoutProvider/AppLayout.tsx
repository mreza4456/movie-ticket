"use client"

import React from "react"
import Link from "next/link"
import Navbar from "@/components/ui/navbar"
import { usePathname, useRouter } from "next/navigation";
import { IMovie } from "@/interface";
function AppLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const router = useRouter();
if (
  (pathname?.startsWith("/movies/") && pathname !== "/movies") || 
  pathname === "/login" || 
  pathname === "/register"
) {
  return <>{children}</>;
}



    return (
        <div className="min-h-screen flex flex-col">
            {/* Navbar */}
            <Navbar />

            {/* Main Content */}
            <main className="flex-1 p-6 bg-gray-50">
                {children}
            </main>

            {/* Footer */}
            <footer className="bg-[#006563] text-white mt-100 shadow">
                <div className="max-w-6xl mx-auto px-6 py-10 grid grid-cols-1 md:grid-cols-3 gap-10">
                    {/* Deskripsi Website */}
                    <div>
                        <h2 className="text-[#E4BB97] text-2xl font-serif mb-5">
                            CINEMA<span className="text-bold text-3xl">XXI</span>
                        </h2>
                        <p className="text-sm leading-relaxed">
                            adalah platform pemesanan tiket bioskop online yang
                            memudahkan Anda menemukan film terbaru, jadwal tayang, serta pemilihan
                            kursi favorit Anda. Nikmati pengalaman menonton terbaik dengan mudah
                            dan cepat.
                        </p>
                    </div>

                    {/* Navigasi */}
                    <div>
                        <h3 className="text-xl font-semibold mb-4">Navigasi</h3>
                        <ul className="space-y-2 text-sm">
                            <li><a href="/" className="hover:underline">Home</a></li>
                            <li><a href="/movies" className="hover:underline">Movies</a></li>
                            <li><a href="/login" className="hover:underline">Login</a></li>
                            <li><a href="/register" className="hover:underline">Register</a></li>
                        </ul>
                    </div>

                    {/* Kontak */}
                    <div>
                        <h3 className="text-xl font-semibold mb-4">Kontak</h3>
                        <ul className="space-y-2 text-sm">
                            <li>Email: support@cinemaxxi.com</li>
                            <li>Phone: +62 812-3456-7890</li>
                            <li>Alamat: Jakarta, Indonesia</li>
                        </ul>
                    </div>
                </div>

                {/* Copyright */}
                <div className="border-t border-white/20 mt-8 pt-4 text-center text-xs text-gray-200">
                    © {new Date().getFullYear()} CINEMAXXI. All Rights Reserved.
                </div>
            </footer>

        </div>
    )
}

export default AppLayout
