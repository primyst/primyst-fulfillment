import { and, desc, eq, ilike, or } from "drizzle-orm";
import { db } from "@/lib/db";
import { auditEvents, categories, inventory, products } from "@/db/schema";
import { type CreateProductInput, type UpdateProductInput } from "@/lib/validation/product";

function snapshot(product: typeof products.$inferSelect) {
  return {
    id: product.id,
    sku: product.sku,
    name: product.name,
    description: product.description,
    categoryId: product.categoryId,
    unitPriceAmount: product.unitPriceAmount,
    currency: product.currency,
    status: product.status,
  };
}

export async function listCategories() {
  return db.select().from(categories).orderBy(categories.name);
}

export async function listProducts(input: {
  search?: string;
  status?: "ACTIVE" | "INACTIVE";
  limit: number;
  offset: number;
}) {
  const filters = [];
  if (input.status) filters.push(eq(products.status, input.status));

  if (input.search) {
    const pattern = `%${input.search}%`;
    filters.push(or(
      ilike(products.sku, pattern),
      ilike(products.name, pattern),
      ilike(products.description, pattern),
    ));
  }

  return db
    .select({
      id: products.id,
      sku: products.sku,
      name: products.name,
      description: products.description,
      categoryId: products.categoryId,
      categoryName: categories.name,
      unitPriceAmount: products.unitPriceAmount,
      currency: products.currency,
      status: products.status,
      onHandQuantity: inventory.onHandQuantity,
      reservedQuantity: inventory.reservedQuantity,
    })
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .innerJoin(inventory, eq(products.id, inventory.productId))
    .where(filters.length ? and(...filters) : undefined)
    .orderBy(desc(products.createdAt))
    .limit(input.limit)
    .offset(input.offset);
}

export async function createProduct(input: CreateProductInput, actorId: string) {
  return db.transaction(async (tx) => {
    const [product] = await tx.insert(products).values({
      sku: input.sku,
      name: input.name,
      description: input.description ?? null,
      categoryId: input.categoryId ?? null,
      unitPriceAmount: input.unitPriceAmount,
      currency: "GBP",
      status: "ACTIVE",
    }).returning();

    await tx.insert(inventory).values({
      productId: product.id,
      onHandQuantity: 0,
      reservedQuantity: 0,
    });

    await tx.insert(auditEvents).values({
      actorId,
      action: "PRODUCT_CREATED",
      entityType: "PRODUCT",
      entityId: product.id,
      newData: snapshot(product),
    });

    return product;
  });
}

export async function updateProduct(id: string, input: UpdateProductInput, actorId: string) {
  return db.transaction(async (tx) => {
    const [existing] = await tx.select().from(products).where(eq(products.id, id)).limit(1);
    if (!existing) return null;

    const [updated] = await tx.update(products).set({
      ...input,
      description: input.description === undefined ? undefined : input.description ?? null,
      categoryId: input.categoryId === undefined ? undefined : input.categoryId ?? null,
      updatedAt: new Date(),
    }).where(eq(products.id, id)).returning();

    const action = input.status !== undefined && input.status !== existing.status
      ? (input.status === "ACTIVE" ? "PRODUCT_ACTIVATED" : "PRODUCT_DEACTIVATED")
      : "PRODUCT_UPDATED";

    await tx.insert(auditEvents).values({
      actorId,
      action,
      entityType: "PRODUCT",
      entityId: id,
      previousData: snapshot(existing),
      newData: snapshot(updated),
    });

    return updated;
  });
}
