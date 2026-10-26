ALTER TABLE "payments"
  ALTER COLUMN "provider" SET DEFAULT 'STRIPE';

ALTER TABLE "payments"
  ADD COLUMN IF NOT EXISTS "checkout_url" TEXT;
