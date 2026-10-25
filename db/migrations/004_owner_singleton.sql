CREATE UNIQUE INDEX IF NOT EXISTS "staff_single_owner_unique"
  ON "staff" ("role")
  WHERE "role" = 'OWNER';
