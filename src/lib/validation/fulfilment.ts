import { z } from "zod";

export const fulfilmentStatusSchema = z.enum([
  "PENDING",
  "PICKING",
  "PACKING",
  "DISPATCHED",
  "DELIVERED",
  "CANCELLED",
]);

export const updateFulfilmentSchema = z.object({
  status: fulfilmentStatusSchema,
  assignedTo: z.string().uuid().nullable().optional(),
  trackingReference: z.preprocess(
    (value) => value === "" ? null : value,
    z.string().trim().max(200).nullable().optional(),
  ),
  notes: z.preprocess(
    (value) => value === "" ? null : value,
    z.string().trim().max(1000).nullable().optional(),
  ),
});

export type UpdateFulfilmentInput = z.infer<typeof updateFulfilmentSchema>;
