"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="id">
      <body className="flex min-h-screen items-center justify-center bg-slate-50 p-4 text-slate-900">
        <div className="w-full max-w-md rounded-2xl border border-red-200 bg-white p-6 text-center shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">
            Terjadi Kesalahan Server
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Silakan periksa koneksi database MySQL pada konfigurasi Vercel
            (`DATABASE_URL`) atau cek endpoint `/api/health`.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <a
              href="/api/health"
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
            >
              Cek /api/health
            </a>
            <button
              type="button"
              onClick={() => reset()}
              className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white"
            >
              Muat Ulang
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
