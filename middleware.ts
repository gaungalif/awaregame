import { auth } from "@/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  const { nextUrl, auth: session } = req;
  const isLoggedIn = !!session?.user;
  const isAdmin = (session?.user as { role?: string } | undefined)?.role === "ADMIN";

  // Protect /game routes — harus login
  if (nextUrl.pathname.startsWith("/game") && !isLoggedIn) {
    return NextResponse.redirect(new URL("/login", nextUrl));
  }

  // Protect /admin routes — harus admin
  if (nextUrl.pathname.startsWith("/admin")) {
    if (!isLoggedIn) return NextResponse.redirect(new URL("/login", nextUrl));
    if (!isAdmin) return NextResponse.redirect(new URL("/game", nextUrl));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/game/:path*", "/admin/:path*"],
};
