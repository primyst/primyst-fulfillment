import { and, desc, eq, gte, lt, lte, sql, sum } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  auditEvents,
  customers,
  fulfilments,
  inventory,
  orderItems,
  orders,
  payments,
  products,
  staff,
} from "@/db/schema";

export async function getDashboardSummary() {
  const now = new Date();
  const startOfDay = new Date(now);
  startOfDay.setUTCHours(0, 0, 0, 0);
  const startOfNextDay = new Date(startOfDay);
  startOfNextDay.setUTCDate(startOfNextDay.getUTCDate() + 1);

  const [
    ordersToday,
    awaitingPayment,
    paidOrders,
    pendingFulfilment,
    lowStock,
    revenue,
    recentActivity,
  ] = await Promise.all([
    db.select({ count: sql<number>`count(*)` })
      .from(orders)
      .where(and(gte(orders.createdAt, startOfDay), lt(orders.createdAt, startOfNextDay))),

    db.select({ count: sql<number>`count(*)` })
      .from(orders)
      .where(eq(orders.status, "AWAITING_PAYMENT")),

    db.select({ count: sql<number>`count(*)` })
      .from(orders)
      .where(eq(orders.status, "PAID")),

    db.select({ count: sql<number>`count(*)` })
      .from(fulfilments)
      .where(and(
        sql`${fulfilments.status} IN ('PENDING', 'PICKING', 'PACKING')`,
      )),

    db.select({
      count: sql<number>`count(*)`,
    })
      .from(inventory)
      .innerJoin(products, eq(products.id, inventory.productId))
      .where(and(
        eq(products.status, "ACTIVE"),
        sql`${inventory.onHandQuantity} - ${inventory.reservedQuantity} <= 5`,
      )),

    db.select({
      amount: sum(payments.amount),
    })
      .from(payments)
      .where(eq(payments.status, "CONFIRMED")),

    db.select({
      id: auditEvents.id,
      action: auditEvents.action,
      entityType: auditEvents.entityType,
      entityId: auditEvents.entityId,
      createdAt: auditEvents.createdAt,
      actorName: sql<string>`concat(${staff.firstName}, ' ', ${staff.lastName})`,
    })
      .from(auditEvents)
      .leftJoin(staff, eq(staff.id, auditEvents.actorId))
      .orderBy(desc(auditEvents.createdAt))
      .limit(8),
  ]);

  return {
    ordersToday: Number(ordersToday[0]?.count ?? 0),
    awaitingPayment: Number(awaitingPayment[0]?.count ?? 0),
    paidOrders: Number(paidOrders[0]?.count ?? 0),
    pendingFulfilment: Number(pendingFulfilment[0]?.count ?? 0),
    lowStock: Number(lowStock[0]?.count ?? 0),
    confirmedRevenue: Number(revenue[0]?.amount ?? 0),
    recentActivity,
  };
}

export async function listAuditEvents(limit = 100) {
  return db
    .select({
      id: auditEvents.id,
      action: auditEvents.action,
      entityType: auditEvents.entityType,
      entityId: auditEvents.entityId,
      previousData: auditEvents.previousData,
      newData: auditEvents.newData,
      createdAt: auditEvents.createdAt,
      actorName: sql<string>`coalesce(concat(${staff.firstName}, ' ', ${staff.lastName}), 'System')`,
    })
    .from(auditEvents)
    .leftJoin(staff, eq(staff.id, auditEvents.actorId))
    .orderBy(desc(auditEvents.createdAt))
    .limit(limit);
}

export function formatMoney(amount: number) {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    maximumFractionDigits: 2,
  }).format(amount / 100);
}
