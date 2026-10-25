import { z } from "zod";

export const customerStatusSchema = z.enum(["ACTIVE", "INACTIVE"]);

const optionalText = z.string().trim().min(1).max(500).nullable().optional();

export const createCustomerSchema = z.object({
  businessName: z.string().trim().min(1).max(200),
  contactName: z.string().trim().min(1).max(200),
  email: z.string().trim().email().max(320).nullable().optional(),
  phone: z.string().trim().min(3).max(50).nullable().optional(),
  addressLine1: optionalText,
  addressLine2: optionalText,
  city: optionalText,
  postcode: z.string().trim().max(20).nullable().optional(),
  country: z.string().trim().min(2).max(100).default("United Kingdom"),
  notes: optionalText,
});

export const updateCustomerSchema = createCustomerSchema.partial().extend({
  status: customerStatusSchema.optional(),
});

export const customerListQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  status: customerStatusSchema.optional(),
  limit: z.coerce.number().int().min(1).max(100).default(25),
  offset: z.coerce.number().int().min(0).default(0),
});

export type CreateCustomerInput = z.infer<typeof createCustomerSchema>;
export type UpdateCustomerInput = z.infer<typeof updateCustomerSchema>;
