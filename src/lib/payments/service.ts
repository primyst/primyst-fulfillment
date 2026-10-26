import { and, eq, sql } from "drizzle-orm";
import { customers, auditEvents, fulfilments, inventory, orderItems, orders, payments } from "@/db/schema";
import { db } from "@/lib/db";
import { stripe } from "@/lib/stripe";

function getAppUrl() {
  const value = process.env.APP_URL;
  if (!value) throw new Error("APP_URL_NOT_CONFIGURED");
  return value.replace(/\/$/, "");
}

function paymentSnapshot(payment: typeof payments.$inferSelect) {
  return {
    id: payment.id,
    orderId: payment.orderId,
    provider: payment.provider,
    providerReference: payment.providerReference,
    amount: payment.amount,
    currency: payment.currency,
    status: payment.status,
    paidAt: payment.paidAt,
    failureReason: payment.failureReason,
  };
}

export async function createCheckoutSession(orderId: string, actorId: string) {
  const [order] = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1);
  if (!order) return null;

  if (order.status !== "AWAITING_PAYMENT") {
    throw new Error("ORDER_NOT_AWAITING_PAYMENT");
  }

  if (order.totalAmount <= 0) {
    throw new Error("ORDER_AMOUNT_INVALID");
  }

  const [successfulPayment] = await db.select().from(payments)
    .where(and(eq(payments.orderId, orderId), eq(payments.status, "SUCCESSFUL")))
    .limit(1);

  if (successfulPayment) throw new Error("ORDER_ALREADY_PAID");

  const [pendingPayment] = await db.select().from(payments)
    .where(and(eq(payments.orderId, orderId), eq(payments.status, "PENDING")))
    .orderBy(payments.createdAt)
    .limit(1);

  if (pendingPayment?.checkoutUrl) {
    return { payment: pendingPayment, checkoutUrl: pendingPayment.checkoutUrl };
  }

  const [customer] = await db.select().from(customers)
    .where(eq(customers.id, order.customerId))
    .limit(1);

  const items = await db.select().from(orderItems)
    .where(eq(orderItems.orderId, orderId));

  if (!items.length) throw new Error("ORDER_ITEMS_MISSING");

  const lineItems: Array<{
    price_data: {
      currency: string;
      product_data: { name: string; metadata: { sku: string } };
      unit_amount: number;
    };
    quantity: number;
  }> = items.map((item) => ({
    price_data: {
      currency: order.currency.toLowerCase(),
      product_data: {
        name: item.productName,
        metadata: { sku: item.productSku },
      },
      unit_amount: item.unitPriceAmount,
    },
    quantity: item.quantity,
  }));

  if (order.shippingAmount > 0) {
    lineItems.push({
      price_data: {
        currency: order.currency.toLowerCase(),
        product_data: {
          name: "Shipping",
          metadata: { sku: "SHIPPING" },
        },
        unit_amount: order.shippingAmount,
      },
      quantity: 1,
    });
  }

  let couponId: string | undefined;
  if (order.discountAmount > 0) {
    const coupon = await stripe.coupons.create({
      amount_off: order.discountAmount,
      currency: order.currency.toLowerCase(),
      duration: "once",
      name: `Order ${order.orderNumber} discount`,
    });
    couponId = coupon.id;
  }

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: lineItems,
    discounts: couponId ? [{ coupon: couponId }] : undefined,
    customer_email: customer?.email ?? undefined,
    client_reference_id: order.id,
    metadata: { orderId: order.id },
    success_url: `${getAppUrl()}/orders?payment=success&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${getAppUrl()}/orders?payment=cancelled&order_id=${order.id}`,
  });

  if (!session.url) throw new Error("STRIPE_CHECKOUT_URL_MISSING");

  const [payment] = await db.insert(payments).values({
    orderId: order.id,
    provider: "STRIPE",
    providerReference: session.id,
    amount: order.totalAmount,
    currency: order.currency,
    status: "PENDING",
    checkoutUrl: session.url,
    metadata: { stripeCheckoutSessionId: session.id },
  }).returning();

  await db.insert(auditEvents).values({
    actorId,
    action: "PAYMENT_INITIATED",
    entityType: "PAYMENT",
    entityId: payment.id,
    newData: paymentSnapshot(payment),
  });

  return { payment, checkoutUrl: session.url };
}

