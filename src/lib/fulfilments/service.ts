import { and, desc, eq, sql } from "drizzle-orm";
import { auditEvents, fulfilments, inventory, inventoryMovements, orderItems, orders, staff } from "@/db/schema";
import { db } from "@/lib/db";
import type { UpdateFulfilmentInput } from "@/lib/validation/fulfilment";

const transitions: Record<string, string[]> = {
  PENDING: ["PICKING", "CANCELLED"],
  PICKING: ["PACKING", "CANCELLED"],
  PACKING: ["DISPATCHED", "CANCELLED"],
  DISPATCHED: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
};

export async function listFulfilments(limit = 50, offset = 0) {
  return db
    .select({
      id: fulfilments.id,
      orderId: fulfilments.orderId,
      orderNumber: orders.orderNumber,
      customerId: orders.customerId,
      status: fulfilments.status,
      assignedTo: fulfilments.assignedTo,
      assignedName: sql<string | null>`concat(${staff.firstName}, ' ', ${staff.lastName})`,
      trackingReference: fulfilments.trackingReference,
      dispatchedAt: fulfilments.dispatchedAt,
      deliveredAt: fulfilments.deliveredAt,
      notes: fulfilments.notes,
      createdAt: fulfilments.createdAt,
      updatedAt: fulfilments.updatedAt,
    })
    .from(fulfilments)
    .innerJoin(orders, eq(orders.id, fulfilments.orderId))
    .leftJoin(staff, eq(staff.id, fulfilments.assignedTo))
    .orderBy(desc(fulfilments.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function getFulfilment(id: string) {
  const [result] = await db
    .select()
    .from(fulfilments)
    .where(eq(fulfilments.id, id))
    .limit(1);
  return result ?? null;
}

export async function updateFulfilment(id: string, input: UpdateFulfilmentInput, actorId: string) {
  return db.transaction(async (tx) => {
    const [existing] = await tx.select().from(fulfilments).where(eq(fulfilments.id, id)).limit(1);
    if (!existing) return null;

    if (existing.status === input.status && input.assignedTo === undefined &&
        input.trackingReference === undefined && input.notes === undefined) {
      return existing;
    }

    if (existing.status !== input.status) {
      const allowed = transitions[existing.status] ?? [];
      if (!allowed.includes(input.status)) throw new Error("INVALID_FULFILMENT_TRANSITION");
    }

    const [order] = await tx.select().from(orders).where(eq(orders.id, existing.orderId)).limit(1);
    if (!order) throw new Error("ORDER_NOT_FOUND");

    if (input.status === "PICKING" && !input.assignedTo && !existing.assignedTo) {
      throw new Error("ASSIGNEE_REQUIRED");
    }

    if (input.status === "DELIVERED" && existing.status !== "DISPATCHED") {
      throw new Error("MUST_BE_DISPATCHED");
    }

    const now = new Date();
    const dispatchedAt = input.status === "DISPATCHED" && existing.status !== "DISPATCHED"
      ? now
      : existing.dispatchedAt;
    const deliveredAt = input.status === "DELIVERED" && existing.status !== "DELIVERED"
      ? now
      : existing.deliveredAt;

    const [updated] = await tx.update(fulfilments).set({
      status: input.status,
      assignedTo: input.assignedTo === undefined ? existing.assignedTo : input.assignedTo,
      trackingReference: input.trackingReference === undefined ? existing.trackingReference : input.trackingReference,
      notes: input.notes === undefined ? existing.notes : input.notes,
      dispatchedAt,
      deliveredAt,
      updatedAt: now,
    }).where(eq(fulfilments.id, id)).returning();

    if (input.status === "DISPATCHED" && existing.status !== "DISPATCHED") {
      const items = await tx.select().from(orderItems).where(eq(orderItems.orderId, order.id));

      for (const item of items) {
        const [inventoryRow] = await tx.update(inventory).set({
          onHandQuantity: sql`${inventory.onHandQuantity} - ${item.quantity}`,
          reservedQuantity: sql`${inventory.reservedQuantity} - ${item.quantity}`,
          updatedAt: now,
        }).where(and(
          eq(inventory.productId, item.productId),
          sql`${inventory.reservedQuantity} >= ${item.quantity}`,
          sql`${inventory.onHandQuantity} >= ${item.quantity}`,
        )).returning();

        if (!inventoryRow) throw new Error("INVENTORY_DISPATCH_CONFLICT");

        await tx.insert(inventoryMovements).values({
          inventoryId: inventoryRow.id,
          type: "DISPATCH",
          quantityDelta: -item.quantity,
          reference: order.orderNumber,
          createdBy: actorId,
        });
      }
    }

    await tx.insert(auditEvents).values({
      actorId,
      action: `FULFILMENT_${input.status}`,
      entityType: "FULFILMENT",
      entityId: id,
      previousData: {
        status: existing.status,
        assignedTo: existing.assignedTo,
        trackingReference: existing.trackingReference,
        dispatchedAt: existing.dispatchedAt,
        deliveredAt: existing.deliveredAt,
        notes: existing.notes,
      },
      newData: {
        status: updated.status,
        assignedTo: updated.assignedTo,
        trackingReference: updated.trackingReference,
        dispatchedAt: updated.dispatchedAt,
        deliveredAt: updated.deliveredAt,
        notes: updated.notes,
      },
    });

    return updated;
  });
}
