import { getAuthenticatedStaff } from "@/lib/auth/get-staff";

const ORDER_WRITE_ROLES = ["OWNER", "ADMINISTRATOR", "OPERATIONS_MANAGER", "ACCOUNTANT"] as const;

export function canManageOrders(role: string) {
  return ORDER_WRITE_ROLES.includes(role as (typeof ORDER_WRITE_ROLES)[number]);
}

export async function requireOrderViewer() {
  const actor = await getAuthenticatedStaff();
  if (!actor) throw new Error("AUTHENTICATION_REQUIRED");
  return actor;
}

export async function requireOrderManager() {
  const actor = await requireOrderViewer();
  if (!canManageOrders(actor.role)) throw new Error("FORBIDDEN");
  return actor;
}
