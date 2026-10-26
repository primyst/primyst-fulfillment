import { and, eq, sql } from "drizzle-orm";
import { auditEvents, fulfilments, inventory, orderItems, orders, payments } from "@/db/schema";
import { db } from "@/lib/db";

export const PAYMENT_METHODS = [
  "BANK_TRANSFER",
  "CARD_POS",
  "CASH",
  "CREDIT_TERMS",
  "OTHER",
] as const;

export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

function paymentSnapshot(payment: typeof payments.$inferSelect) {
  return {
    id: payment.id,
    orderId: payment.orderId,
    paymentMethod: payment.paymentMethod,
    providerReference: payment.providerReference,
    amount: payment.amount,
    currency: payment.currency,
    status: payment.status,
    confirmedBy: payment.confirmedBy,
    confirmedAt: payment.confirmedAt,
    failureReason: payment.failureReason,
  };
}

export async function confirmOrderPayment(
  orderId: string,
  actorId: string,
  input: {
    method: PaymentMethod;
    reference?: string | null;
    notes?: string | null;
  },
) {
  return db.transaction(async (tx) => {
    const [order] = await tx.select().from(orders).where(eq(orders.id, orderId)).limit(1);
    if (!order) return null;

    if (order.status !== "AWAITING_PAYMENT") {
      throw new Error("ORDER_NOT_AWAITING_PAYMENT");
    }

    const [existingPayment] = await tx.select().from(payments)
      .where(and(eq(payments.orderId, orderId), eq(payments.status, "CONFIRMED")))
      .limit(1);

    if (existingPayment) throw new Error("ORDER_ALREADY_PAID");

    const [payment] = await tx.insert(payments).values({
      orderId,
      provider: "MANUAL",
      providerReference: input.reference?.trim() || null,
      paymentMethod: input.method,
      amount: order.totalAmount,
      currency: order.currency,
      status: "PENDING",
      metadata: input.notes ? { notes: input.notes.trim() } : null,
    }).returning();

    const items = await tx.select().from(orderItems)
      .where(eq(orderItems.orderId, order.id));

    if (!items.length) throw new Error("ORDER_ITEMS_MISSING");

    for (const item of items) {
      const [updatedInventory] = await tx.update(inventory)
        .set({
          reservedQuantity: sql`${inventory.reservedQuantity} + ${item.quantity}`,
          updatedAt: new Date(),
        })
        .where(and(
          eq(inventory.productId, item.productId),
          sql`${inventory.onHandQuantity} - ${inventory.reservedQuantity} >= ${item.quantity}`,
        ))
        .returning();

      if (!updatedInventory) throw new Error("INSUFFICIENT_INVENTORY");
    }

    const now = new Date();

    const [confirmedPayment] = await tx.update(payments).set({
      status: "CONFIRMED",
      confirmedBy: actorId,
      confirmedAt: now,
      paidAt: now,
      updatedAt: now,
    }).where(and(
      eq(payments.id, payment.id),
      eq(payments.status, "PENDING"),
    )).returning();

    if (!confirmedPayment) throw new Error("PAYMENT_CONFIRMATION_CONFLICT");

    const [updatedOrder] = await tx.update(orders).set({
      status: "PAID",
      updatedAt: now,
    }).where(and(
      eq(orders.id, order.id),
      eq(orders.status, "AWAITING_PAYMENT"),
    )).returning();

    if (!updatedOrder) throw new Error("ORDER_PAYMENT_STATE_CONFLICT");

    const [fulfilment] = await tx.insert(fulfilments).values({
      orderId: order.id,
      status: "PENDING",
    }).onConflictDoNothing({ target: fulfilments.orderId }).returning();

    await tx.insert(auditEvents).values([
      {
        actorId,
        action: "PAYMENT_CONFIRMED",
        entityType: "PAYMENT",
        entityId: confirmedPayment.id,
        previousData: paymentSnapshot(payment),
        newData: paymentSnapshot(confirmedPayment),
        metadata: { method: input.method },
      },
      {
        actorId,
        action: "ORDER_PAID",
        entityType: "ORDER",
        entityId: order.id,
        previousData: { status: order.status },
        newData: { status: updatedOrder.status },
      },
      {
        actorId,
        action: "INVENTORY_RESERVED",
        entityType: "ORDER",
        entityId: order.id,
        newData: {
          items: items.map((item) => ({ productId: item.productId, quantity: item.quantity })),
        },
      },
      {
        actorId,
        action: "FULFILMENT_CREATED",
        entityType: "FULFILMENT",
        entityId: fulfilment?.id ?? order.id,
        newData: fulfilment ?? { orderId: order.id },
      },
    ]);

    return { payment: confirmedPayment, order: updatedOrder, fulfilment };
  });
}
