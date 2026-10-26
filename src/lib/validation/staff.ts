import { z } from "zod";

export const staffRoleSchema = z.enum([
  "OWNER",
  "ADMINISTRATOR",
  "OPERATIONS_MANAGER",
  "WAREHOUSE_STAFF",
  "ACCOUNTANT",
]);

export const staffStatusSchema = z.enum(["ACTIVE", "INACTIVE"]);

export const createStaffSchema = z.object({
  firstName: z.string().trim().min(1).max(100),
  lastName: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(320),
  role: staffRoleSchema.refine((role) => role !== "OWNER", {
    message: "The Owner role cannot be assigned through staff management.",
  }),
});

export const updateStaffSchema = z.object({
  role: staffRoleSchema.refine((role) => role !== "OWNER", {
    message: "The Owner role cannot be assigned through staff management.",
  }).optional(),
  status: staffStatusSchema.optional(),
});

export const activateStaffSchema = z.object({
  staffId: z.string().uuid(),
});

export const completeActivationSchema = z.object({
  token: z.string().min(40).max(200),
  password: z.string().min(8).max(128),
});

export type CreateStaffInput = z.infer<typeof createStaffSchema>;
export type UpdateStaffInput = z.infer<typeof updateStaffSchema>;
