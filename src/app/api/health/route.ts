import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({
      status: "ok",
      app: "SiVentilasi",
      database: "connected",
    });
  } catch {
    return NextResponse.json(
      {
        status: "error",
        app: "SiVentilasi",
        database: "disconnected",
      },
      { status: 500 }
    );
  }
}
