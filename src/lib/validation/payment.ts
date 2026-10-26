import { z } from "zod";

export const paymentMethodSchema = z.enum([
  "BANK_TRANSFER",
  "CARD_POS",
  "CASH",
  "CREDIT_TERMS",
  "OTHER",
]);

export const confirmPaymentSchema = z.object({
  method: paymentMethodSchema,
  reference: z.preprocess(
    (value) => value === "" ? null : value,
    z.string().trim().max(200).nullable().optional(),
  ),
  notes: z.preprocess(
    (value) => value === "" ? null : value,
    z.string().trim().max(500).nullable().optional(),
  ),
});

export type ConfirmPaymentInput = z.infer<typeof confirmPaymentSchema>;
