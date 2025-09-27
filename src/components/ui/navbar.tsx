"use client"

import { Sheet, SheetTrigger, SheetContent } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import SearchMovies from "@/app/movies/_components/search-movie"
import {
  MapPin,
  Megaphone,
  Play,
  User,
  ChevronDown,
  ChevronUp,
  Filter,
  LogOut,
} from "lucide-react"
import { IUserStore, useUserStore } from "@/app/store/user-store"
import { useState } from "react"
import { logoutUser } from "@/actions/users"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useRouter } from "next/navigation"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { movieGenres } from "@/constants"

export default function Navbar() {
const { user, clearUser } = useUserStore() as IUserStore

  
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [genreOpen, setGenreOpen] = useState(false)

const handleLogout = async () => {
  const res = await logoutUser()
  if (res.success) {
    clearUser() // pakai clearUser, bukan setUser(null)
    router.push("/login")
  } else {
    alert(res.message)
  }
}


  return (
    <div>
      {/* Header atas */}
      <header className="flex h-20 w-full shrink-0 items-center px-4 md:px-6 bg-[#006563]">
        <Link href="/" className="mr-6 hidden lg:flex px-8" prefetch={false}>
          <h1 className="text-[#E4BB97] text-2xl font-serif">
            CINEMA<span className="text-bold text-3xl">XXI</span>
          </h1>
        </Link>

        <nav className="ml-auto hidden lg:flex gap-6 items-center">
          <SearchMovies />
        </nav>
      </header>

      {/* Navbar menu */}
      <div className="sticky top-0 z-50">
        <nav className="flex justify-between items-center px-6 bg-gray-200 shadow-xl">
          {/* Menu kiri */}
          <div className="flex items-center">
            <Link href="/movies">
              <div className="flex items-center text-[#006563] gap-2 p-4">
                <Play /> Now Playing
              </div>
            </Link>
            <Link href="/upcoming">
              <div className="flex items-center text-[#006563] p-4 gap-2">
                <Megaphone /> Upcoming
              </div>
            </Link>
            <Link href="/theatres">
              <div className="flex items-center text-[#006563] p-4 gap-2">
                <MapPin /> Theaters
              </div>
            </Link>

            {/* Genre Popover */}
            <Popover open={genreOpen} onOpenChange={setGenreOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="ghost"
                  className="flex items-center gap-2 text-[#006563] hover:bg-transparent"
                >
                  <Filter /> Genre
                  {genreOpen ? (
                    <ChevronUp size={16} strokeWidth={2} />
                  ) : (
                    <ChevronDown size={16} strokeWidth={2} />
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-48 p-2">
                <div className="flex flex-col gap-1">
                  {movieGenres.map((g) => (
                    <button
                      key={g}
                      onClick={() => {
                        router.push(`/movies?genre=${g}`)
                        setGenreOpen(false)
                      }}
                      className="px-3 py-2 text-left rounded-md hover:bg-gray-100"
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </PopoverContent>
            </Popover>
          </div>

          {/* Menu kanan (user / login) */}
          <div className="flex items-center">
            {user ? (
              <DropdownMenu open={open} onOpenChange={setOpen} modal={false}>
                <DropdownMenuTrigger asChild>
                  <button className="flex items-center gap-2 text-[#006563] font-medium focus:outline-none">
                    <User size={18} />
                    <span>{user.username}</span>
                    {open ? (
                      <ChevronUp size={16} strokeWidth={2} />
                    ) : (
                      <ChevronDown size={16} strokeWidth={2} />
                    )}
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="rounded-xl shadow-md"
                >
                  <DropdownMenuItem asChild>
                    <Link href="/profile">Profile</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/bookings">My Bookings</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={handleLogout}
                    className="text-red-600 flex justify-between items-center"
                  >
                    Logout <LogOut size={16} />
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="flex gap-2">
                <Link
                  href="/login"
                  className="text-teal-600 font-medium px-4 py-2 flex items-center justify-center rounded-lg "
                >
                  Login
                </Link>
                <span className="flex items-center justify-center text-gray-400 text-2xl">
                  |
                </span>
                <Link
                  href="/register"
                  className="text-teal-600 font-medium px-4 py-2 flex items-center justify-center rounded-lg "
                >
                  Buat Akun
                </Link>
              </div>
            )}
          </div>
        </nav>
      </div>
    </div>
  )
}
