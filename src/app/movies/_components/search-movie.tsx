"use client";

import { Input } from "@/components/ui/input";
import { Search, X, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useState } from "react";

function SearchMovies() {
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [isSearching, setIsSearching] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSearching(true);

    if (searchTerm.trim()) {
      router.push(`/movies?search=${searchTerm}`);
    } else {
      router.push(`/movies`);
    }

    // biar spinner keliatan sebentar
    setTimeout(() => setIsSearching(false), 500);
  };

  const clearSearch = () => {
    setSearchTerm("");
    router.push(`/movies`);
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-xl w-full mx-auto">
      <label
        htmlFor="search-movies"
        className="mb-2 text-sm font-medium text-slate-900 sr-only"
      >
        Search Movies
      </label>
      <div className="relative">
        {/* Icon Search di kiri */}
        <div className="absolute inset-y-0 left-0 flex items-center ps-4 pointer-events-none">
          <Search className="w-6 h-6 text-gray-900" />
        </div>

        {/* Input */}
        <Input
          id="search-movies"
          type="search"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search Movies..."
          className="block w-full py-5 pl-12 pr-12 text-lg text-slate-900 shadow-xl rounded-full
          bg-gray-100 placeholder-slate-900 focus:ring-teal-600 focus:border-teal-600
          [&::-webkit-search-cancel-button]:hidden [&::-ms-clear]:hidden [&::-ms-reveal]:hidden"
        />

        {/* X atau Loader */}
        {searchTerm && (
          <button
            type="button"
            onClick={clearSearch}
            className="absolute inset-y-0 right-0 flex items-center pr-4 text-gray-700 hover:text-gray-900"
          >
            {isSearching ? (
              <Loader2 className="w-6 h-6 animate-spin" />
            ) : (
              <X className="w-6 h-6" />
            )}
          </button>
        )}
      </div>
    </form>
  );
}

export default SearchMovies;
