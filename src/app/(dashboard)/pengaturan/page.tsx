import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getManagedUsers, type ManagedUserItem } from "@/actions/settings";
import { SettingsClient } from "@/components/forms/SettingsClient";

export const dynamic = "force-dynamic";

export default async function PengaturanPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  let managedUsers: ManagedUserItem[] = [];
  if (user.role === "ADMIN") {
    managedUsers = await getManagedUsers();
  }

  return <SettingsClient user={user} managedUsers={managedUsers} />;
}
