import { cn } from "@/lib/utils";
import type {
  AirCondition,
  FollowUpStatus,
  OccupantComplaint,
  VentilationCondition,
  WindowCondition,
} from "@/types";
import {
  AIR_LABELS,
  COMPLAINT_LABELS,
  FOLLOW_UP_LABELS,
  VENTILATION_LABELS,
  WINDOW_LABELS,
} from "@/lib/utils";

type BadgeVariant = "success" | "danger" | "warning" | "info" | "neutral";

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  success: "bg-green-50 text-green-700 border-green-200",
  danger: "bg-red-50 text-red-700 border-red-200",
  warning: "bg-amber-50 text-amber-800 border-amber-200",
  info: "bg-blue-50 text-blue-700 border-blue-200",
  neutral: "bg-slate-100 text-slate-700 border-slate-200",
};

export function Badge({
  children,
  variant = "neutral",
  className,
}: {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
        VARIANT_CLASSES[variant],
        className
      )}
    >
      {children}
    </span>
  );
}

export function VentilationBadge({
  value,
}: {
  value: VentilationCondition;
}) {
  return (
    <Badge variant={value === "TERBATAS" ? "danger" : "success"}>
      {VENTILATION_LABELS[value]}
    </Badge>
  );
}

export function WindowBadge({ value }: { value: WindowCondition }) {
  return (
    <Badge variant={value === "JARANG_DIBUKA" ? "warning" : "info"}>
      {WINDOW_LABELS[value]}
    </Badge>
  );
}

export function AirBadge({ value }: { value: AirCondition }) {
  return (
    <Badge variant={value === "PENGAP" ? "danger" : "success"}>
      {AIR_LABELS[value]}
    </Badge>
  );
}

export function ComplaintBadge({ value }: { value: OccupantComplaint }) {
  return (
    <Badge variant={value === "ADA" ? "warning" : "neutral"}>
      {COMPLAINT_LABELS[value]}
    </Badge>
  );
}

export function FollowUpBadge({ value }: { value: FollowUpStatus }) {
  const variant: BadgeVariant =
    value === "SELESAI"
      ? "success"
      : value === "DALAM_PROSES"
        ? "warning"
        : "danger";
  return <Badge variant={variant}>{FOLLOW_UP_LABELS[value]}</Badge>;
}
