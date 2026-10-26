import { createHash, randomBytes } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import { and, desc, eq, gt, isNull } from "drizzle-orm";
import { db } from "@/lib/db";
import { account, session as authSession, user } from "@/db/auth-schema";
import { auditEvents, staff, staffActivationTokens } from "@/db/schema";
import type { CreateStaffInput, UpdateStaffInput } from "@/lib/validation/staff";

const ACTIVATION_TTL_MS = 24 * 60 * 60 * 1000;

function auditSnapshot(record: typeof staff.$inferSelect) {
  return {
    id: record.id,
    firstName: record.firstName,
    lastName: record.lastName,
    email: record.email,
    role: record.role,
    status: record.status,
    authUserId: record.authUserId,
  };
}

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function listStaff() {
  return db
    .select({
      id: staff.id,
      firstName: staff.firstName,
      lastName: staff.lastName,
      email: staff.email,
      role: staff.role,
      status: staff.status,
      authUserId: staff.authUserId,
      createdAt: staff.createdAt,
      updatedAt: staff.updatedAt,
    })
    .from(staff)
    .orderBy(desc(staff.createdAt));
}

export async function createStaff(input: CreateStaffInput, actorId: string) {
  return db.transaction(async (tx) => {
    const email = input.email.toLowerCase();

    const existing = await tx
      .select({ id: staff.id })
      .from(staff)
      .where(eq(staff.email, email))
      .limit(1);

    if (existing.length > 0) {
      throw new Error("STAFF_EMAIL_ALREADY_EXISTS");
    }

    const [created] = await tx.insert(staff).values({
      firstName: input.firstName,
      lastName: input.lastName,
      email,
      role: input.role,
      status: "INACTIVE",
    }).returning();

    await tx.insert(auditEvents).values({
      actorId,
      action: "STAFF_CREATED",
      entityType: "STAFF",
      entityId: created.id,
      previousData: null,
      newData: auditSnapshot(created),
    });

    return created;
  });
}

export async function updateStaff(
  id: string,
  input: UpdateStaffInput,
  actorId: string,
) {
  return db.transaction(async (tx) => {
    const [existing] = await tx
      .select()
      .from(staff)
      .where(eq(staff.id, id))
      .limit(1);

    if (!existing) return null;

    if (existing.role === "OWNER") {
      throw new Error("OWNER_PROTECTED");
    }

    const [updated] = await tx
      .update(staff)
      .set({
        role: input.role ?? existing.role,
        status: input.status ?? existing.status,
        updatedAt: new Date(),
      })
      .where(eq(staff.id, id))
      .returning();

    if (input.role && input.role !== existing.role) {
      await tx.insert(auditEvents).values({
        actorId,
        action: "STAFF_ROLE_CHANGED",
        entityType: "STAFF",
        entityId: id,
        previousData: { role: existing.role },
        newData: { role: updated.role },
      });
    }

    if (input.status && input.status !== existing.status) {
      await tx.insert(auditEvents).values({
        actorId,
        action: input.status === "ACTIVE" ? "STAFF_ACTIVATED" : "STAFF_DEACTIVATED",
        entityType: "STAFF",
        entityId: id,
        previousData: { status: existing.status },
        newData: { status: updated.status },
      });

      if (input.status === "INACTIVE" && existing.authUserId) {
        await tx.delete(authSession).where(eq(authSchemaSession.userId, existing.authUserId));
      }
    }

    return updated;
  });
}

export async function createActivationToken(staffId: string, actorId: string) {
  return db.transaction(async (tx) => {
    const [target] = await tx
      .select()
      .from(staff)
      .where(eq(staff.id, staffId))
      .limit(1);

    if (!target) throw new Error("STAFF_NOT_FOUND");
    if (target.role === "OWNER") throw new Error("OWNER_PROTECTED");

    if (target.authUserId) {
      const [activated] = await tx
        .update(staff)
        .set({ status: "ACTIVE", updatedAt: new Date() })
        .where(eq(staff.id, staffId))
        .returning();

      if (target.status !== "ACTIVE") {
        await tx.insert(auditEvents).values({
          actorId,
          action: "STAFF_ACTIVATED",
          entityType: "STAFF",
          entityId: staffId,
          previousData: { status: target.status },
          newData: { status: activated.status },
        });
      }

      return { kind: "reactivated" as const, staff: activated };
    }

    await tx
      .update(staffActivationTokens)
      .set({ usedAt: new Date() })
      .where(and(
        eq(staffActivationTokens.staffId, staffId),
        isNull(staffActivationTokens.usedAt),
      ));

    const token = randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + ACTIVATION_TTL_MS);

    await tx.insert(staffActivationTokens).values({
      staffId,
      tokenHash: hashToken(token),
      expiresAt,
      createdBy: actorId,
    });

    return { kind: "setup" as const, token, expiresAt, staff: target };
  });
}

