"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  LineChart,
  Line,
} from "recharts";
import type { TrendPoint } from "@/types";

interface ConditionItem {
  name: string;
  jumlah: number;
  persentase: number;
  fill: string;
}

export function ConditionBarChart({ data }: { data: ConditionItem[] }) {
  const hasData = data.some((d) => d.jumlah > 0);
  if (!hasData) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-slate-500">
        Belum ada data inspeksi untuk ditampilkan pada grafik.
      </div>
    );
  }

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 12, right: 16, left: 0, bottom: 8 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
          <XAxis
            dataKey="name"
            tick={{ fontSize: 12, fill: "#475569" }}
            axisLine={{ stroke: "#CBD5E1" }}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fontSize: 12, fill: "#475569" }}
            axisLine={{ stroke: "#CBD5E1" }}
          />
          <Tooltip
            formatter={(value: number | string) => [`${value} rumah`, "Jumlah"]}
            contentStyle={{
              borderRadius: "10px",
              borderColor: "#E2E8F0",
              fontSize: "12px",
            }}
          />
          <Bar dataKey="jumlah" name="Jumlah Rumah" radius={[8, 8, 0, 0]} maxBarSize={72}>
            {data.map((entry, index) => (
              <Cell key={`bar-${index}`} fill={entry.fill} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ConditionPieChart({ data }: { data: ConditionItem[] }) {
  const hasData = data.some((d) => d.jumlah > 0);
  if (!hasData) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-slate-500">
        Belum ada data inspeksi untuk ditampilkan pada grafik.
      </div>
    );
  }

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart margin={{ top: 8, right: 16, left: 16, bottom: 8 }}>
          <Pie
            data={data}
            dataKey="jumlah"
            nameKey="name"
            cx="50%"
            cy="46%"
            innerRadius={48}
            outerRadius={80}
            paddingAngle={3}
            label={({ persentase }) => `${persentase}%`}
            labelLine={{ stroke: "#94A3B8" }}
          >
            {data.map((entry, index) => (
              <Cell key={`pie-${index}`} fill={entry.fill} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value: number | string, _name, item) => [
              `${value} rumah (${item?.payload?.persentase ?? 0}%)`,
              item?.payload?.name ?? "Kategori",
            ]}
            contentStyle={{
              borderRadius: "10px",
              borderColor: "#E2E8F0",
              fontSize: "12px",
            }}
          />
          <Legend verticalAlign="bottom" height={32} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function InspectionTrendChart({ data }: { data: TrendPoint[] }) {
  if (!data || data.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-slate-500">
        Belum ada riwayat tanggal inspeksi untuk ditampilkan.
      </div>
    );
  }

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={data}
          margin={{ top: 12, right: 16, left: 0, bottom: 8 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: "#475569" }}
            axisLine={{ stroke: "#CBD5E1" }}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fontSize: 12, fill: "#475569" }}
            axisLine={{ stroke: "#CBD5E1" }}
          />
          <Tooltip
            contentStyle={{
              borderRadius: "10px",
              borderColor: "#E2E8F0",
              fontSize: "12px",
            }}
          />
          <Legend verticalAlign="bottom" height={32} />
          <Line
            type="monotone"
            dataKey="total"
            name="Total Inspeksi"
            stroke="#2563EB"
            strokeWidth={2.5}
            dot={{ r: 4 }}
            activeDot={{ r: 6 }}
          />
          <Line
            type="monotone"
            dataKey="terbatas"
            name="Ventilasi Terbatas"
            stroke="#DC2626"
            strokeWidth={2}
            dot={{ r: 3 }}
          />
          <Line
            type="monotone"
            dataKey="memadai"
            name="Ventilasi Memadai"
            stroke="#16A34A"
            strokeWidth={2}
            dot={{ r: 3 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
