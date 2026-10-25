import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { staff } from "@/db/schema";

export async function requireStaff(actorId: string | null) {
  if (!actorId) throw new Error("AUTHENTICATION_REQUIRED");

  const result = await db
    .select({ id: staff.id, role: staff.role, status: staff.status })
    .from(staff)
    .where(eq(staff.id, actorId))
    .limit(1);

  const actor = result[0];

  if (!actor || actor.status !== "ACTIVE") {
    throw new Error("AUTHENTICATION_REQUIRED");
  }

  return actor;
}