export async function completeStaffActivation(token: string, password: string) {
  const tokenHash = hashToken(token);

  return db.transaction(async (tx) => {
    const [activation] = await tx
      .select({
        tokenId: staffActivationTokens.id,
        staffId: staffActivationTokens.staffId,
        expiresAt: staffActivationTokens.expiresAt,
        createdBy: staffActivationTokens.createdBy,
        firstName: staff.firstName,
        lastName: staff.lastName,
        email: staff.email,
        status: staff.status,
        authUserId: staff.authUserId,
      })
      .from(staffActivationTokens)
      .innerJoin(staff, eq(staff.id, staffActivationTokens.staffId))
      .where(and(
        eq(staffActivationTokens.tokenHash, tokenHash),
        isNull(staffActivationTokens.usedAt),
        gt(staffActivationTokens.expiresAt, new Date()),
      ))
      .limit(1);

    if (!activation) throw new Error("INVALID_ACTIVATION_TOKEN");
    if (activation.authUserId) throw new Error("STAFF_ALREADY_ACTIVATED");
    if (activation.status === "INACTIVE" && !activation.authUserId) {
      // Initial activation is allowed; deactivated staff without credentials remains eligible.
    }

    const consumed = await tx
      .update(staffActivationTokens)
      .set({ usedAt: new Date() })
      .where(and(
        eq(staffActivationTokens.id, activation.tokenId),
        isNull(staffActivationTokens.usedAt),
      ))
      .returning({ id: staffActivationTokens.id });

    if (consumed.length === 0) throw new Error("INVALID_ACTIVATION_TOKEN");

    const existingUser = await tx
      .select({ id: user.id })
      .from(user)
      .where(eq(user.email, activation.email))
      .limit(1);

    if (existingUser.length > 0) {
      throw new Error("AUTH_EMAIL_ALREADY_EXISTS");
    }

    const userId = crypto.randomUUID();
    const accountId = crypto.randomUUID();
    const passwordHash = await hashPassword(password);

    await tx.insert(user).values({
      id: userId,
      name: `${activation.firstName} ${activation.lastName}`,
      email: activation.email,
      emailVerified: true,
    });

    await tx.insert(account).values({
      id: accountId,
      accountId: userId,
      providerId: "credential",
      userId,
      password: passwordHash,
    });

    const [activated] = await tx
      .update(staff)
      .set({
        authUserId: userId,
        status: "ACTIVE",
        updatedAt: new Date(),
      })
      .where(and(eq(staff.id, activation.staffId), isNull(staff.authUserId)))
      .returning();

    if (!activated) throw new Error("STAFF_ACTIVATION_CONFLICT");

    await tx.insert(auditEvents).values({
      actorId: null,
      action: "STAFF_ACTIVATION_COMPLETED",
      entityType: "STAFF",
      entityId: activation.staffId,
      previousData: { status: activation.status, authUserId: null },
      newData: { status: "ACTIVE", authUserId: userId },
      metadata: { initiatedBy: activation.createdBy },
    });

    return activated;
  });
}

export async function getActivationTarget(token: string) {
  const tokenHash = hashToken(token);

  const [result] = await db
    .select({
      firstName: staff.firstName,
      lastName: staff.lastName,
      email: staff.email,
      expiresAt: staffActivationTokens.expiresAt,
    })
    .from(staffActivationTokens)
    .innerJoin(staff, eq(staff.id, staffActivationTokens.staffId))
    .where(and(
      eq(staffActivationTokens.tokenHash, tokenHash),
      isNull(staffActivationTokens.usedAt),
      gt(staffActivationTokens.expiresAt, new Date()),
    ))
    .limit(1);

  return result ?? null;
}
