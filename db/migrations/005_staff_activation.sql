CREATE TABLE IF NOT EXISTS "staff_activation_tokens" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "staff_id" UUID NOT NULL REFERENCES "staff"("id") ON DELETE CASCADE,
  "token_hash" TEXT NOT NULL UNIQUE,
  "expires_at" TIMESTAMPTZ NOT NULL,
  "used_at" TIMESTAMPTZ,
  "created_by" UUID NOT NULL REFERENCES "staff"("id") ON DELETE RESTRICT,
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS "staff_activation_tokens_staff_id_idx"
  ON "staff_activation_tokens" ("staff_id");

CREATE INDEX IF NOT EXISTS "staff_activation_tokens_expires_at_idx"
  ON "staff_activation_tokens" ("expires_at");
