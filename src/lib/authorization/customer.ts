import { getAuthenticatedStaff } from "@/lib/auth/get-staff";

const CUSTOMER_WRITE_ROLES = ["OWNER", "ADMINISTRATOR", "OPERATIONS_MANAGER"] as const;

export function canManageCustomers(role: string) {
  return CUSTOMER_WRITE_ROLES.includes(role as (typeof CUSTOMER_WRITE_ROLES)[number]);
}

export async function requireCustomerViewer() {
  const actor = await getAuthenticatedStaff();
  if (!actor) throw new Error("AUTHENTICATION_REQUIRED");
  return actor;
}

export async function requireCustomerManager() {
  const actor = await requireCustomerViewer();
  if (!canManageCustomers(actor.role)) throw new Error("FORBIDDEN");
  return actor;
}
