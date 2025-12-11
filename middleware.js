import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

export async function middleware(req) {
  const { pathname } = req.nextUrl;
  const token = await getToken({ req, secret: "LITERA_DEV_SECRET_12345" });

  // belum login
  if (!token) {
    return NextResponse.redirect(new URL("/masuk", req.url));
  }

  // ===========================
  // ADMIN RULE
  // ===========================
  if (token.role === "admin") {
    if (pathname.startsWith("/petugas") || pathname.startsWith("/homepage")) {
      return NextResponse.redirect(new URL("/admin", req.url));
    }
  }

  // ===========================
  // PETUGAS RULE
  // ===========================
  if (token.role === "petugas") {
    if (pathname.startsWith("/admin") || pathname.startsWith("/homepage")) {
      return NextResponse.redirect(new URL("/petugas", req.url));
    }
  }

  // ===========================
  // SISWA RULE
  // ===========================
  if (token.role === "siswa") {
    if (pathname.startsWith("/admin") || pathname.startsWith("/petugas")) {
      return NextResponse.redirect(new URL("/homepage", req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/petugas/:path*"], // ❌ HAPUS /homepage
};
