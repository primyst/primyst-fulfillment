import { z } from "zod";

export const productStatusSchema = z.enum(["ACTIVE", "INACTIVE"]);

export const createProductSchema = z.object({
  sku: z.string().trim().min(1).max(100),
  name: z.string().trim().min(1).max(200),
  description: z.preprocess(
    (value) => value === "" ? null : value,
    z.string().trim().max(1000).nullable().optional(),
  ),
  categoryId: z.string().uuid().nullable().optional(),
  unitPriceAmount: z.coerce.number().int().min(0),
});

export const updateProductSchema = createProductSchema.partial().extend({
  status: productStatusSchema.optional(),
});

export const productListQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  status: productStatusSchema.optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  offset: z.coerce.number().int().min(0).default(0),
});

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
