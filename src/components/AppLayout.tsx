"use client";

import { useState, useEffect } from "react";
import Navbar from "./ui/navbar";

import { usePathname, useRouter } from "next/navigation";

export default function AppLayout({ children }: { children: React.ReactNode }) {
 

  return (
   
    <div>
        <Navbar/>
    </div>
  );
}
