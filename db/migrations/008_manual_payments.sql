-- V1 payment workflow: staff records and confirms payments received outside the system.

ALTER TYPE payment_status RENAME VALUE 'SUCCESSFUL' TO 'CONFIRMED';

ALTER TABLE "payments"
  ALTER COLUMN "provider" SET DEFAULT 'MANUAL',
  ALTER COLUMN "provider_reference" DROP NOT NULL;

ALTER TABLE "payments"
  ADD COLUMN IF NOT EXISTS "payment_method" TEXT NOT NULL DEFAULT 'BANK_TRANSFER',
  ADD COLUMN IF NOT EXISTS "confirmed_by" UUID REFERENCES "staff"("id") ON DELETE RESTRICT,
  ADD COLUMN IF NOT EXISTS "confirmed_at" TIMESTAMPTZ;

UPDATE "payments"
SET "provider" = 'MANUAL'
WHERE "provider" = 'STRIPE';

ALTER TABLE "payments"
  ADD CONSTRAINT "payments_method_valid"
  CHECK ("payment_method" IN ('BANK_TRANSFER', 'CARD_POS', 'CASH', 'CREDIT_TERMS', 'OTHER'));
