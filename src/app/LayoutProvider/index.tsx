"use client";

import { usePathname } from "next/navigation";
import React from "react";
import AdminLayout from "./AdminLayout";
import AppLayout from "./AppLayout";


function LayoutProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // Route admin → /admin/...
  const isAdminRoute = pathname.startsWith("/admin");
  // Route user → selain admin, tapi masih private (/dashboard, /profile, dll)


  if (isAdminRoute) {
    return <AdminLayout>{children}</AdminLayout>;
  }

  // default → public pages (login, register, landing)
  return <AppLayout>{children}</AppLayout>;
}

export default LayoutProvider;
