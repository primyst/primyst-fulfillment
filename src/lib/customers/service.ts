import { and, desc, eq, ilike, or } from "drizzle-orm";
import { db } from "@/lib/db";
import { auditEvents, customers } from "@/db/schema";
import { type CreateCustomerInput, type UpdateCustomerInput } from "@/lib/validation/customer";

function auditSnapshot(customer: typeof customers.$inferSelect) {
  return {
    id: customer.id,
    businessName: customer.businessName,
    contactName: customer.contactName,
    email: customer.email,
    phone: customer.phone,
    addressLine1: customer.addressLine1,
    addressLine2: customer.addressLine2,
    city: customer.city,
    postcode: customer.postcode,
    country: customer.country,
    status: customer.status,
    notes: customer.notes,
  };
}

export async function listCustomers(input: {
  search?: string;
  status?: "ACTIVE" | "INACTIVE";
  limit: number;
  offset: number;
}) {
  const filters = [];

  if (input.status) filters.push(eq(customers.status, input.status));

  if (input.search) {
    const pattern = `%${input.search}%`;
    filters.push(
      or(
        ilike(customers.businessName, pattern),
        ilike(customers.contactName, pattern),
        ilike(customers.email, pattern),
        ilike(customers.phone, pattern),
      ),
    );
  }

  return db
    .select()
    .from(customers)
    .where(filters.length ? and(...filters) : undefined)
    .orderBy(desc(customers.createdAt))
    .limit(input.limit)
    .offset(input.offset);
}

export async function getCustomer(id: string) {
  const result = await db.select().from(customers).where(eq(customers.id, id)).limit(1);
  return result[0] ?? null;
}

export async function createCustomer(input: CreateCustomerInput, actorId: string) {
  return db.transaction(async (tx) => {
    const [customer] = await tx.insert(customers).values({
      businessName: input.businessName,
      contactName: input.contactName,
      email: input.email ?? null,
      phone: input.phone ?? null,
      addressLine1: input.addressLine1 ?? null,
      addressLine2: input.addressLine2 ?? null,
      city: input.city ?? null,
      postcode: input.postcode ?? null,
      country: input.country,
      notes: input.notes ?? null,
    }).returning();

    await tx.insert(auditEvents).values({
      actorId,
      action: "CUSTOMER_CREATED",
      entityType: "CUSTOMER",
      entityId: customer.id,
      newData: auditSnapshot(customer),
    });

    return customer;
  });
}

export async function updateCustomer(id: string, input: UpdateCustomerInput, actorId: string) {
  return db.transaction(async (tx) => {
    const [existing] = await tx.select().from(customers).where(eq(customers.id, id)).limit(1);
    if (!existing) return null;

    const [updated] = await tx.update(customers).set({
      ...input,
      email: input.email === undefined ? undefined : input.email ?? null,
      phone: input.phone === undefined ? undefined : input.phone ?? null,
      addressLine1: input.addressLine1 === undefined ? undefined : input.addressLine1 ?? null,
      addressLine2: input.addressLine2 === undefined ? undefined : input.addressLine2 ?? null,
      city: input.city === undefined ? undefined : input.city ?? null,
      postcode: input.postcode === undefined ? undefined : input.postcode ?? null,
      notes: input.notes === undefined ? undefined : input.notes ?? null,
      updatedAt: new Date(),
    }).where(eq(customers.id, id)).returning();

    await tx.insert(auditEvents).values({
      actorId,
      action: input.status !== undefined && input.status !== existing.status\n        ? (input.status === "ACTIVE" ? "CUSTOMER_ACTIVATED" : "CUSTOMER_DEACTIVATED")\n        : "CUSTOMER_UPDATED",
      entityType: "CUSTOMER",
      entityId: id,
      previousData: auditSnapshot(existing),
      newData: auditSnapshot(updated),
    });

    return updated;
  });
}
