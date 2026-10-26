import { z } from "zod";

export const inventoryListQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  offset: z.coerce.number().int().min(0).default(0),
});

export const inventoryMovementSchema = z.object({
  productId: z.string().uuid(),
  type: z.enum(["RECEIPT", "ADJUSTMENT"]),
  quantityDelta: z.coerce.number().int().refine((value) => value !== 0, "Quantity cannot be zero."),
  reference: z.preprocess(
    (value) => value === "" ? null : value,
    z.string().trim().max(300).nullable().optional(),
  ),
});

export type InventoryMovementInput = z.infer<typeof inventoryMovementSchema>;
