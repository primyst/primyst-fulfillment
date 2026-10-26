import { z } from "zod";

export const orderStatusSchema = z.enum(["DRAFT", "AWAITING_PAYMENT", "PAID", "CANCELLED", "REFUNDED"]);

const itemSchema = z.object({
  productId: z.string().uuid(),
  quantity: z.coerce.number().int().min(1).max(100000),
});

const optionalText = z.preprocess(
  (value) => value === "" ? null : value,
  z.string().trim().max(500).nullable().optional(),
);

export const createOrderSchema = z.object({
  customerId: z.string().uuid(),
  items: z.array(itemSchema).min(1).max(200),
  discountAmount: z.coerce.number().int().min(0).default(0),
  shippingAmount: z.coerce.number().int().min(0).default(0),
  customerReference: optionalText,
  notes: optionalText,
  shippingAddressLine1: optionalText,
  shippingAddressLine2: optionalText,
  shippingCity: optionalText,
  shippingPostcode: optionalText,
  shippingCountry: z.preprocess(
    (value) => value === "" ? "United Kingdom" : value,
    z.string().trim().min(2).max(100).default("United Kingdom"),
  ),
});

export const updateDraftOrderSchema = createOrderSchema.partial().extend({
  status: z.literal("DRAFT").optional(),
});

export const orderListQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  status: orderStatusSchema.optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  offset: z.coerce.number().int().min(0).default(0),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
