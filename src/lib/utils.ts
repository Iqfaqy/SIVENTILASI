import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import type {
  AirCondition,
  FollowUpStatus,
  OccupantComplaint,
  UserRole,
  VentilationCondition,
  WindowCondition,
} from "@/types";

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

/**
 * Menghitung persentase tanpa pembulatan sebelum perhitungan selesai.
 * Mengembalikan maksimal 2 angka desimal dan mencegah pembagian dengan nol.
 */
export function calculatePercentage(part: number, total: number): number {
  if (!total || total <= 0) {
    return 0;
  }
  const raw = (part / total) * 100;
  return Number(raw.toFixed(2));
}

export function formatPercentage(value: number): string {
  if (!Number.isFinite(value)) return "0%";
  const rounded = Number(value.toFixed(2));
  return `${rounded.toString().replace(".", ",")}%`;
}

export function formatTanggalIndonesia(
  dateInput: Date | string | null | undefined,
  pattern = "dd MMMM yyyy"
): string {
  if (!dateInput) return "-";
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return "-";
  return format(date, pattern, { locale: idLocale });
}

export function toDateInputValue(dateInput?: Date | string | null): string {
  const date = dateInput ? new Date(dateInput) : new Date();
  if (Number.isNaN(date.getTime())) {
    return new Date().toISOString().slice(0, 10);
  }
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export const VENTILATION_LABELS: Record<VentilationCondition, string> = {
  MEMADAI: "Memadai",
  TERBATAS: "Terbatas",
};

export const WINDOW_LABELS: Record<WindowCondition, string> = {
  SERING_DIBUKA: "Sering dibuka",
  JARANG_DIBUKA: "Jarang dibuka",
};

export const AIR_LABELS: Record<AirCondition, string> = {
  TIDAK_PENGAP: "Tidak pengap",
  PENGAP: "Pengap",
};

export const COMPLAINT_LABELS: Record<OccupantComplaint, string> = {
  ADA: "Ada",
  TIDAK_ADA: "Tidak ada",
};

export const FOLLOW_UP_LABELS: Record<FollowUpStatus, string> = {
  BELUM_DITINDAKLANJUTI: "Belum Ditindaklanjuti",
  DALAM_PROSES: "Dalam Proses",
  SELESAI: "Selesai",
};

export const ROLE_LABELS: Record<UserRole, string> = {
  ADMIN: "Administrator",
  PETUGAS: "Petugas Sanitarian",
};
