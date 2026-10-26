import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { getAuthenticatedStaff } from "@/lib/auth/get-staff";
import { listFulfilments } from "@/lib/fulfilments/service";
import { listStaff } from "@/lib/staff/service";
import { FulfilmentManager } from "./fulfilment-manager";

export default async function FulfilmentPage() {
  const actor = await getAuthenticatedStaff();
  if (!actor) redirect("/sign-in");

  const [rows, staff] = await Promise.all([
    listFulfilments(),
    listStaff(),
  ]);

  const serialized = rows.map((row) => ({
    ...row,
    dispatchedAt: row.dispatchedAt?.toISOString() ?? null,
    deliveredAt: row.deliveredAt?.toISOString() ?? null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }));

  const warehouseStaff = staff
    .filter((member) => member.status === "ACTIVE" && ["OWNER", "ADMINISTRATOR", "OPERATIONS_MANAGER", "WAREHOUSE_STAFF"].includes(member.role))
    .map((member) => ({
      id: member.id,
      name: `${member.firstName} ${member.lastName}`,
      role: member.role,
    }));

  const canManage = ["OWNER", "ADMINISTRATOR", "OPERATIONS_MANAGER", "WAREHOUSE_STAFF"].includes(actor.role);

  return <AppShell staff={actor}><FulfilmentManager initialRows={serialized} staff={warehouseStaff} canManage={canManage} /></AppShell>;
}
