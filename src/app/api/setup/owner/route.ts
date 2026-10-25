import { timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { hashPassword } from "better-auth/crypto";
import { eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { authAccount, authUser } from "@/db/auth-schema";
import { auditEvents, staff } from "@/db/schema";

const ownerBootstrapSchema = z.object({
  bootstrapSecret: z.string().min(1),
  firstName: z.string().trim().min(1).max(100),
  lastName: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(320),
  password: z.string().min(8).max(128),
});

function secretsMatch(provided: string, expected: string) {
  const providedBuffer = Buffer.from(provided);
  const expectedBuffer = Buffer.from(expected);

  if (providedBuffer.length !== expectedBuffer.length) return false;

  return timingSafeEqual(providedBuffer, expectedBuffer);
}

export async function POST(request: Request) {
  const expectedSecret = process.env.OWNER_BOOTSTRAP_SECRET;

  if (!expectedSecret) {
    return Response.json(
      { error: "Owner bootstrap is not configured." },
      { status: 503 },
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = ownerBootstrapSchema.safeParse(body);

  if (!parsed.success || !secretsMatch(parsed.data.bootstrapSecret, expectedSecret)) {
    return Response.json({ error: "Invalid bootstrap request." }, { status: 401 });
  }

  const { firstName, lastName, email, password } = parsed.data;
  const normalizedEmail = email.toLowerCase();
  const name = `${firstName} ${lastName}`;
  const passwordHash = await hashPassword(password);

  try {
    const result = await db.transaction(async (tx) => {
      const existingOwner = await tx
        .select({ id: staff.id })
        .from(staff)
        .where(eq(staff.role, "OWNER"))
        .limit(1);

      if (existingOwner.length > 0) {
        return { created: false as const };
      }

      const existingUser = await tx
        .select({ id: authUser.id })
        .from(authUser)
        .where(eq(authUser.email, normalizedEmail))
        .limit(1);

      if (existingUser.length > 0) {
        throw new Error("AUTH_EMAIL_ALREADY_EXISTS");
      }

      const userId = crypto.randomUUID();
      const staffId = crypto.randomUUID();
      const accountId = crypto.randomUUID();

      await tx.insert(authUser).values({
        id: userId,
        name,
        email: normalizedEmail,
        emailVerified: true,
      });

      await tx.insert(authAccount).values({
        id: accountId,
        accountId: userId,
        providerId: "credential",
        userId,
        password: passwordHash,
      });

      await tx.insert(staff).values({
        id: staffId,
        firstName,
        lastName,
        email: normalizedEmail,
        role: "OWNER",
        status: "ACTIVE",
        authUserId: userId,
      });

      await tx.insert(auditEvents).values({
        actorId: null,
        action: "OWNER_BOOTSTRAPPED",
        entityType: "STAFF",
        entityId: staffId,
        previousData: null,
        newData: {
          firstName,
          lastName,
          email: normalizedEmail,
          role: "OWNER",
        },
        metadata: {
          source: "owner_bootstrap",
        },
      });

      return { created: true as const };
    });

    if (!result.created) {
      return Response.json(
        { error: "Owner has already been created." },
        { status: 410 },
      );
    }

    return Response.json(
      { ok: true, message: "Owner created successfully." },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof Error && error.message === "AUTH_EMAIL_ALREADY_EXISTS") {
      return Response.json(
        { error: "That email is already registered." },
        { status: 409 },
      );
    }

    if (
      error instanceof Error &&
      (error.message.includes("staff_single_owner_unique") ||
        error.message.includes("staff_role"))
    ) {
      return Response.json(
        { error: "Owner has already been created." },
        { status: 410 },
      );
    }

    console.error("Owner bootstrap failed", error);
    return Response.json(
      { error: "Unable to create owner." },
      { status: 500 },
    );
  }
}
