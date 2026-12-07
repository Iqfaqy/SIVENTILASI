"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Eye, EyeOff, Loader2, Lock, Mail, ShieldCheck, Wind } from "lucide-react";
import { loginSchema, type LoginInput } from "@/lib/validations";
import { loginAction } from "@/actions/auth";

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (values: LoginInput) => {
    setSubmitting(true);
    setServerError(null);
    try {
      const result = await loginAction(values);
      if (!result.success) {
        const msg = result.error ?? "Gagal masuk ke sistem.";
        setServerError(msg);
        toast.error(msg);
        return;
      }

      toast.success("Login berhasil. Selamat datang di SiVentilasi!");
      router.push("/dashboard");
      router.refresh();
    } catch {
      setServerError("Terjadi kesalahan koneksi. Silakan coba kembali.");
      toast.error("Terjadi kesalahan koneksi.");
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoAccount = (email: string, password: string) => {
    setValue("email", email, { shouldValidate: true });
    setValue("password", password, { shouldValidate: true });
    setServerError(null);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 via-slate-50 to-blue-100 p-4">
      <div className="w-full max-w-md space-y-6">
        {/* Header Branding */}
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-600/20">
            <Wind className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
            SiVentilasi
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Sistem Informasi Inspeksi dan Pemantauan Ventilasi Rumah
          </p>
        </div>

        {/* Kartu Login */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-slate-900">
              Masuk ke Akun Anda
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Gunakan email dan password petugas atau administrator yang terdaftar.
            </p>
          </div>

          {serverError && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="nama@siventilasi.id"
                  {...register("email")}
                  className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Masukkan password"
                  {...register("password")}
                  className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-10 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword
                      ? "Sembunyikan password"
                      : "Tampilkan password"
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {errors.password.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Masuk ke SiVentilasi
            </button>

            <Link
              href="/dashboard"
              className="flex w-full items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Masuk Langsung ke Dashboard (Tanpa Login)
            </Link>
          </form>

          {/* Info Akun Demonstrasi UAS */}
          <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50/70 p-3.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-blue-800">
              <ShieldCheck className="h-4 w-4 text-blue-600" />
              Akun Demonstrasi (Hasil Seed Database)
            </div>
            <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() =>
                  fillDemoAccount("admin@siventilasi.id", "Admin123!")
                }
                className="rounded-lg border border-blue-200 bg-white px-3 py-2 text-left text-xs transition hover:border-blue-400 hover:bg-blue-50"
              >
                <p className="font-semibold text-slate-800">Administrator</p>
                <p className="truncate text-[11px] text-slate-500">
                  admin@siventilasi.id
                </p>
              </button>
              <button
                type="button"
                onClick={() =>
                  fillDemoAccount("petugas@siventilasi.id", "Petugas123!")
                }
                className="rounded-lg border border-blue-200 bg-white px-3 py-2 text-left text-xs transition hover:border-blue-400 hover:bg-blue-50"
              >
                <p className="font-semibold text-slate-800">Petugas Sanitarian</p>
                <p className="truncate text-[11px] text-slate-500">
                  petugas@siventilasi.id
                </p>
              </button>
            </div>
          </div>
        </div>

        <p className="text-center text-xs text-slate-500">
          SiVentilasi v1.0.0 — Proyek Kesehatan Lingkungan
        </p>
      </div>
    </div>
  );
}
