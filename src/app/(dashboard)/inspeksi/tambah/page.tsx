import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { InspectionForm } from "@/components/forms/InspectionForm";

export const dynamic = "force-dynamic";

export default async function TambahInspeksiPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/inspeksi"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50"
          aria-label="Kembali ke Data Inspeksi"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Tambah Data Inspeksi
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Catat hasil pemeriksaan kondisi ventilasi rumah secara terstruktur.
          </p>
        </div>
      </div>

      <InspectionForm
        mode="create"
        currentUserId={user.id}
        currentUserRole={user.role}
      />
    </div>
  );
}