export async function settleSuccessfulCheckout(sessionId: string) {
  const session = await stripe.checkout.sessions.retrieve(sessionId);

  if (session.mode !== "payment") throw new Error("INVALID_CHECKOUT_SESSION");
  if (session.payment_status !== "paid") throw new Error("PAYMENT_NOT_SUCCESSFUL");

  const [payment] = await db.select().from(payments)
    .where(eq(payments.providerReference, session.id))
    .limit(1);

  if (!payment) throw new Error("PAYMENT_NOT_FOUND");
  if (payment.status === "SUCCESSFUL") return payment;

  const orderId = session.metadata?.orderId ?? session.client_reference_id;
  if (!orderId || orderId !== payment.orderId) {
    throw new Error("PAYMENT_ORDER_REFERENCE_MISMATCH");
  }

  return db.transaction(async (tx) => {
    const [lockedPayment] = await tx.select().from(payments)
      .where(eq(payments.id, payment.id))
      .limit(1);

    if (!lockedPayment) throw new Error("PAYMENT_NOT_FOUND");
    if (lockedPayment.status === "SUCCESSFUL") return lockedPayment;

    const [order] = await tx.select().from(orders)
      .where(eq(orders.id, lockedPayment.orderId))
      .limit(1);

    if (!order) throw new Error("ORDER_NOT_FOUND");
    if (order.status !== "AWAITING_PAYMENT") throw new Error("ORDER_NOT_AWAITING_PAYMENT");

    if (session.amount_total !== lockedPayment.amount) {
      throw new Error("PAYMENT_AMOUNT_MISMATCH");
    }

    if (session.currency?.toUpperCase() !== lockedPayment.currency) {
      throw new Error("PAYMENT_CURRENCY_MISMATCH");
    }

    const items = await tx.select().from(orderItems)
      .where(eq(orderItems.orderId, order.id));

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

    const [updatedPayment] = await tx.update(payments).set({
      status: "SUCCESSFUL",
      paidAt: new Date(),
      updatedAt: new Date(),
      metadata: {
        stripeCheckoutSessionId: session.id,
        paymentIntentId: typeof session.payment_intent === "string"
          ? session.payment_intent
          : session.payment_intent?.id ?? null,
      },
    }).where(and(
      eq(payments.id, lockedPayment.id),
      eq(payments.status, "PENDING"),
    )).returning();

    if (!updatedPayment) return lockedPayment;

    const [updatedOrder] = await tx.update(orders).set({
      status: "PAID",
      updatedAt: new Date(),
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
        actorId: null,
        action: "PAYMENT_SUCCESSFUL",
        entityType: "PAYMENT",
        entityId: lockedPayment.id,
        previousData: paymentSnapshot(lockedPayment),
        newData: paymentSnapshot(updatedPayment),
        metadata: { provider: "STRIPE", checkoutSessionId: session.id },
      },
      {
        actorId: null,
        action: "ORDER_PAID",
        entityType: "ORDER",
        entityId: order.id,
        previousData: { status: order.status },
        newData: { status: updatedOrder.status },
      },
      {
        actorId: null,
        action: "INVENTORY_RESERVED",
        entityType: "ORDER",
        entityId: order.id,
        newData: {
          items: items.map((item) => ({ productId: item.productId, quantity: item.quantity })),
        },
      },
      {
        actorId: null,
        action: "FULFILMENT_CREATED",
        entityType: "FULFILMENT",
        entityId: fulfilment?.id ?? order.id,
        newData: fulfilment ?? { orderId: order.id },
      },
    ]);

    return updatedPayment;
  });
}

export async function markCheckoutFailed(sessionId: string, reason: string) {
  const [payment] = await db.select().from(payments)
    .where(eq(payments.providerReference, sessionId))
    .limit(1);

  if (!payment || payment.status !== "PENDING") return payment ?? null;

  const [updated] = await db.update(payments).set({
    status: "FAILED",
    failureReason: reason,
    updatedAt: new Date(),
  }).where(and(
    eq(payments.id, payment.id),
    eq(payments.status, "PENDING"),
  )).returning();

  return updated ?? payment;
}
