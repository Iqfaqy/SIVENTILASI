"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  Info,
  KeyRound,
  Loader2,
  Save,
  Shield,
  Trash2,
  UserPlus,
  Users,
  Wind,
} from "lucide-react";
import {
  changePasswordAction,
  createUserAction,
  deleteUserAction,
  updateProfileAction,
  type ManagedUserItem,
} from "@/actions/settings";
import {
  changePasswordSchema,
  createUserSchema,
  profileUpdateSchema,
  type ChangePasswordInput,
  type CreateUserInput,
  type ProfileUpdateInput,
} from "@/lib/validations";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { formatTanggalIndonesia, ROLE_LABELS } from "@/lib/utils";
import type { SessionUser } from "@/types";

interface SettingsClientProps {
  user: SessionUser;
  managedUsers: ManagedUserItem[];
}

export function SettingsClient({ user, managedUsers }: SettingsClientProps) {
  const router = useRouter();
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [creatingUser, setCreatingUser] = useState(false);
  const [userToDelete, setUserToDelete] = useState<ManagedUserItem | null>(
    null
  );
  const [deletingUser, setDeletingUser] = useState(false);

  const profileForm = useForm<ProfileUpdateInput>({
    resolver: zodResolver(profileUpdateSchema),
    defaultValues: {
      name: user.name,
      email: user.email,
    },
  });

  const passwordForm = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const userForm = useForm<CreateUserInput>({
    resolver: zodResolver(createUserSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      role: "PETUGAS",
    },
  });

  const onSaveProfile = async (values: ProfileUpdateInput) => {
    setSavingProfile(true);
    try {
      const res = await updateProfileAction(values);
      if (!res.success) {
        toast.error(res.error ?? "Gagal memperbarui profil.");
        return;
      }
      toast.success(res.message ?? "Profil berhasil diperbarui.");
      router.refresh();
    } finally {
      setSavingProfile(false);
    }
  };

  const onSavePassword = async (values: ChangePasswordInput) => {
    setSavingPassword(true);
    try {
      const res = await changePasswordAction(values);
      if (!res.success) {
        toast.error(res.error ?? "Gagal mengubah password.");
        return;
      }
      toast.success(res.message ?? "Password berhasil diperbarui.");
      passwordForm.reset();
    } finally {
      setSavingPassword(false);
    }
  };

  const onCreateUser = async (values: CreateUserInput) => {
    setCreatingUser(true);
    try {
      const res = await createUserAction(values);
      if (!res.success) {
        toast.error(res.error ?? "Gagal menambahkan pengguna.");
        return;
      }
      toast.success(res.message ?? "Pengguna baru berhasil ditambahkan.");
      userForm.reset({ name: "", email: "", password: "", role: "PETUGAS" });
      router.refresh();
    } finally {
      setCreatingUser(false);
    }
  };

  const handleConfirmDeleteUser = async () => {
    if (!userToDelete) return;
    setDeletingUser(true);
    try {
      const res = await deleteUserAction(userToDelete.id);
      if (!res.success) {
        toast.error(res.error ?? "Gagal menghapus pengguna.");
        return;
      }
      toast.success(res.message ?? "Pengguna berhasil dihapus.");
      setUserToDelete(null);
      router.refresh();
    } finally {
      setDeletingUser(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Pengaturan Aplikasi & Akun
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Informasi sistem SiVentilasi, pengaturan profil pengguna, dan
          manajemen akun.
        </p>
      </div>

      {/* Informasi Aplikasi */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-start gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-white">
            <Wind className="h-6 w-6" />
          </div>
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-lg font-bold text-slate-900">SiVentilasi</h2>
              <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700 ring-1 ring-blue-100">
                Versi 1.0.0
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-600">
              Sistem Informasi Inspeksi dan Pemantauan Ventilasi Rumah.
            </p>
            <div className="mt-3 flex items-start gap-2 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
              <p>
                Dikembangkan untuk mendigitalisasi pencatatan, pengelolaan,
                analisis statistik, rekomendasi perbaikan, dan pelaporan hasil
                inspeksi ventilasi rumah bagi petugas Sanitarian dan mahasiswa
                Kesehatan Lingkungan.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Profil & Keamanan Password */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Form Profil Pengguna */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
            <Shield className="h-5 w-5 text-blue-600" />
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Profil Pengguna
              </h2>
              <p className="text-xs text-slate-500">
                Peran aktif: <strong>{ROLE_LABELS[user.role]}</strong>
              </p>
            </div>
          </div>

          <form
            onSubmit={profileForm.handleSubmit(onSaveProfile)}
            className="space-y-4"
          >
            <div>
              <label
                htmlFor="profile-name"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                Nama Lengkap
              </label>
              <input
                id="profile-name"
                type="text"
                {...profileForm.register("name")}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
              {profileForm.formState.errors.name && (
                <p className="mt-1 text-xs text-red-600">
                  {profileForm.formState.errors.name.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="profile-email"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                Email
              </label>
              <input
                id="profile-email"
                type="email"
                {...profileForm.register("email")}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
              {profileForm.formState.errors.email && (
                <p className="mt-1 text-xs text-red-600">
                  {profileForm.formState.errors.email.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
            >
              {savingProfile ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              Simpan Profil
            </button>
          </form>
        </section>

        {/* Form Ubah Password */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
            <KeyRound className="h-5 w-5 text-blue-600" />
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Pengaturan Akun & Password
              </h2>
              <p className="text-xs text-slate-500">
                Perbarui password untuk menjaga keamanan akun Anda.
              </p>
            </div>
          </div>

          <form
            onSubmit={passwordForm.handleSubmit(onSavePassword)}
            className="space-y-4"
          >
            <div>
              <label
                htmlFor="current-password"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                Password Saat Ini
              </label>
              <input
                id="current-password"
                type="password"
                {...passwordForm.register("currentPassword")}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
              {passwordForm.formState.errors.currentPassword && (
                <p className="mt-1 text-xs text-red-600">
                  {passwordForm.formState.errors.currentPassword.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="new-password"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                Password Baru
              </label>
              <input
                id="new-password"
                type="password"
                {...passwordForm.register("newPassword")}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
              {passwordForm.formState.errors.newPassword && (
                <p className="mt-1 text-xs text-red-600">
                  {passwordForm.formState.errors.newPassword.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="confirm-password"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                Konfirmasi Password Baru
              </label>
              <input
                id="confirm-password"
                type="password"
                {...passwordForm.register("confirmPassword")}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
              {passwordForm.formState.errors.confirmPassword && (
                <p className="mt-1 text-xs text-red-600">
                  {passwordForm.formState.errors.confirmPassword.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={savingPassword}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
            >
              {savingPassword ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <KeyRound className="h-4 w-4" />
              )}
              Perbarui Password
            </button>
          </form>
        </section>
      </div>

      {/* Manajemen Pengguna (Khusus Administrator) */}
      {user.role === "ADMIN" && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="mb-5 flex items-center gap-2 border-b border-slate-100 pb-3">
            <Users className="h-5 w-5 text-blue-600" />
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Manajemen Pengguna (Khusus Administrator)
              </h2>
              <p className="text-xs text-slate-500">
                Tambah atau kelola akun Petugas Sanitarian dan Administrator.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            {/* Form Tambah Pengguna */}
            <form
              onSubmit={userForm.handleSubmit(onCreateUser)}
              className="space-y-3.5 rounded-xl border border-slate-200 bg-slate-50 p-4 xl:col-span-1"
            >
              <h3 className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                <UserPlus className="h-4 w-4 text-blue-600" />
                Tambah Pengguna Baru
              </h3>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  placeholder="Nama petugas"
                  {...userForm.register("name")}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500"
                />
                {userForm.formState.errors.name && (
                  <p className="mt-1 text-xs text-red-600">
                    {userForm.formState.errors.name.message}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Email
                </label>
                <input
                  type="email"
                  placeholder="petugas@puskesmas.id"
                  {...userForm.register("email")}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500"
                />
                {userForm.formState.errors.email && (
                  <p className="mt-1 text-xs text-red-600">
                    {userForm.formState.errors.email.message}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Password Awal
                </label>
                <input
                  type="password"
                  placeholder="Minimal 6 karakter"
                  {...userForm.register("password")}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500"
                />
                {userForm.formState.errors.password && (
                  <p className="mt-1 text-xs text-red-600">
                    {userForm.formState.errors.password.message}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Peran (Role)
                </label>
                <select
                  {...userForm.register("role")}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500"
                >
                  <option value="PETUGAS">Petugas Sanitarian</option>
                  <option value="ADMIN">Administrator</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={creatingUser}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
              >
                {creatingUser && <Loader2 className="h-4 w-4 animate-spin" />}
                Tambah Akun
              </button>
            </form>

            {/* Daftar Pengguna */}
            <div className="overflow-x-auto rounded-xl border border-slate-200 xl:col-span-2">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-600">
                  <tr>
                    <th className="px-4 py-3">Nama</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Peran</th>
                    <th className="px-4 py-3">Inspeksi</th>
                    <th className="px-4 py-3">Terdaftar</th>
                    <th className="px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {managedUsers.map((u) => (
                    <tr key={u.id}>
                      <td className="px-4 py-3 font-medium text-slate-900">
                        {u.name}
                      </td>
                      <td className="px-4 py-3 text-slate-600">{u.email}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            u.role === "ADMIN"
                              ? "bg-blue-50 text-blue-700"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {ROLE_LABELS[u.role]}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {u.inspectionCount}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-500">
                        {formatTanggalIndonesia(u.createdAt, "dd MMM yyyy")}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {u.id !== user.id ? (
                          <button
                            type="button"
                            onClick={() => setUserToDelete(u)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-red-600 hover:bg-red-50"
                            title="Hapus Pengguna"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        ) : (
                          <span className="text-xs text-slate-400">Aktif</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      <ConfirmDialog
        open={Boolean(userToDelete)}
        title="Konfirmasi Hapus Pengguna"
        description={`Apakah Anda yakin ingin menghapus akun ${userToDelete?.name ?? ""}?`}
        confirmLabel="Ya, Hapus Akun"
        loading={deletingUser}
        onCancel={() => setUserToDelete(null)}
        onConfirm={handleConfirmDeleteUser}
      />
    </div>
  );
}
