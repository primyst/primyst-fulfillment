import { getAuthenticatedStaff } from "@/lib/auth/get-staff";

export const STAFF_MANAGEMENT_ROLES = ["OWNER", "ADMINISTRATOR"] as const;

export function canManageStaff(role: string) {
  return STAFF_MANAGEMENT_ROLES.includes(role as (typeof STAFF_MANAGEMENT_ROLES)[number]);
}

export async function requireAuthenticatedStaff() {
  const actor = await getAuthenticatedStaff();

  if (!actor) {
    throw new Error("AUTHENTICATION_REQUIRED");
  }

  return actor;
}

export async function requireStaffManagement() {
  const actor = await requireAuthenticatedStaff();

  if (!canManageStaff(actor.role)) {
    throw new Error("FORBIDDEN");
  }

  return actor;
}
