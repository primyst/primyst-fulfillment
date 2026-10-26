import { and, desc, eq, gte, lt, sql, sum } from "drizzle-orm";
import { db } from "@/lib/db";
import { auditEvents, fulfilments, inventory, orders, payments, products, staff } from "@/db/schema";

export async function getDashboardSummary() {
  const now = new Date();
  const startOfDay = new Date(now);
  startOfDay.setUTCHours(0, 0, 0, 0);
  const startOfNextDay = new Date(startOfDay);
  startOfNextDay.setUTCDate(startOfNextDay.getUTCDate() + 1);
  const activityStart = new Date(startOfDay);
  activityStart.setUTCDate(activityStart.getUTCDate() - 6);

  const [
    ordersToday, awaitingPayment, paidOrders, pendingFulfilment, lowStock,
    revenue, recentActivity, dailyOrders, orderActivity, fulfilmentPipeline,
  ] = await Promise.all([
    db.select({ count: sql<number>`count(*)` }).from(orders)
      .where(and(gte(orders.createdAt, startOfDay), lt(orders.createdAt, startOfNextDay))),
    db.select({ count: sql<number>`count(*)` }).from(orders).where(eq(orders.status, "AWAITING_PAYMENT")),
    db.select({ count: sql<number>`count(*)` }).from(orders).where(eq(orders.status, "PAID")),
    db.select({ count: sql<number>`count(*)` }).from(fulfilments)
      .where(sql`${fulfilments.status} IN ('PENDING', 'PICKING', 'PACKING')`),
    db.select({ count: sql<number>`count(*)` }).from(inventory)
      .innerJoin(products, eq(products.id, inventory.productId))
      .where(and(eq(products.status, "ACTIVE"), sql`${inventory.onHandQuantity} - ${inventory.reservedQuantity} <= 5`)),
    db.select({ amount: sum(payments.amount) }).from(payments).where(eq(payments.status, "CONFIRMED")),
    db.select({
      id: auditEvents.id, action: auditEvents.action, entityType: auditEvents.entityType,
      entityId: auditEvents.entityId, createdAt: auditEvents.createdAt,
      actorName: sql<string>`coalesce(concat(${staff.firstName}, ' ', ${staff.lastName}), 'System')`,
    }).from(auditEvents).leftJoin(staff, eq(staff.id, auditEvents.actorId))
      .orderBy(desc(auditEvents.createdAt)).limit(8),
    db.select({
      day: sql<string>`to_char(date_trunc('day', ${orders.createdAt}), 'YYYY-MM-DD')`,
      count: sql<number>`count(*)`,
    }).from(orders).where(gte(orders.createdAt, activityStart))
      .groupBy(sql`date_trunc('day', ${orders.createdAt})`)
      .orderBy(sql`date_trunc('day', ${orders.createdAt})`),
    db.select({ status: orders.status, count: sql<number>`count(*)` }).from(orders).groupBy(orders.status),
    db.select({ status: fulfilments.status, count: sql<number>`count(*)` }).from(fulfilments).groupBy(fulfilments.status),
  ]);

  const orderCounts = Object.fromEntries(orderActivity.map((row) => [row.status, Number(row.count)]));
  const fulfilmentCounts = Object.fromEntries(fulfilmentPipeline.map((row) => [row.status, Number(row.count)]));
  const dailyMap = new Map(dailyOrders.map((row) => [row.day, Number(row.count)]));

  const orderActivityChart = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(activityStart);
    date.setUTCDate(activityStart.getUTCDate() + index);
    const key = date.toISOString().slice(0, 10);
    return {
      label: date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", timeZone: "UTC" }),
      value: dailyMap.get(key) ?? 0,
    };
  });

  return {
    ordersToday: Number(ordersToday[0]?.count ?? 0),
    awaitingPayment: Number(awaitingPayment[0]?.count ?? 0),
    paidOrders: Number(paidOrders[0]?.count ?? 0),
    pendingFulfilment: Number(pendingFulfilment[0]?.count ?? 0),
    lowStock: Number(lowStock[0]?.count ?? 0),
    confirmedRevenue: Number(revenue[0]?.amount ?? 0),
    recentActivity,
    orderActivity: orderActivityChart,
    orderPipeline: [
      { label: "Draft", status: "DRAFT", count: orderCounts.DRAFT ?? 0 },
      { label: "Awaiting payment", status: "AWAITING_PAYMENT", count: orderCounts.AWAITING_PAYMENT ?? 0 },
      { label: "Paid", status: "PAID", count: orderCounts.PAID ?? 0 },
      { label: "Cancelled", status: "CANCELLED", count: orderCounts.CANCELLED ?? 0 },
      { label: "Refunded", status: "REFUNDED", count: orderCounts.REFUNDED ?? 0 },
    ],
    fulfilmentPipeline: [
      { label: "Pending", status: "PENDING", count: fulfilmentCounts.PENDING ?? 0 },
      { label: "Picking", status: "PICKING", count: fulfilmentCounts.PICKING ?? 0 },
      { label: "Packing", status: "PACKING", count: fulfilmentCounts.PACKING ?? 0 },
      { label: "Dispatched", status: "DISPATCHED", count: fulfilmentCounts.DISPATCHED ?? 0 },
      { label: "Delivered", status: "DELIVERED", count: fulfilmentCounts.DELIVERED ?? 0 },
    ],
  };
}

export async function listAuditEvents(limit = 100) {
  return db.select({
    id: auditEvents.id, action: auditEvents.action, entityType: auditEvents.entityType,
    entityId: auditEvents.entityId, previousData: auditEvents.previousData, newData: auditEvents.newData,
    createdAt: auditEvents.createdAt,
    actorName: sql<string>`coalesce(concat(${staff.firstName}, ' ', ${staff.lastName}), 'System')`,
  }).from(auditEvents).leftJoin(staff, eq(staff.id, auditEvents.actorId))
    .orderBy(desc(auditEvents.createdAt)).limit(limit);
}

export function formatMoney(amount: number) {
  return new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", maximumFractionDigits: 2 }).format(amount / 100);
}
