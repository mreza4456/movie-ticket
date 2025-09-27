import { NextResponse, NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  try {
    const { pathname } = request.nextUrl;
    const token = request.cookies.get("jwt_token")?.value || "";
    const role = request.cookies.get("user_role")?.value || "";

    const isPrivate =
      pathname.startsWith("/user") || pathname.startsWith("/admin");

    const isAuthPage =
      pathname.startsWith("/login") || pathname.startsWith("/register");

    // 🔒 Jika route private tapi tidak ada token, redirect ke login
    if (isPrivate && !token) {
      return NextResponse.redirect(new URL("/login", request.url));
    }

    // 🔐 Jika sudah login dan coba akses /login atau /register, redirect sesuai role
    if (isAuthPage && token) {
      if (role === "admin") {
        return NextResponse.redirect(new URL("/admin/dashboard", request.url));
      }
      if (role === "user") {
        return NextResponse.redirect(new URL("/", request.url));
      }
    }

    // 🚫 Jika user biasa coba akses /admin → tendang ke "/"
    if (pathname.startsWith("/admin") && role === "user") {
      return NextResponse.redirect(new URL("/", request.url));
    }

    // ✅ Lanjutkan request normal
    return NextResponse.next();
  } catch (error) {
    console.error("Middleware error:", error);
    return NextResponse.redirect(new URL("/login", request.url));
  }
}

export const config = {
  matcher: [
    "/((?!_next|.*\\.(?:html|css|js|json|jpg|jpeg|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
