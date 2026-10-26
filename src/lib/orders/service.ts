import { and, desc, eq, ilike, or, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { auditEvents, customers, orderItems, orders, products } from "@/db/schema";
import { type CreateOrderInput } from "@/lib/validation/order";

function orderSnapshot(order: typeof orders.$inferSelect) {
  return {
    id: order.id, orderNumber: order.orderNumber, customerId: order.customerId,
    status: order.status, subtotalAmount: order.subtotalAmount,
    discountAmount: order.discountAmount, shippingAmount: order.shippingAmount,
    totalAmount: order.totalAmount, currency: order.currency,
    customerReference: order.customerReference, notes: order.notes,
  };
}

function generateOrderNumber() {
  const stamp = new Date().toISOString().replace(/[-:TZ.]/g, "").slice(0, 14);
  return `ORD-${stamp}-${Math.floor(Math.random() * 9000 + 1000)}`;
}

export async function listOrders(input: { search?: string; status?: string; limit: number; offset: number }) {
  const filters = [];
  if (input.status) filters.push(eq(orders.status, input.status as any));
  if (input.search) {
    const pattern = `%${input.search}%`;
    filters.push(or(
      ilike(orders.orderNumber, pattern),
      ilike(customers.businessName, pattern),
      ilike(customers.contactName, pattern),
    ));
  }
  return db.select({
    id: orders.id, orderNumber: orders.orderNumber, customerId: customers.id,
    customerName: customers.businessName, status: orders.status,
    totalAmount: orders.totalAmount, currency: orders.currency,
    createdAt: orders.createdAt,
  }).from(orders)
    .innerJoin(customers, eq(orders.customerId, customers.id))
    .where(filters.length ? and(...filters) : undefined)
    .orderBy(desc(orders.createdAt)).limit(input.limit).offset(input.offset);
}

export async function getOrder(id: string) {
  const [order] = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
  if (!order) return null;
  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, id));
  return { order, items };
}

export async function createOrder(input: CreateOrderInput, actorId: string) {
  return db.transaction(async (tx) => {
    const [customer] = await tx.select().from(customers).where(eq(customers.id, input.customerId)).limit(1);
    if (!customer || customer.status !== "ACTIVE") throw new Error("CUSTOMER_NOT_FOUND_OR_INACTIVE");

    const productIds = [...new Set(input.items.map((item) => item.productId))];
    if (productIds.length !== input.items.length) throw new Error("DUPLICATE_PRODUCTS");

    const dbProducts = await tx.select().from(products).where(
      sql`id = ANY(ARRAY[${sql.join(productIds.map((id) => sql`${id}::uuid`), sql`, `)}])`
    );

    if (dbProducts.length !== productIds.length) throw new Error("PRODUCT_NOT_FOUND");

    const byId = new Map(dbProducts.map((product) => [product.id, product]));
    for (const item of input.items) {
      const product = byId.get(item.productId)!;
      if (product.status !== "ACTIVE") throw new Error("PRODUCT_INACTIVE");
    }

    const orderItemsData = input.items.map((item) => {
      const product = byId.get(item.productId)!;
      return {
        productId: product.id,
        productName: product.name,
        productSku: product.sku,
        quantity: item.quantity,
        unitPriceAmount: product.unitPriceAmount,
        lineTotalAmount: product.unitPriceAmount * item.quantity,
      };
    });

    const subtotalAmount = orderItemsData.reduce((sum, item) => sum + item.lineTotalAmount, 0);
    if (input.discountAmount > subtotalAmount) throw new Error("DISCOUNT_EXCEEDS_SUBTOTAL");
    const totalAmount = subtotalAmount - input.discountAmount + input.shippingAmount;

    let orderNumber = generateOrderNumber();
    for (let attempt = 0; attempt < 5; attempt++) {
      const exists = await tx.select({ id: orders.id }).from(orders).where(eq(orders.orderNumber, orderNumber)).limit(1);
      if (!exists[0]) break;
      orderNumber = generateOrderNumber();
    }

    const [order] = await tx.insert(orders).values({
      orderNumber, customerId: customer.id, status: "DRAFT",
      subtotalAmount, discountAmount: input.discountAmount, shippingAmount: input.shippingAmount,
      totalAmount, currency: "GBP", customerReference: input.customerReference ?? null,
      notes: input.notes ?? null,
      shippingAddressLine1: input.shippingAddressLine1 ?? customer.addressLine1,
      shippingAddressLine2: input.shippingAddressLine2 ?? customer.addressLine2,
      shippingCity: input.shippingCity ?? customer.city,
      shippingPostcode: input.shippingPostcode ?? customer.postcode,
      shippingCountry: input.shippingCountry ?? customer.country,
      createdBy: actorId,
    }).returning();

    await tx.insert(orderItems).values(orderItemsData.map((item) => ({ ...item, orderId: order.id })));

    await tx.insert(auditEvents).values({
      actorId, action: "ORDER_CREATED", entityType: "ORDER", entityId: order.id,
      newData: orderSnapshot(order),
    });

    return { order, items: orderItemsData };
  });
}

export async function submitOrderForPayment(id: string, actorId: string) {
  return db.transaction(async (tx) => {
    const [order] = await tx.select().from(orders).where(eq(orders.id, id)).limit(1);
    if (!order) return null;
    if (order.status !== "DRAFT") throw new Error("ORDER_NOT_DRAFT");
    const [updated] = await tx.update(orders).set({ status: "AWAITING_PAYMENT", updatedAt: new Date() })
      .where(and(eq(orders.id, id), eq(orders.status, "DRAFT"))).returning();
    if (!updated) throw new Error("ORDER_NOT_DRAFT");
    await tx.insert(auditEvents).values({
      actorId, action: "ORDER_SUBMITTED_FOR_PAYMENT", entityType: "ORDER", entityId: id,
      previousData: orderSnapshot(order), newData: orderSnapshot(updated),
    });
    return updated;
  });
}

export async function cancelOrder(id: string, actorId: string) {
  return db.transaction(async (tx) => {
    const [order] = await tx.select().from(orders).where(eq(orders.id, id)).limit(1);
    if (!order) return null;
    if (order.status === "PAID" || order.status === "REFUNDED") throw new Error("ORDER_CANNOT_BE_CANCELLED");
    if (order.status === "CANCELLED") return order;
    const [updated] = await tx.update(orders).set({ status: "CANCELLED", updatedAt: new Date() })
      .where(eq(orders.id, id)).returning();
    await tx.insert(auditEvents).values({
      actorId, action: "ORDER_CANCELLED", entityType: "ORDER", entityId: id,
      previousData: orderSnapshot(order), newData: orderSnapshot(updated),
    });
    return updated;
  });
}
