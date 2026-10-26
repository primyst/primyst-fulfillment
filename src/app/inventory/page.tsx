import { redirect } from "next/navigation";
import { getAuthenticatedStaff } from "@/lib/auth/get-staff";
import { listInventory } from "@/lib/inventory/service";
import { AppShell } from "@/components/app-shell";
import { InventoryManager } from "./inventory-manager";

export default async function InventoryPage() {
  const actor = await getAuthenticatedStaff();
  if (!actor) redirect("/sign-in");
  const inventory = await listInventory({ limit: 50, offset: 0 });
  const canManage = ["OWNER", "ADMINISTRATOR", "OPERATIONS_MANAGER", "WAREHOUSE_STAFF"].includes(actor.role);
  return (
    <AppShell staff={actor}>
      <InventoryManager initialInventory={inventory} canManage={canManage} />
    </AppShell>
  );
}
