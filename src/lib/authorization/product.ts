import { getAuthenticatedStaff } from "@/lib/auth/get-staff";

const PRODUCT_WRITE_ROLES = ["OWNER", "ADMINISTRATOR", "OPERATIONS_MANAGER"] as const;

export function canManageProducts(role: string) {
  return PRODUCT_WRITE_ROLES.includes(role as (typeof PRODUCT_WRITE_ROLES)[number]);
}

export async function requireProductViewer() {
  const actor = await getAuthenticatedStaff();
  if (!actor) throw new Error("AUTHENTICATION_REQUIRED");
  return actor;
}

export async function requireProductManager() {
  const actor = await requireProductViewer();
  if (!canManageProducts(actor.role)) throw new Error("FORBIDDEN");
  return actor;
}
