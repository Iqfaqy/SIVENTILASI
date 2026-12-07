export type UserRole = "ADMIN" | "PETUGAS";

export type VentilationCondition = "MEMADAI" | "TERBATAS";
export type WindowCondition = "SERING_DIBUKA" | "JARANG_DIBUKA";
export type AirCondition = "TIDAK_PENGAP" | "PENGAP";
export type OccupantComplaint = "ADA" | "TIDAK_ADA";
export type FollowUpStatus =
  | "BELUM_DITINDAKLANJUTI"
  | "DALAM_PROSES"
  | "SELESAI";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface InspectionWithUser {
  id: string;
  houseNumber: string;
  address: string;
  inspectionDate: string;
  ventilationCondition: VentilationCondition;
  windowCondition: WindowCondition;
  airCondition: AirCondition;
  occupantComplaint: OccupantComplaint;
  officerNotes: string | null;
  followUpStatus: FollowUpStatus;
  recommendation: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
  user: {
    id: string;
    name: string;
    email: string;
    role: UserRole;
  };
}

export interface DashboardSummary {
  totalHouses: number;
  limitedVentilation: number;
  adequateVentilation: number;
  limitedPercentage: number;
  adequatePercentage: number;
  rarelyOpenedWindows: number;
  stuffyAir: number;
  withComplaints: number;
  needsFollowUp: number;
  lastInspectionDate: string | null;
}

export interface TrendPoint {
  label: string;
  dateKey: string;
  total: number;
  terbatas: number;
  memadai: number;
}
