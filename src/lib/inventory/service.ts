import { and, desc, eq, ilike, or, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { auditEvents, categories, inventory, inventoryMovements, products } from "@/db/schema";
import { type InventoryMovementInput } from "@/lib/validation/inventory";

export async function listInventory(input: { search?: string; limit: number; offset: number }) {
  const filters = [];
  if (input.search) {
    const pattern = `%${input.search}%`;
    filters.push(or(ilike(products.sku, pattern), ilike(products.name, pattern)));
  }

  return db
    .select({
      inventoryId: inventory.id,
      productId: products.id,
      sku: products.sku,
      productName: products.name,
      categoryName: categories.name,
      onHandQuantity: inventory.onHandQuantity,
      reservedQuantity: inventory.reservedQuantity,
    })
    .from(inventory)
    .innerJoin(products, eq(inventory.productId, products.id))
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .where(filters.length ? and(...filters) : undefined)
    .orderBy(products.name)
    .limit(input.limit)
    .offset(input.offset);
}

export async function listMovements(productId: string) {
  return db
    .select({
      id: inventoryMovements.id,
      type: inventoryMovements.type,
      quantityDelta: inventoryMovements.quantityDelta,
      reference: inventoryMovements.reference,
      createdAt: inventoryMovements.createdAt,
      createdBy: inventoryMovements.createdBy,
    })
    .from(inventoryMovements)
    .innerJoin(inventory, eq(inventoryMovements.inventoryId, inventory.id))
    .where(eq(inventory.productId, productId))
    .orderBy(desc(inventoryMovements.createdAt))
    .limit(100);
}

export async function applyInventoryMovement(input: InventoryMovementInput, actorId: string) {
  if (input.type === "RECEIPT" && input.quantityDelta <= 0) {
    throw new Error("RECEIPT_MUST_BE_POSITIVE");
  }

  return db.transaction(async (tx) => {
    const [updated] = await tx.update(inventory).set({
      onHandQuantity: sql`on_hand_quantity + ${input.quantityDelta}`,
      updatedAt: new Date(),
    }).where(and(
      eq(inventory.productId, input.productId),
      sql`on_hand_quantity + ${input.quantityDelta} >= reserved_quantity`,
    )).returning();

    if (!updated) throw new Error("INVENTORY_NOT_FOUND_OR_INSUFFICIENT");

    const [movement] = await tx.insert(inventoryMovements).values({
      inventoryId: updated.id,
      type: input.type,
      quantityDelta: input.quantityDelta,
      reference: input.reference ?? null,
      createdBy: actorId,
    }).returning();

    await tx.insert(auditEvents).values({
      actorId,
      action: input.type === "RECEIPT" ? "INVENTORY_RECEIPT" : "INVENTORY_ADJUSTED",
      entityType: "INVENTORY",
      entityId: updated.id,
      previousData: {
        onHandQuantity: updated.onHandQuantity - input.quantityDelta,
        reservedQuantity: updated.reservedQuantity,
      },
      newData: {
        onHandQuantity: updated.onHandQuantity,
        reservedQuantity: updated.reservedQuantity,
        movementId: movement.id,
        productId: input.productId,
        quantityDelta: input.quantityDelta,
        reference: input.reference ?? null,
      },
    });

    return { inventory: updated, movement };
  });
}
