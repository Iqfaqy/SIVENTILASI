import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getInspectionById } from "@/actions/inspection";
import { InspectionForm } from "@/components/forms/InspectionForm";

export const dynamic = "force-dynamic";

export default async function EditInspeksiPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [user, { id }] = await Promise.all([getCurrentUser(), params]);
  if (!user) {
    redirect("/login");
  }

  const inspection = await getInspectionById(id);
  if (!inspection) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href={`/inspeksi/${inspection.id}`}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50"
          aria-label="Kembali ke Detail Inspeksi"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Edit Data Inspeksi — {inspection.houseNumber}
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Perbarui hasil pemeriksaan atau status tindak lanjut rumah.
          </p>
        </div>
      </div>

      <InspectionForm
        mode="edit"
        initialData={inspection}
        currentUserId={user.id}
        currentUserRole={user.role}
      />
    </div>
  );
}
