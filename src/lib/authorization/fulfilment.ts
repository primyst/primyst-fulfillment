import { getAuthenticatedStaff } from "@/lib/auth/get-staff";

const FULFILMENT_WRITE_ROLES = [
  "OWNER",
  "ADMINISTRATOR",
  "OPERATIONS_MANAGER",
  "WAREHOUSE_STAFF",
] as const;

export function canManageFulfilment(role: string) {
  return FULFILMENT_WRITE_ROLES.includes(role as (typeof FULFILMENT_WRITE_ROLES)[number]);
}

export async function requireFulfilmentViewer() {
  const actor = await getAuthenticatedStaff();
  if (!actor) throw new Error("AUTHENTICATION_REQUIRED");
  return actor;
}

export async function requireFulfilmentManager() {
  const actor = await requireFulfilmentViewer();
  if (!canManageFulfilment(actor.role)) throw new Error("FORBIDDEN");
  return actor;
}
