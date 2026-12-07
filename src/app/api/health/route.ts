import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

function classifyDbError(err: unknown): { code: string; hint: string } {
  const dbUrl = (process.env.DATABASE_URL ?? "").trim();

  if (!dbUrl) {
    return {
      code: "MISSING_DATABASE_URL",
      hint: "Environment variable DATABASE_URL belum diatur di Vercel.",
    };
  }
  if (dbUrl.startsWith('"') || dbUrl.startsWith("'")) {
    return {
      code: "QUOTED_DATABASE_URL",
      hint: "Hapus tanda kutip di awal/akhir nilai DATABASE_URL pada Vercel Environment Variables.",
    };
  }
  if (dbUrl.startsWith("postgres://") || dbUrl.startsWith("postgresql://")) {
    return {
      code: "WRONG_PROTOCOL_POSTGRES",
      hint: "DATABASE_URL menggunakan PostgreSQL, padahal aplikasi ini menggunakan MySQL (wajib diawali mysql://).",
    };
  }
  if (dbUrl.startsWith("jdbc:")) {
    return {
      code: "WRONG_PROTOCOL_JDBC",
      hint: "Format JDBC tidak didukung Prisma. Gunakan format mysql://USER:PASSWORD@HOST:PORT/NAMA_DB",
    };
  }
  if (dbUrl.startsWith("mysql ")) {
    return {
      code: "CLI_COMMAND_NOT_URL",
      hint: "Anda menempelkan perintah CLI mysql, bukan URL. Gunakan format mysql://USER:PASSWORD@HOST:PORT/NAMA_DB",
    };
  }
  if (!dbUrl.startsWith("mysql://")) {
    return {
      code: "INVALID_PROTOCOL",
      hint: "DATABASE_URL wajib diawali protokol mysql:// (contoh: mysql://USER:PASSWORD@HOST:PORT/siventilasi?sslaccept=strict).",
    };
  }

  const message = err instanceof Error ? err.message : String(err);
  const codeMatch = message.match(/\bP\d{4}\b/);
  const code = codeMatch ? codeMatch[0] : "DB_ERROR";

  if (message.includes("P2021") || message.includes("doesn't exist")) {
    return {
      code: "P2021",
      hint: "Tabel database belum dibuat. Jalankan prisma migrate deploy atau redeploy setelah DATABASE_URL benar.",
    };
  }
  if (message.includes("TLS") || message.includes("SSL")) {
    return {
      code: "TLS_ERROR",
      hint: "Koneksi SSL gagal. Pastikan parameter ?sslaccept=strict sesuai di DATABASE_URL.",
    };
  }
  if (message.includes("P1001") || message.includes("Can't reach")) {
    return {
      code: "P1001",
      hint: "Server MySQL tidak terjangkau dari Vercel (pastikan bukan localhost dan izinkan akses publik).",
    };
  }
  if (message.includes("P1000") || message.includes("Access denied")) {
    return {
      code: "P1000",
      hint: "Username atau password database MySQL pada DATABASE_URL tidak valid.",
    };
  }
  return {
    code,
    hint: "Gagal terhubung ke database MySQL. Periksa log server Vercel untuk detail lengkap.",
  };
}

export async function GET() {
  const dbUrl = (process.env.DATABASE_URL ?? "").trim();
  const envStatus = {
    hasDatabaseUrl: Boolean(dbUrl),
    startsWithMysqlProtocol: dbUrl.startsWith("mysql://"),
    hasAuthSecret: Boolean(process.env.AUTH_SECRET),
    isLocalhostUrl: Boolean(
      dbUrl && (dbUrl.includes("localhost") || dbUrl.includes("127.0.0.1"))
    ),
  };

  try {
    await prisma.$queryRaw`SELECT 1`;
    const userCount = await prisma.user.count();
    const inspectionCount = await prisma.inspection.count();
    return NextResponse.json({
      status: "ok",
      app: "SiVentilasi",
      database: "connected",
      counts: { users: userCount, inspections: inspectionCount },
      env: envStatus,
    });
  } catch (error) {
    const diag = classifyDbError(error);
    return NextResponse.json(
      {
        status: "error",
        app: "SiVentilasi",
        database: "disconnected",
        errorCode: diag.code,
        hint: diag.hint,
        env: envStatus,
      },
      { status: 500 }
    );
  }
}
