import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string({ required_error: "Email wajib diisi" })
    .trim()
    .min(1, "Email wajib diisi")
    .email("Format email tidak valid"),
  password: z
    .string({ required_error: "Password wajib diisi" })
    .min(1, "Password wajib diisi")
    .min(6, "Password minimal 6 karakter"),
});

export const inspectionSchema = z
  .object({
    houseNumber: z
      .string({ required_error: "Nomor rumah wajib diisi" })
      .trim()
      .min(1, "Nomor rumah wajib diisi")
      .max(50, "Nomor rumah maksimal 50 karakter"),
    address: z
      .string({ required_error: "Alamat rumah wajib diisi" })
      .trim()
      .min(1, "Alamat rumah wajib diisi")
      .max(255, "Alamat rumah maksimal 255 karakter"),
    inspectionDate: z
      .string({ required_error: "Tanggal inspeksi wajib diisi" })
      .trim()
      .min(1, "Tanggal inspeksi wajib diisi")
      .refine((val) => !Number.isNaN(Date.parse(val)), {
        message: "Format tanggal inspeksi tidak valid",
      }),
    ventilationCondition: z.enum(["MEMADAI", "TERBATAS"], {
      errorMap: () => ({ message: "Kondisi ventilasi wajib dipilih" }),
    }),
    windowCondition: z.enum(["SERING_DIBUKA", "JARANG_DIBUKA"], {
      errorMap: () => ({ message: "Kondisi jendela wajib dipilih" }),
    }),
    airCondition: z.enum(["TIDAK_PENGAP", "PENGAP"], {
      errorMap: () => ({ message: "Kondisi udara wajib dipilih" }),
    }),
    occupantComplaint: z.enum(["ADA", "TIDAK_ADA"], {
      errorMap: () => ({ message: "Status keluhan penghuni wajib dipilih" }),
    }),
    officerNotes: z
      .string()
      .max(1000, "Catatan petugas maksimal 1000 karakter")
      .optional()
      .default(""),
    followUpStatus: z.enum(
      ["BELUM_DITINDAKLANJUTI", "DALAM_PROSES", "SELESAI"],
      {
        errorMap: () => ({ message: "Status tindak lanjut wajib dipilih" }),
      }
    ),
    recommendation: z
      .string()
      .trim()
      .max(2000, "Rekomendasi maksimal 2000 karakter")
      .default(""),
  })
  .superRefine((data, ctx) => {
    if (
      data.ventilationCondition === "TERBATAS" &&
      (!data.recommendation || data.recommendation.trim().length === 0)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["recommendation"],
        message:
          "Rekomendasi perbaikan wajib diisi jika kondisi ventilasi terbatas",
      });
    }
  });

export const profileUpdateSchema = z.object({
  name: z
    .string({ required_error: "Nama lengkap wajib diisi" })
    .trim()
    .min(2, "Nama minimal 2 karakter")
    .max(100, "Nama maksimal 100 karakter"),
  email: z
    .string({ required_error: "Email wajib diisi" })
    .trim()
    .email("Format email tidak valid"),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z
      .string({ required_error: "Password saat ini wajib diisi" })
      .min(1, "Password saat ini wajib diisi"),
    newPassword: z
      .string({ required_error: "Password baru wajib diisi" })
      .min(6, "Password baru minimal 6 karakter"),
    confirmPassword: z
      .string({ required_error: "Konfirmasi password wajib diisi" })
      .min(1, "Konfirmasi password wajib diisi"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Konfirmasi password tidak cocok",
    path: ["confirmPassword"],
  });

export const createUserSchema = z.object({
  name: z
    .string({ required_error: "Nama lengkap wajib diisi" })
    .trim()
    .min(2, "Nama minimal 2 karakter")
    .max(100, "Nama maksimal 100 karakter"),
  email: z
    .string({ required_error: "Email wajib diisi" })
    .trim()
    .email("Format email tidak valid"),
  password: z
    .string({ required_error: "Password wajib diisi" })
    .min(6, "Password minimal 6 karakter"),
  role: z.enum(["ADMIN", "PETUGAS"], {
    errorMap: () => ({ message: "Peran pengguna wajib dipilih" }),
  }),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type InspectionInput = z.infer<typeof inspectionSchema>;
export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type CreateUserInput = z.infer<typeof createUserSchema>;
