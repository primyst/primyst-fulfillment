import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { staff } from "@/db/schema";

export async function getAuthenticatedStaff() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) return null;

  const result = await db
    .select({
      id: staff.id,
      firstName: staff.firstName,
      lastName: staff.lastName,
      email: staff.email,
      role: staff.role,
      status: staff.status,
    })
    .from(staff)
    .where(eq(staff.authUserId, session.user.id))
    .limit(1);

  const actor = result[0];

  if (!actor || actor.status !== "ACTIVE") return null;

  return actor;
}
