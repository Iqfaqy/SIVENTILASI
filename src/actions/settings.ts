"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import {
  hashPassword,
  requireAdmin,
  requireAuth,
  setSessionCookie,
  verifyPassword,
} from "@/lib/auth";
import {
  changePasswordSchema,
  createUserSchema,
  profileUpdateSchema,
  type ChangePasswordInput,
  type CreateUserInput,
  type ProfileUpdateInput,
} from "@/lib/validations";
import type { UserRole } from "@/types";

export interface SettingsActionResult {
  success: boolean;
  message?: string;
  error?: string;
}

export interface ManagedUserItem {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
  inspectionCount: number;
}

export async function updateProfileAction(
  input: ProfileUpdateInput
): Promise<SettingsActionResult> {
  try {
    const session = await requireAuth();
    const parsed = profileUpdateSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message ?? "Data profil tidak valid.",
      };
    }

    const emailNormalized = parsed.data.email.toLowerCase();
    const duplicate = await prisma.user.findFirst({
      where: {
        email: emailNormalized,
        id: { not: session.id },
      },
      select: { id: true },
    });

    if (duplicate) {
      return {
        success: false,
        error: "Email tersebut sudah digunakan oleh pengguna lain.",
      };
    }

    const updated = await prisma.user.update({
      where: { id: session.id },
      data: {
        name: parsed.data.name.trim(),
        email: emailNormalized,
      },
      select: { id: true, name: true, email: true, role: true },
    });

    await setSessionCookie({
      id: updated.id,
      name: updated.name,
      email: updated.email,
      role: updated.role,
    });

    revalidatePath("/pengaturan");
    revalidatePath("/dashboard");

    return {
      success: true,
      message: "Profil akun berhasil diperbarui.",
    };
  } catch (error) {
    console.error("Gagal memperbarui profil:", error);
    return {
      success: false,
      error: "Terjadi kesalahan saat memperbarui profil.",
    };
  }
}

export async function changePasswordAction(
  input: ChangePasswordInput
): Promise<SettingsActionResult> {
  try {
    const session = await requireAuth();
    const parsed = changePasswordSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error:
          parsed.error.issues[0]?.message ?? "Data password tidak valid.",
      };
    }

    const user = await prisma.user.findUnique({
      where: { id: session.id },
      select: { id: true, password: true },
    });

    if (!user) {
      return { success: false, error: "Pengguna tidak ditemukan." };
    }

    const isMatch = await verifyPassword(
      parsed.data.currentPassword,
      user.password
    );
    if (!isMatch) {
      return {
        success: false,
        error: "Password saat ini tidak sesuai.",
      };
    }

    const newHash = await hashPassword(parsed.data.newPassword);
    await prisma.user.update({
      where: { id: session.id },
      data: { password: newHash },
    });

    return {
      success: true,
      message: "Password berhasil diperbarui.",
    };
  } catch (error) {
    console.error("Gagal mengubah password:", error);
    return {
      success: false,
      error: "Terjadi kesalahan saat mengubah password.",
    };
  }
}

export async function getManagedUsers(): Promise<ManagedUserItem[]> {
  await requireAdmin();

  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
      _count: {
        select: { inspections: true },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  return users.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    createdAt: u.createdAt.toISOString(),
    inspectionCount: u._count.inspections,
  }));
}

export async function createUserAction(
  input: CreateUserInput
): Promise<SettingsActionResult> {
  try {
    await requireAdmin();
    const parsed = createUserSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message ?? "Data pengguna tidak valid.",
      };
    }

    const emailNormalized = parsed.data.email.toLowerCase();
    const existing = await prisma.user.findUnique({
      where: { email: emailNormalized },
      select: { id: true },
    });

    if (existing) {
      return {
        success: false,
        error: "Email sudah terdaftar pada sistem.",
      };
    }

    const hashedPassword = await hashPassword(parsed.data.password);
    await prisma.user.create({
      data: {
        name: parsed.data.name.trim(),
        email: emailNormalized,
        password: hashedPassword,
        role: parsed.data.role,
      },
    });

    revalidatePath("/pengaturan");
    return {
      success: true,
      message: "Akun pengguna baru berhasil ditambahkan.",
    };
  } catch (error) {
    if (error instanceof Error && error.message === "FORBIDDEN") {
      return {
        success: false,
        error: "Hanya Administrator yang dapat mengelola akun pengguna.",
      };
    }
    console.error("Gagal menambah pengguna:", error);
    return {
      success: false,
      error: "Terjadi kesalahan saat membuat akun pengguna.",
    };
  }
}

export async function deleteUserAction(
  userId: string
): Promise<SettingsActionResult> {
  try {
    const admin = await requireAdmin();

    if (admin.id === userId) {
      return {
        success: false,
        error: "Anda tidak dapat menghapus akun Anda sendiri yang sedang aktif.",
      };
    }

    const target = await prisma.user.findUnique({
      where: { id: userId },
      include: { _count: { select: { inspections: true } } },
    });

    if (!target) {
      return {
        success: false,
        error: "Pengguna tidak ditemukan.",
      };
    }

    if (target._count.inspections > 0) {
      return {
        success: false,
        error:
          "Pengguna tidak dapat dihapus karena masih memiliki riwayat data inspeksi yang terhubung.",
      };
    }

    await prisma.user.delete({ where: { id: userId } });
    revalidatePath("/pengaturan");

    return {
      success: true,
      message: "Akun pengguna berhasil dihapus.",
    };
  } catch (error) {
    if (error instanceof Error && error.message === "FORBIDDEN") {
      return {
        success: false,
        error: "Hanya Administrator yang dapat menghapus pengguna.",
      };
    }
    console.error("Gagal menghapus pengguna:", error);
    return {
      success: false,
      error: "Terjadi kesalahan saat menghapus pengguna.",
    };
  }
}
