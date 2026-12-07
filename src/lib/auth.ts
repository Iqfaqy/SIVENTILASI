import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import {
  SESSION_COOKIE_NAME,
  SESSION_DURATION_SECONDS,
  createSessionToken,
  verifySessionToken,
} from "@/lib/session-token";
import type { SessionUser } from "@/types";

export { SESSION_COOKIE_NAME };

export async function hashPassword(plainPassword: string): Promise<string> {
  return bcrypt.hash(plainPassword, 10);
}

export async function verifyPassword(
  plainPassword: string,
  hashedPassword: string
): Promise<boolean> {
  return bcrypt.compare(plainPassword, hashedPassword);
}

export async function setSessionCookie(user: SessionUser): Promise<void> {
  const token = await createSessionToken(user);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DURATION_SECONDS,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

async function getDefaultAccessUser(): Promise<SessionUser> {
  const adminUser = await prisma.user.findFirst({
    where: { role: "ADMIN" },
    orderBy: { createdAt: "asc" },
    select: { id: true, name: true, email: true, role: true },
  });

  if (adminUser) {
    return adminUser;
  }

  const anyUser = await prisma.user.findFirst({
    orderBy: { createdAt: "asc" },
    select: { id: true, name: true, email: true, role: true },
  });

  if (anyUser) {
    return anyUser;
  }

  // Jika tabel User masih kosong, buat akun default agar relasi foreign key tetap valid.
  const fallbackPassword = await hashPassword("Admin123!");
  const created = await prisma.user.create({
    data: {
      name: "Administrator SiVentilasi",
      email: "admin@siventilasi.id",
      password: fallbackPassword,
      role: "ADMIN",
    },
    select: { id: true, name: true, email: true, role: true },
  });

  return created;
}

/**
 * Mengambil sesi pengguna aktif. Jika belum login, otomatis menggunakan akses default
 * agar aplikasi dapat langsung digunakan tanpa halaman login wajib.
 */
export async function getCurrentUser(): Promise<SessionUser> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (token) {
      const decoded = await verifySessionToken(token);
      if (decoded) {
        const dbUser = await prisma.user.findUnique({
          where: { id: decoded.id },
          select: { id: true, name: true, email: true, role: true },
        });
        if (dbUser) {
          return dbUser;
        }
      }
    }
  } catch {
    // Abaikan error token/cookie dan lanjutkan ke akses default
  }

  return getDefaultAccessUser();
}

export async function requireAuth(): Promise<SessionUser> {
  return getCurrentUser();
}

export async function requireAdmin(): Promise<SessionUser> {
  const user = await requireAuth();
  if (user.role !== "ADMIN") {
    throw new Error("FORBIDDEN");
  }
  return user;
}
