import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { getAuthenticatedStaff } from "@/lib/auth/get-staff";
import { canManageStaff } from "@/lib/authorization/staff";
import { listStaff } from "@/lib/staff/service";
import { StaffManager } from "./staff-manager";

export default async function StaffPage() {
  const actor = await getAuthenticatedStaff();

  if (!actor) redirect("/sign-in");
  if (!canManageStaff(actor.role)) redirect("/");

  const staff = await listStaff();

  return (
    <AppShell staff={actor}>
      <p style={{ color: "#666", marginBottom: 8 }}>Administration</p>
      <h1 style={{ margin: 0 }}>Staff</h1>
      <p style={{ color: "#555" }}>Manage internal access and staff roles.</p>
      <StaffManager initialStaff={staff} />
    </AppShell>
  );
}
