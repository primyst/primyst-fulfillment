import { getAuthenticatedStaff } from "@/lib/auth/get-staff";

const PAYMENT_WRITE_ROLES = ["OWNER", "ADMINISTRATOR", "OPERATIONS_MANAGER", "ACCOUNTANT"] as const;

export function canManagePayments(role: string) {
  return PAYMENT_WRITE_ROLES.includes(role as (typeof PAYMENT_WRITE_ROLES)[number]);
}

export async function requirePaymentManager() {
  const actor = await getAuthenticatedStaff();

  if (!actor) throw new Error("AUTHENTICATION_REQUIRED");
  if (!canManagePayments(actor.role)) throw new Error("FORBIDDEN");

  return actor;
}

export async function requirePaymentViewer() {
  const actor = await getAuthenticatedStaff();

  if (!actor) throw new Error("AUTHENTICATION_REQUIRED");

  return actor;
}
