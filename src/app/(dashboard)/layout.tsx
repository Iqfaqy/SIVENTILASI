import Link from "next/link";
import { AlertTriangle, Database, RefreshCw } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { AppShell } from "@/components/layout/AppShell";

export const dynamic = "force-dynamic";

function getSafeDbDiagnosis(err: unknown): { title: string; detail: string } {
  const message = err instanceof Error ? err.message : String(err);
  const dbUrl = (process.env.DATABASE_URL ?? "").trim();

  if (!dbUrl) {
    return {
      title: "Variabel DATABASE_URL Belum Diatur",
      detail:
        "Tambahkan Environment Variable DATABASE_URL berisi URL koneksi MySQL Cloud di pengaturan proyek Vercel (Settings → Environment Variables), lalu Redeploy.",
    };
  }

  if (dbUrl.startsWith('"') || dbUrl.startsWith("'")) {
    return {
      title: "DATABASE_URL Mengandung Tanda Kutip",
      detail:
        "Hapus tanda kutip di awal/akhir nilai DATABASE_URL pada Vercel Environment Variables (langsung mulai dengan mysql://...), lalu Redeploy.",
    };
  }

  if (dbUrl.startsWith("postgres://") || dbUrl.startsWith("postgresql://")) {
    return {
      title: "DATABASE_URL Menggunakan PostgreSQL, Bukan MySQL",
      detail:
        "Aplikasi SiVentilasi menggunakan Prisma MySQL. Ganti DATABASE_URL dengan URL database MySQL Cloud yang diawali mysql://...",
    };
  }

  if (dbUrl.startsWith("jdbc:") || dbUrl.startsWith("mysql ") || !dbUrl.startsWith("mysql://")) {
    return {
      title: "Format DATABASE_URL Harus Diawali mysql://",
      detail:
        "Nilai DATABASE_URL Anda saat ini tidak diawali mysql:// (misalnya menempelkan perintah CLI mysql, format JDBC, atau tanpa protokol). Gunakan format: mysql://USER:PASSWORD@HOST:PORT/NAMA_DB?sslaccept=strict",
    };
  }

  if (dbUrl.includes("localhost") || dbUrl.includes("127.0.0.1")) {
    return {
      title: "DATABASE_URL Masih Mengarah ke localhost",
      detail:
        "Server Vercel tidak bisa mengakses MySQL di localhost laptop. Gunakan database MySQL Cloud (misal TiDB Cloud, Aiven, atau Railway) pada Environment Variable DATABASE_URL.",
    };
  }

  if (message.includes("P2021") || message.includes("doesn't exist")) {
    return {
      title: "Tabel Database Belum Dibuat",
      detail:
        "Database sudah terhubung, tetapi tabel User/Inspection belum ada. Jalankan migrasi Prisma (npx prisma migrate deploy) atau redeploy proyek ini agar migrasi otomatis berjalan.",
    };
  }

  if (message.includes("TLS") || message.includes("SSL")) {
    return {
      title: "Koneksi SSL/TLS Database Gagal",
      detail:
        "Pastikan URL MySQL pada DATABASE_URL menyertakan parameter SSL yang sesuai untuk Prisma, misalnya ?sslaccept=strict.",
    };
  }

  if (message.includes("P1000") || message.includes("Access denied")) {
    return {
      title: "Autentikasi Database Ditolak",
      detail:
        "Periksa kembali username, password, dan nama database pada Environment Variable DATABASE_URL Anda.",
    };
  }

  return {
    title: "Koneksi ke Database MySQL Gagal",
    detail:
      "Aplikasi tidak dapat menghubungi database MySQL. Pastikan server database aktif, menerima koneksi publik, dan DATABASE_URL sudah benar.",
  };
}

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  try {
    const user = await getCurrentUser();
    return <AppShell user={user}>{children}</AppShell>;
  } catch (error) {
    console.error("DashboardLayout database error:", error);
    const diagnosis = getSafeDbDiagnosis(error);

    return (
      <div className="flex min-h-screen items-center justify-center bg-surface p-4">
        <div className="w-full max-w-lg rounded-2xl border border-red-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <Database className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-red-600">
                Gangguan Koneksi Database
              </p>
              <h1 className="mt-1 text-lg font-bold text-slate-900">
                {diagnosis.title}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {diagnosis.detail}
              </p>
            </div>
          </div>

          <div className="mt-5 flex items-start gap-2.5 rounded-xl bg-amber-50 p-3.5 text-xs text-amber-900">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <p>
              Anda juga dapat membuka endpoint diagnostik{" "}
              <Link href="/api/health" className="font-semibold underline">
                /api/health
              </Link>{" "}
              untuk melihat status koneksi database secara ringkas.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
            <Link
              href="/api/health"
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cek /api/health
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <RefreshCw className="h-4 w-4" />
              Muat Ulang
            </Link>
          </div>
        </div>
      </div>
    );
  }
}
