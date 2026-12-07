import { NextResponse } from "next/server";

export function middleware() {
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/login",
    "/dashboard/:path*",
    "/inspeksi/:path*",
    "/analisis/:path*",
    "/laporan/:path*",
    "/pengaturan/:path*",
  ],
};
