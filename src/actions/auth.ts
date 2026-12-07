"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import {
  clearSessionCookie,
  setSessionCookie,
  verifyPassword,
} from "@/lib/auth";
import { loginSchema, type LoginInput } from "@/lib/validations";

export interface AuthActionResult {
  success: boolean;
  error?: string;
}

export async function loginAction(
  input: LoginInput
): Promise<AuthActionResult> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Data login tidak valid",
    };
  }

  try {
    const emailNormalized = parsed.data.email.toLowerCase();
    const user = await prisma.user.findUnique({
      where: { email: emailNormalized },
      select: {
        id: true,
        name: true,
        email: true,
        password: true,
        role: true,
      },
    });

    if (!user) {
      return {
        success: false,
        error: "Email atau password tidak sesuai.",
      };
    }

    const passwordValid = await verifyPassword(
      parsed.data.password,
      user.password
    );
    if (!passwordValid) {
      return {
        success: false,
        error: "Email atau password tidak sesuai.",
      };
    }

    await setSessionCookie({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    });

    return { success: true };
  } catch (error) {
    console.error("Error saat login:", error);
    return {
      success: false,
      error: "Terjadi kesalahan pada server saat memproses login.",
    };
  }
}

export async function logoutAction(): Promise<void> {
  await clearSessionCookie();
  redirect("/login");
}
