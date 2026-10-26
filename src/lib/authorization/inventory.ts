import { getAuthenticatedStaff } from "@/lib/auth/get-staff";

const INVENTORY_WRITE_ROLES = ["OWNER", "ADMINISTRATOR", "OPERATIONS_MANAGER", "WAREHOUSE_STAFF"] as const;

export function canManageInventory(role: string) {
  return INVENTORY_WRITE_ROLES.includes(role as (typeof INVENTORY_WRITE_ROLES)[number]);
}

export async function requireInventoryViewer() {
  const actor = await getAuthenticatedStaff();
  if (!actor) throw new Error("AUTHENTICATION_REQUIRED");
  return actor;
}

export async function requireInventoryManager() {
  const actor = await requireInventoryViewer();
  if (!canManageInventory(actor.role)) throw new Error("FORBIDDEN");
  return actor;
}
